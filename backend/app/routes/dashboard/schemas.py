from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict


class RecentTransactionResponse(BaseModel):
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


class SubcategoryBreakdownItem(BaseModel):
    id: Optional[str] = None
    name: str
    total: Decimal
    count: int


class CategoryBreakdownItem(BaseModel):
    id: Optional[str] = None
    name: str
    total: Decimal
    count: int
    percentage: float
    subcategories: list[SubcategoryBreakdownItem] = []


class DashboardSummary(BaseModel):
    total_balance: Decimal
    monthly_income: Decimal
    monthly_expense: Decimal
    balance_diff: Decimal
    investment_balance: Decimal = Decimal("0")
    savings_balance: Decimal = Decimal("0")
    external_income: Decimal = Decimal("0")
    external_expense: Decimal = Decimal("0")
    internal_transfers: Decimal = Decimal("0")
    total_transactions: int = 0
    uncategorized_count: int = 0
    active_accounts_count: int = 0
    earliest_date: Optional[datetime] = None
    latest_date: Optional[datetime] = None
    active_month: Optional[int] = None
    active_year: Optional[int] = None
    recent_transactions: list[RecentTransactionResponse]
    expenses_by_category: list[dict]


class MonthlyHistoryPoint(BaseModel):
    day: int
    month: int
    year: int
    income: float
    expense: float
    open_balance: float
    close_balance: float