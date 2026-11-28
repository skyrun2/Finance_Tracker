from app.services.etl.state import ClassificationDataState
from app.services.etl.stages.opay.categorizer import get_category, get_subcategory
from app.services.etl.stages.opay.entities import get_bank, get_counterparty, get_provider
from app.services.parsers.base import ParsedTransaction


def classify_opay_transaction(
    description: str,
    txn: ParsedTransaction,
    state: ClassificationDataState,
) -> ParsedTransaction:
    txn, hint = get_category(description=description, txn=txn, state=state)
    txn = get_subcategory(description=description, txn=txn, subcategory_hint=hint, state=state)
    txn = get_counterparty(description=description, txn=txn, state=state)
    return txn


__all__ = [
    "classify_opay_transaction",
    "get_category",
    "get_subcategory",
    "get_counterparty",
    "get_bank",
    "get_provider",
]