"""Stage 5: Save classified transactions to the database."""

from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import logger
from app.models import Transaction
from app.services.parsers.base import ParsedTransaction


async def persist_transaction(
    db: AsyncSession,
    account_id: str,
    txn_data: ParsedTransaction,
    import_id: Optional[str] = None,
    notes: str = "",
) -> Transaction:
    txn = Transaction(
        account_id=account_id,
        description=txn_data.description,
        original_description=txn_data.original_description,
        amount=txn_data.amount,
        balance=txn_data.balance,
        transaction_date=txn_data.transaction_date,
        type=txn_data.type,
        category_id=txn_data.category_id,
        subcategory_id=txn_data.subcategory_id,
        counterparty_id=txn_data.counterparty_id,
        counterparty_account_id=txn_data.counterparty_account_id,
        provider_id=txn_data.provider_id,
        is_internal=bool(txn_data.is_internal),
        external_id=txn_data.external_id,
        fingerprint=txn_data.fingerprint,
        import_id=import_id,
        notes=notes,
    )
    db.add(txn)
    await db.flush()
    return txn


async def persist_transactions_batch(
    db: AsyncSession,
    account_id: str,
    transactions: list[ParsedTransaction],
    import_id: Optional[str] = None,
) -> tuple[list[Transaction], list[dict]]:
    saved: list[Transaction] = []
    errors: list[dict] = []

    for txn_data in transactions:
        try:
            transaction = await persist_transaction(
                db=db,
                account_id=account_id,
                txn_data=txn_data,
                import_id=import_id,
            )
            saved.append(transaction)
        except Exception as e:
            logger.error(
                "etl.persist_transaction_failed",
                description=txn_data.description,
                fingerprint=txn_data.fingerprint,
                error=str(e),
                exc_info=True,
            )
            errors.append({"description": txn_data.description, "error": str(e)})

    return saved, errors