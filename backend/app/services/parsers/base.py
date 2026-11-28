from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, date
from decimal import Decimal
from typing import Optional



@dataclass
class ParsedTransaction:
    description: str = ""
    type:str = ""
    amount: Decimal = Decimal(0)
    balance:Decimal = Decimal(0)
    original_description: str = ""
    counterparty_name: Optional[str] = None
    counterparty_id: Optional[str] = None
    counterparty_account_id: Optional[str] = None
    provider_name: Optional[str] = None
    provider_id: Optional[str] = None
    subcategory_name: Optional[str] = None
    subcategory_id: Optional[str] = None
    category_name: Optional[str] = None
    category_id: Optional[str] = None
    category_hint: Optional[str] = None
    transaction_date: datetime = field(default_factory=datetime.now)
    is_internal: bool = False
    external_id: Optional[str] = None
    fingerprint: str = ""
    original_type: Optional[str] = None


@dataclass
class ParseResult:
    transactions: list[ParsedTransaction] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)
    total_rows: int = 0
    processed_rows: int = 0


class BaseParser(ABC):
    @abstractmethod
    def parse(self, file_path: str, initial_balance: Decimal) -> ParseResult:
        ...

    @abstractmethod
    def can_parse(self, file_path: str) -> bool:
        ...

    def get_instituition_name(self) -> str:
        return "Unknown"

    def generate_fingerprint(self, txn: ParsedTransaction) -> str:
        import hashlib

        ref = txn.external_id if txn.external_id and txn.external_id != "--" else ""
        raw = f"{txn.transaction_date}|{txn.amount}|{txn.description}|{ref}"
        return hashlib.sha256(raw.encode()).hexdigest()
