"""ETL Pipeline orchestrator.

Usage:
    from app.services.etl.pipeline import run_pipeline
    result = await run_pipeline(db, file_path, account_id, import_id)
"""

import hashlib
import logging
from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Account, Bank, Category, Counterparty, CounterpartyAccount, Import, Provider, Subcategory
from app.services.etl.stages.deduplicator import detect_duplicates_in_batch, find_duplicates
from app.services.etl.stages.persister import persist_transactions_batch
from app.services.etl.stages.validator import validate_file
from app.services.etl.state import ClassificationDataState
from app.services.parsers.factory import get_parser

logger = logging.getLogger(__name__)
ImportStatus = Literal["error", "completed", "processing"]


class PipelineResult:
    def __init__(
        self,
        total_parsed: int = 0,
        saved: int = 0,
        duplicates: int = 0,
        errors: list[str] | None = None,
        import_errors: list[dict] | None = None,
    ):
        self.total_parsed = total_parsed
        self.saved = saved
        self.duplicates = duplicates
        self.errors = errors or []
        self.import_errors = import_errors or []


async def run_pipeline(
    db: AsyncSession,
    file_path: str,
    account_id: str,
    import_id: Optional[str] = None,
    update_import_status: bool = True,
) -> PipelineResult:
    result = PipelineResult()
    initial_balance: Decimal = Decimal("0")

    logger.info(
        "ETL pipeline started (file_path=%s, account_id=%s, import_id=%s)",
        file_path,
        account_id,
        import_id,
    )

    # 1. Validate file
    validation = validate_file(file_path)
    if not validation.valid:
        logger.warning(
            "ETL validation failed for %s: %s",
            file_path,
            validation.errors,
        )
        result.errors = validation.errors
        if import_id and update_import_status:
            await _update_import_status(db, import_id, "error", "\n".join(validation.errors))
        return result

    # 2. Load lookup tables into ClassificationDataState
    account: Account | None = await db.get(Account, account_id)
    if account:
        initial_balance = Decimal(str(account.balance or 0))

    categories = (await db.scalars(select(Category))).all()
    subcategories = (await db.scalars(select(Subcategory))).all()
    providers = (await db.scalars(select(Provider))).all()
    banks = (await db.scalars(select(Bank))).all()
    counterparties = (await db.scalars(select(Counterparty))).all()
    counterparty_accs = (await db.scalars(select(CounterpartyAccount))).all()

    state = ClassificationDataState(
        categories={item.name.casefold(): item for item in categories if item.name},
        subcategories={item.name.casefold(): item for item in subcategories if item.name},
        banks={item.name.casefold(): item for item in banks if item.name},
        providers={item.name.casefold(): item for item in providers if item.name},
        counterparties={item.name.casefold(): item for item in counterparties if item.name},
        counterparty_accs={
            f"{item.identifier.casefold()}|{item.bank_id or item.provider_id or ''}": item
            for item in counterparty_accs
        },
    )

    # 3. Parse & classify statement rows
    try:
        parser = get_parser(file_path)
        parse_result = parser.parse(file_path, initial_balance, state=state)
    except Exception as e:
        logger.exception("ETL parser crashed for %s", file_path)
        result.errors.append(str(e))
        if import_id and update_import_status:
            await _update_import_status(db, import_id, "error", f"Parser error: {e}")
        return result

    result.total_parsed = parse_result.total_rows

    if parse_result.errors:
        result.errors = parse_result.errors[:20]

    if not parse_result.transactions:
        logger.warning(
            "ETL found no transactions in %s (errors=%s)",
            file_path,
            result.errors,
        )
        if import_id and update_import_status:
            await _update_import_status(db, import_id, "error", "No transactions found")
        return result

    # 4. Deduplicate against existing DB transactions before flushing any new entities
    fingerprints = {t.fingerprint for t in parse_result.transactions if t.fingerprint}
    existing = await find_duplicates(db, fingerprints, account_id)
    new_txns, dup_txns = detect_duplicates_in_batch(parse_result.transactions, existing)
    result.duplicates = len(dup_txns)

    if not new_txns:
        logger.info(
            "ETL skipped all-duplicate batch (total=%d, duplicates=%d)",
            result.total_parsed,
            result.duplicates,
        )
        if import_id and update_import_status:
            await _update_import_status(db, import_id, "completed", "All the transactions already existed")
            await _update_import_rows(db, import_id, result)
        return result

    # 5. Flush newly discovered lookup entities in FK dependency order
    await _flush_state_entities(db, state)

    # 6. Persist transactions
    saved, persist_errors = await persist_transactions_batch(
        db, account_id, new_txns, import_id=import_id
    )

    # Update account balance from the chronologically latest transaction
    if saved and account:
        latest_txn = max(new_txns, key=lambda t: t.transaction_date)
        if latest_txn.balance is not None:
            account.balance = latest_txn.balance

    result.saved = len(saved)
    result.import_errors = persist_errors

    if saved:
        await db.commit()

    logger.info(
        "ETL pipeline completed (import_id=%s, total=%d, saved=%d, duplicates=%d, parse_errors=%d, persist_errors=%d)",
        import_id,
        result.total_parsed,
        result.saved,
        result.duplicates,
        len(result.errors),
        len(persist_errors),
    )

    # 7. Finalize import record
    if import_id and update_import_status:
        summary_lines = [
            f"Processed: {result.total_parsed}",
            f"Imported: {result.saved}",
            f"Duplicates: {result.duplicates}",
        ]
        if result.errors:
            summary_lines.append(f"Parsing errors: {len(result.errors)}")
        if persist_errors:
            summary_lines.append(f"Persistence errors: {len(persist_errors)}")
        status: ImportStatus = "completed" if result.saved > 0 else "error"
        await _update_import_status(db, import_id, status, "\n".join(summary_lines))
        await _update_import_rows(db, import_id, result)

    return result


