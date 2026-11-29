OPAY_SAVINGS_PRODUCTS = {
    "owealth": "Savings",
    "safebox": "Savings",
    "spend": "Savings",
    "target": "Savings",
    "targets": "Savings",
    "fixed": "Savings",
    "auto-save": "Savings",
}

OPAY_SAVINGS_PRODUCTS_FOR_SUB_CAT = {
    "owealth": "owealth",
    "safebox": "safebox",
    "spend": "spend & save",
    "target": "targets",
    "targets": "targets",
    "fixed": "Fixed",
    "auto-save": "owealth",
}

BANK_CHARGES_AND_FEES = {
    "electronic": "EMT Levy",
    "vat": "VAT & Transfer Fees",
    "ussd": "USSD Charges",
    "dormant": "Card Maintenance Fees",
    "stamp": "Stamp Duty",
}

LOANS = {
    "easemoni": "EaseMoni loan",
}

CASHBACKS = {
    "voucher": "voucher",
    "super": "voucher",
}

CARDS = {
    "reversal": "Opay card",
    "opay card": "Opay card",
    "opay card payment": "Opay card",
    "refund": "Opay card",
}

SHOPPING = {
    "jumia": "Online Payments",
    "konga": "Online Payments",
    "temu": "Online Payments",
    "aliexpress": "Online Payments",
    "amazon": "Online Payments",
    "third-party": "Online Payments",
}

CATEGORIES = {
    "airtime": "Bills & Utilities",
    "mobile data": "Bills & Utilities",
    "transfer": "Transfers",
    "self-transfer": "Self Transfers",
    "savings": "Savings",
    "online payments": "Shopping & Payments",
    "card": "Card Payments",
    "betting": "Betting & Gaming",
    "loan": "Loans & Debt",
    "bank charges and fees": "Bank Charges & Taxes",
    "cashback": "Cashback & Rewards",
}

from typing import Literal, TypedDict


class DescriptionHint(TypedDict):
    has_pipe: bool
    type: str | None
    first_words_len: int


CategoryHint = Literal[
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

ACCOUNT_TYPE_IDENTIFIER = {
    "airtime": "phone_number",
    "mobile data": "phone_number",
    "transfer": "bank_account",
    "betting": "betting_account",
}