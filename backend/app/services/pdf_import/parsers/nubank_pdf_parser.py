from decimal import InvalidOperation
from typing import Optional

from dateutil import parser as date_parser

from app.services.pdf_import.extractors.base import ExtractedPDFData
from app.services.pdf_import.invoice_data import CreditCardInvoice, ParsedLineItem
from app.services.pdf_import.parsers.base import BaseCreditCardParser


class NubankPdfParser(BaseCreditCardParser):
    def bank_code(self) -> str:
        return "nubank"

    def can_parse(self, bank_code: str) -> bool:
        return bank_code == "nubank"

    def parse(self, data: ExtractedPDFData) -> CreditCardInvoice:
        invoice = CreditCardInvoice(bank="Nubank")
        invoice.raw_pages = data.pages

        self._extract_common_header(invoice, data.text, include_closing=False)
        self._extract_transactions(invoice, data)
        self._validate_total(invoice)

        return invoice

    def _extract_transactions(self, invoice: CreditCardInvoice, data: ExtractedPDFData) -> None:
        seen_descriptions: set[str] = set()

        for table in data.tables:
            rows = self._clean_table(table)
            if not rows:
                continue

            header_idx = self._find_data_header(rows)
            if header_idx < 0:
                continue

            for row in rows[header_idx + 1 :]:
                item = self._parse_row(row)
                if item is None:
                    continue

                dedup_key = (
                    f"{item.transaction_date}|{item.description}|{item.amount}|"
                    f"{item.installment_number or ''}|{item.total_installments or ''}"
                )
                if dedup_key in seen_descriptions:
                    continue
                seen_descriptions.add(dedup_key)

                item.fingerprint = self._generate_fingerprint(item)
                invoice.items.append(item)

    def _parse_row(self, row: list[str]) -> Optional[ParsedLineItem]:
        if len(row) < 2:
            return None

        if len(row) >= 3:
            date_str, desc, amount_raw = row[0].strip(), row[1].strip(), row[2].strip()
        else:
            date_str, desc, amount_raw = "", row[0].strip(), row[1].strip()

        if not desc or not amount_raw:
            return None

        date_str = date_str or (self._find_date_in_text(desc) or "")
        if not date_str:
            return None

        try:
            parsed_date = date_parser.parse(date_str, dayfirst=True).date()
        except (ValueError, TypeError):
            return None

        try:
            amount = self._parse_br_amount(amount_raw)
        except (InvalidOperation, ValueError):
            return None

        if amount == 0:
            return None

        return self._build_line_item(parsed_date, desc, amount)
