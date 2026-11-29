import re
from datetime import date
from decimal import InvalidOperation
from typing import Optional

from dateutil import parser as date_parser

from app.services.pdf_import.extractors.base import ExtractedPDFData
from app.services.pdf_import.invoice_data import CreditCardInvoice, ParsedLineItem
from app.services.pdf_import.parsers.base import BaseCreditCardParser


class InterPdfParser(BaseCreditCardParser):
    _MONTHS_PT = {
        "jan": 1, "fev": 2, "mar": 3, "abr": 4, "mai": 5, "jun": 6,
        "jul": 7, "ago": 8, "set": 9, "out": 10, "nov": 11, "dez": 12,
    }
    _SINGLE_CELL_RE = re.compile(
        r"(\d{1,2})\s+de\s+(\w+)\.?\s*(\d{4})\s+(.+?)\s*R\$\s*([\d.]+,\d{2})"
    )

    def bank_code(self) -> str:
        return "inter"

    def can_parse(self, bank_code: str) -> bool:
        return bank_code == "inter"

    def parse(self, data: ExtractedPDFData) -> CreditCardInvoice:
        invoice = CreditCardInvoice(bank="Banco Inter")
        invoice.raw_pages = data.pages

        self._extract_common_header(invoice, data.text, include_closing=True)
        self._extract_transactions(invoice, data)
        self._validate_total(invoice)

        return invoice

    def _extract_transactions(self, invoice: CreditCardInvoice, data: ExtractedPDFData) -> None:
        seen_descriptions: set[str] = set()
        date_re = re.compile(r"\d{1,2}\s+de\s+\w+\.?\s*\d{4}")

        for table in data.tables:
            rows = self._clean_table(table)
            if not rows:
                continue

            header_idx = self._find_data_header(rows)
            data_rows = rows[header_idx + 1 :] if header_idx >= 0 else rows

            for row in data_rows:
                if header_idx < 0 and len(row) >= 1 and not date_re.match(row[0].strip()):
                    continue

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
        date_str, desc, amount_raw = "", "", ""

        if len(row) == 1:
            parsed = self._parse_single_cell_row(row[0])
            if parsed is None:
                return None
            date_str, desc, amount_raw = parsed
        elif len(row) >= 3:
            date_str, desc, amount_raw = row[0].strip(), row[1].strip(), row[2].strip()
        elif len(row) == 2:
            desc, amount_raw = row[0].strip(), row[1].strip()
        else:
            return None

        if not desc or not amount_raw:
            return None

        date_str = date_str or (self._find_date_in_text(desc) or "")
        if not date_str:
            return None

        parsed_date = self._parse_br_date(date_str)
        if parsed_date is None:
            return None

        try:
            amount = self._parse_br_amount(amount_raw)
        except (InvalidOperation, ValueError):
            return None

        if amount == 0:
            return None

        return self._build_line_item(parsed_date, desc, amount)

    def _parse_single_cell_row(self, cell: str) -> Optional[tuple[str, str, str]]:
        match = self._SINGLE_CELL_RE.search(cell.replace("\n", " "))
        if not match:
            return None
        day, month_text, year, desc, amount_raw = match.groups()
        month_num = self._MONTHS_PT.get(month_text.lower())
        if month_num is None:
            return None
        return f"{day}/{month_num:02d}/{year}", desc.strip(), amount_raw

    def _parse_br_date(self, date_str: str) -> Optional[date]:
        try:
            return date_parser.parse(date_str, dayfirst=True).date()
        except (ValueError, TypeError):
            pass
        match = re.match(r"(\d{1,2})\s+de\s+(\w+)\.?\s*(\d{4})", date_str.strip(), re.IGNORECASE)
        if match:
            day, month_text, year = match.groups()
            month_num = self._MONTHS_PT.get(month_text.lower())
            if month_num:
                try:
                    return date(int(year), month_num, int(day))
                except (ValueError, TypeError):
                    pass
        return None
