from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict

TransactionType = Literal["INCOME", "EXPENSE", "SAVINGS"]
TransactionStatus = Literal["PENDING", "CLEARED", "FAILED", "REVERSED"]


class TransactionCreate(BaseModel):
    account_id: str
    category_id: Optional[str] = None
    subcategory_id: Optional[str] = None
    counterparty_id: Optional[str] = None
    counterparty_account_id: Optional[str] = None
    provider_id: Optional[str] = None
    description: str
    amount: Decimal
    balance: Optional[Decimal] = None
    type: TransactionType
    status: TransactionStatus = "CLEARED"
    transaction_date: datetime
    due_date: Optional[date] = None
    payment_date: Optional[date] = None
    is_recurring: bool = False
    is_internal: bool = False
    external_id: Optional[str] = None
    notes: Optional[str] = None


class TransactionUpdate(BaseModel):
    account_id: Optional[str] = None
    category_id: Optional[str] = None
    subcategory_id: Optional[str] = None
    counterparty_id: Optional[str] = None
    counterparty_account_id: Optional[str] = None
    provider_id: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[Decimal] = None
    balance: Optional[Decimal] = None
    type: Optional[TransactionType] = None
    status: Optional[TransactionStatus] = None
    transaction_date: Optional[datetime] = None
    due_date: Optional[date] = None
    payment_date: Optional[date] = None
    is_recurring: Optional[bool] = None
    is_internal: Optional[bool] = None
    notes: Optional[str] = None


class TransactionResponse(BaseModel):
    id: str
    account_id: str
    category_id: Optional[str]
    subcategory_id: Optional[str] = None
    counterparty_id: Optional[str] = None
    counterparty_account_id: Optional[str] = None
    provider_id: Optional[str] = None
    description: str
    original_description: Optional[str]
    amount: Decimal
    balance: Optional[Decimal] = None
    type: str
    status: str
    transaction_date: datetime
    due_date: Optional[date]
    payment_date: Optional[date]
    is_recurring: bool
    is_internal: bool = False
    external_id: Optional[str] = None
    fingerprint: Optional[str] = None
    import_id: Optional[str] = None
    notes: Optional[str]
    created_at: datetime
    account_name: Optional[str] = None
    category_name: Optional[str] = None
    subcategory_name: Optional[str] = None
    counterparty_name: Optional[str] = None
    provider_name: Optional[str] = None
    bank_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class PaginatedResponse(BaseModel):
    data: list
    total: int
    page: int
    per_page: int