async def _flush_state_entities(db: AsyncSession, state: ClassificationDataState) -> None:
    """Persist newly discovered lookup entities in foreign-key dependency order."""
    if state.new_subcategories:
        db.add_all(state.new_subcategories)
    if state.new_banks:
        db.add_all(state.new_banks)
    if state.new_providers:
        db.add_all(state.new_providers)
    if state.new_counterparties:
        db.add_all(state.new_counterparties)
    await db.flush()

    if state.new_counterparty_accs:
        db.add_all(state.new_counterparty_accs)
        await db.flush()


async def _update_import_status(
    db: AsyncSession, import_id: str, status: ImportStatus, summary: str = ""
) -> None:
    try:
        import_record: Import | None = await db.get(Import, import_id)
        if import_record:
            import_record.status = status
            import_record.summary = summary
            if status == "completed":
                import_record.completed_at = datetime.now(timezone.utc)
            await db.commit()
    except Exception:
        logger.exception("Failed to update import status (import_id=%s)", import_id)


async def _update_import_rows(
    db: AsyncSession, import_id: str, result: PipelineResult
) -> None:
    try:
        import_record: Import | None = await db.get(Import, import_id)
        if import_record:
            import_record.total_rows = result.total_parsed
            import_record.processed_rows = result.saved
            import_record.error_rows = len(result.import_errors)
            await db.commit()
    except Exception:
        logger.exception("Failed to update import row counts (import_id=%s)", import_id)


def _detect_internal_transfers(transactions: list) -> None:
    PATTERNS = [
        ["PIX", "Lucas Rocha"],
        ["bill payment"],
        ["bill", "card"],
        ["investment", "CDB"],
        ["redemption", "CDB"],
    ]
    for txn in transactions:
        desc_lower = txn.description.lower()
        for parts in PATTERNS:
            if all(p in desc_lower for p in parts):
                txn.original_type = txn.type
                txn.type = "TRANSFER"
                break


def compute_checksum(file_path: str) -> str:
    """Compute SHA-256 checksum of a file."""
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


async def process_import(
    import_id: str,
    file_path: str,
    file_type: str,
    account_id: str,
    db: AsyncSession,
) -> PipelineResult:
    """Legacy wrapper for the ETL pipeline (called by old import endpoint)."""
    result = await run_pipeline(db, file_path, account_id, import_id)
    return result
