from dataclasses import dataclass

from app.core.logging import logger
from app.lib.shared.state import ClassificationDataState
from app.models import Bank, Counterparty, CounterpartyAccount, Provider, Subcategory
from app.services.etl.stages.opay import classify_opay_transaction
from app.services.parsers.base import ParsedTransaction


@dataclass
class ClassificationResult:
    providers: dict[str, Provider | None]
    banks: dict[str, Bank | None]
    counterparties: dict[str, Counterparty | None]
    counterparty_accs: dict[str, CounterpartyAccount | None]
    subcategories: dict[str, Subcategory | None]
    txn: ParsedTransaction


def classify_transaction(
    description: str,
    state: ClassificationDataState,
    txn: ParsedTransaction,
    category_hint: str | None = None,
) -> ClassificationResult:
    try:
        classified_txn = classify_opay_transaction(
            description=description,
            txn=txn,
            state=state,
        )
        return ClassificationResult(
            providers=state.providers,
            banks=state.banks,
            counterparties=state.counterparties,
            counterparty_accs=state.counterparty_accs,
            subcategories=state.subcategories,
            txn=classified_txn,
        )
    except Exception as e:
        logger.error("opay.classification_failed", description=description, error=str(e), exc_info=True)
        raise