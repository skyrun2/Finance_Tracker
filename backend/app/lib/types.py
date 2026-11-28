from decimal import Decimal
from typing import Literal, TypedDict
from app.models import Bank, Category, Counterparty, CounterpartyAccount, Provider, Subcategory


Status_type = Literal["error", "completed", "processing"]
AccountType = Literal["CHECKING", "SAVINGS", "CREDIT_CARD", "INVESTMENT"]
TransactionType = Literal["INCOME", "EXPENSE", "SAVINGS"]
TransactionStatus = Literal["PENDING", "CLEARED", "FAILED", "REVERSED"]
RuleType = Literal["CONTAINS", "REGEX", "EQUALS", "STARTS_WITH", "ENDS_WITH"]
Date_type = Literal["day", "month", "year"]


class Worksheet_header_row(TypedDict):
    name: str
    table_idx: int
    header_row: dict


class Get_inc_exp_save(TypedDict):
    inc: Decimal
    exp: Decimal
    save: Decimal


Get_inc_exp_inv = Get_inc_exp_save


class Open_close_bal(TypedDict):
    open: Decimal
    close: Decimal


class Classification_data(TypedDict):
    categories: dict[str, Category]
    subcategories: dict[str, Subcategory]
    providers: dict[str, Provider]
    banks: dict[str, Bank]
    counterparties: dict[str, Counterparty]
    counterparty_accs: dict[str, CounterpartyAccount]


class Hint(TypedDict):
    has_pipe: bool
    type: str | None
    first_words_len: int


Category_hinter = Literal[
    "Bills & Utilities",
    "Transfers",
    "Self Transfers",
    "Savings",
    "Shopping & Payments",
    "Card Payments",
    "Betting & Gaming",
    "Loans & Debt",
    "Bank Charges & Taxes",
    "Cashback & Rewards",
    "Other",
]