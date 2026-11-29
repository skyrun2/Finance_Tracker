import hashlib
import re
from abc import ABC, abstractmethod
from decimal import Decimal, InvalidOperation
from typing import Optional

from dateutil import parser as date_parser

from app.services.pdf_import.extractors.base import ExtractedPDFData
from app.services.pdf_import.invoice_data import CreditCardInvoice, ParsedLineItem


class BaseCreditCardParser(ABC):
    @abstractmethod
    def can_parse(self, bank_code: str) -> bool:
        ...

    @abstractmethod
    def parse(self, data: ExtractedPDFData) -> CreditCardInvoice:
        ...

    def bank_code(self) -> str:
        return "unknown"

    def _extract_common_header(self, invoice: CreditCardInvoice, text: str, include_closing: bool = False) -> None:
        for line in text.split("\n"):
            lower = line.strip().lower()

            if "cartão" in lower and "final" in lower:
                match = re.search(r"final\s*[:\s]*(\d{4})", lower)
                if match:
                    invoice.card_last_four = match.group(1)

            if include_closing and "fechamento" in lower:
                match = re.search(r"(\d{2}/\d{2}/\d{4})", line)
                if match:
                    try:
                        invoice.closing_date = date_parser.parse(match.group(1), dayfirst=True).date()
                    except (ValueError, TypeError):
                        pass

            if "vencimento" in lower:
                match = re.search(r"(\d{2}/\d{2}/\d{4})", line)
                if match:
                    try:
                        invoice.due_date = date_parser.parse(match.group(1), dayfirst=True).date()
                    except (ValueError, TypeError):
                        pass

            if "valor total" in lower or "total da fatura" in lower:
                match = re.search(r"([\d.]+,\d{2})", line)
                if match:
                    invoice.total_amount = self._parse_br_amount(match.group(1))

    def _clean_table(self, table: list[list[str | None]]) -> list[list[str]]:
        cleaned = []
        for row in table:
            cleaned_row = [(cell or "").strip().replace("\n", " ") for cell in row]
            if any(cell for cell in cleaned_row if cell):
                cleaned.append(cleaned_row)
        return cleaned

    def _find_data_header(self, rows: list[list[str]]) -> int:
        keywords = ["data", "descrição", "descricao", "valor"]
        for i, row in enumerate(rows):
            row_text = " ".join(row).lower()
            if sum(1 for kw in keywords if kw in row_text) >= 2:
                return i
        return -1

    def _extract_installments(self, desc: str) -> tuple[Optional[int], Optional[int]]:
        match = re.search(r"(\d+)\s*/\s*(\d+)", desc)
        if match:
            return int(match.group(1)), int(match.group(2))
        return None, None

    def _find_date_in_text(self, text: str) -> Optional[str]:
        match = re.search(r"(\d{2}/\d{2}/\d{4})", text)
        return match.group(1) if match else None

    def _validate_total(self, invoice: CreditCardInvoice) -> None:
        if not invoice.items:
            return
        computed = sum(item.amount for item in invoice.items if not item.is_payment)
        if invoice.total_amount is not None:
            diff = abs(computed - invoice.total_amount)
            if diff > Decimal("0.50"):
                invoice.warnings.append(
                    f"Soma dos lançamentos (R$ {computed:.2f}) difere do "
                    f"total da fatura (R$ {invoice.total_amount:.2f}, "
                    f"diferença: R$ {diff:.2f})"
                )

    def _infer_category_hint(self, description: str) -> str | None:
        lower = description.lower()
        if any(kw in lower for kw in ["uber", "99 ", "99t", "taxi", "táxi", "riocard", "mais mobi", "maismobi"]):
            return "Transporte"
        if any(kw in lower for kw in ["ifood", "restaurante", "pizza", "subway", "dogão", "dogao", "hamburguer", "hamburger", "lanchonete", "padaria", "açougue", "acougue"]):
            return "Alimentação"
        if any(kw in lower for kw in ["netflix", "spotify", "spotif", "disney", "hbo", "prime video", "amazon prime", "youtube premium", "apple tv", "apple music", "wellhub"]):
            return "Assinaturas"
        if any(kw in lower for kw in ["amazon", "shopee", "mercado livre", "magalu", "magazine luiza", "shein"]):
            return "Compras"
        if any(kw in lower for kw in ["cinema", "show", "teatro", "ingresso", "passagem aérea", "passagem aerea", "hotel", "viagem", "ticketmaster", "ciclube", "cine"]):
            return "Lazer"
        return None

    def _parse_br_amount(self, raw: str) -> Decimal:
        raw = raw.strip().replace("R$", "").replace("r$", "").replace(" ", "")
        if "," in raw and "." in raw:
            if raw.rfind(",") > raw.rfind("."):
                raw = raw.replace(".", "").replace(",", ".")
            else:
                raw = raw.replace(",", "")
        elif "," in raw:
            raw = raw.replace(",", ".")
        if not raw:
            raise InvalidOperation("Valor vazio")
        return Decimal(raw)

    def _generate_fingerprint(self, item: ParsedLineItem) -> str:
        raw = f"{item.transaction_date}|{item.amount}|{item.description}"
        return hashlib.sha256(raw.encode()).hexdigest()

    def _build_line_item(self, parsed_date, desc: str, amount: Decimal) -> ParsedLineItem:
        installment_num, total_install = self._extract_installments(desc)
        desc_clean = re.sub(r"\s+\(\d+/\d+\)$", "", desc).strip()

        lower_desc = desc.lower()
        is_fee = any(kw in lower_desc for kw in ["iof", "juros", "encargo", "multa", "taxa"])
        is_payment = any(kw in lower_desc for kw in ["pagamento recebido", "pagamento efetuado", "pagto"])
        is_reversal = any(kw in lower_desc for kw in ["estorno", "cancelamento", "reversão", "reversao"])

        category_hint = None if is_fee else self._infer_category_hint(desc)

        return ParsedLineItem(
            transaction_date=parsed_date,
            description=desc_clean,
            amount=abs(amount),
            original_description=desc,
            installment_number=installment_num,
            total_installments=total_install,
            category_hint=category_hint,
            is_fee=is_fee,
            is_payment=is_payment,
            is_reversal=is_reversal,
        )
