from collections.abc import Sequence
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal
from dateutil.relativedelta import relativedelta
from sqlalchemy import func, or_, select, delete, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload


from app.services.transaction_metrics import get_last_trans
from app.models import (
    Account,
    Bank,
    Category,
    Counterparty,
    CounterpartyAccount,
    Provider,
    Transaction,
)
from app.routes.transactions.schemas import (
    PaginatedResponse,
    TransactionCreate,
    TransactionResponse,
    TransactionUpdate,
)


async def fetch_transaction_filter_options(session: AsyncSession) -> dict:
    banks = (await session.scalars(select(Bank).order_by(Bank.name))).all()
    providers = (await session.scalars(select(Provider).order_by(Provider.name))).all()
    counterparties = (
        await session.execute(
            select(
                Counterparty.id,
                Counterparty.name,
                func.count(Transaction.id).label("tx_count"),
            )
            .join(Transaction, Transaction.counterparty_id == Counterparty.id)
            .group_by(Counterparty.id, Counterparty.name)
            .order_by(func.count(Transaction.id).desc())
        )
    ).all()

    return {
        "banks": [{"id": b.id, "name": b.name} for b in banks if b.name],
        "providers": [
            {"id": p.id, "name": p.name, "provider_type": p.provider_type}
            for p in providers
            if p.name
        ],
        "counterparties": [
            {"id": r.id, "name": r.name, "count": r.tx_count} for r in counterparties
        ],
    }


async def fetch_paginated_transactions(
    session: AsyncSession,
    *,
    page: int,
    per_page: int,
    account_id: str | None = None,
    category_id: str | None = None,
    subcategory_id: str | None = None,
    bank_id: str | None = None,
    provider_id: str | None = None,
    counterparty: str | None = None,
    counterparty_id: str | None = None,
    is_internal: bool | None = None,
    uncategorized_only: bool = False,
    txn_type: str | None = None,
    txn_status: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    months: int | None = None,
    years: int | None = None,
    days: int | None = None,
    search: str | None = None,
) -> PaginatedResponse:
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True  # noqa: E712
    ).scalar_subquery()

    last_txn = await get_last_trans(db=session, active_tx_accounts=active_tx_accounts)
    query = select(Transaction).options(
        joinedload(Transaction.account),
        joinedload(Transaction.category),
        joinedload(Transaction.subcategory),
        joinedload(Transaction.counterparty),
        joinedload(Transaction.counterparty_account).joinedload(CounterpartyAccount.bank),
        joinedload(Transaction.provider),
    )

    if account_id:
        query = query.where(Transaction.account_id == account_id)
    if uncategorized_only:
        query = query.where(Transaction.category_id.is_(None))
    elif category_id:
        query = query.where(Transaction.category_id == category_id)
    if subcategory_id:
        query = query.where(Transaction.subcategory_id == subcategory_id)
    if provider_id:
        query = query.where(Transaction.provider_id == provider_id)
    if bank_id:
        cpa_sub = select(CounterpartyAccount.id).where(CounterpartyAccount.bank_id == bank_id)
        query = query.where(Transaction.counterparty_account_id.in_(cpa_sub))
    if counterparty_id is not None:
        query = query.where(Transaction.counterparty_id == counterparty_id)
    if counterparty:
        cp_term = f"%{counterparty.strip()}%"
        cp_ids = select(Counterparty.id).where(Counterparty.name.ilike(cp_term))
        cpa_ids = select(CounterpartyAccount.id).where(
            CounterpartyAccount.identifier.ilike(cp_term)
        )
        query = query.where(
            or_(
                Transaction.counterparty_id.in_(cp_ids),
                Transaction.counterparty_account_id.in_(cpa_ids),
            )
        )

    if is_internal is not None:
        query = query.where(Transaction.is_internal == is_internal)
    if txn_type:
        query = query.where(Transaction.type == txn_type)
    if txn_status:
        query = query.where(Transaction.status == txn_status)
    if start_date:
        query = query.where(Transaction.transaction_date >= datetime.combine(start_date, time.min))
    if end_date:
        query = query.where(Transaction.transaction_date <= datetime.combine(end_date, time.max))
    elif days is not None or months is not None or years is not None:
        cycle_end = (
            last_txn.transaction_date
            if last_txn
            else datetime.now(timezone.utc).replace(tzinfo=None)
        )
        query = query.where(Transaction.transaction_date <= cycle_end)
        if days is not None:
            cycle_start = cycle_end - timedelta(days=days)
        elif months is not None:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years is not None:
            cycle_start = cycle_end - relativedelta(years=years)
        query = query.where(Transaction.transaction_date >= cycle_start)
    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Transaction.description.ilike(term),
                Transaction.original_description.ilike(term),
                Transaction.external_id.ilike(term),
                Transaction.notes.ilike(term),
            )
        )

    count_query = select(func.count()).select_from(
        query.with_only_columns(Transaction.id).subquery()
    )
    total_result = await session.execute(count_query)
    total = total_result.scalar() or 0

    query = query.order_by(Transaction.transaction_date.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await session.execute(query)
    transactions = result.unique().scalars().all()

    data = []
    for t in transactions:
        resp = TransactionResponse.model_validate(t)
        resp.account_name = t.account_name
        resp.category_name = t.category_name
        resp.subcategory_name = t.subcategory_name
        resp.counterparty_name = t.counterparty_name
        resp.provider_name = t.provider_name
        resp.bank_name = t.bank_name
        data.append(resp)

    return PaginatedResponse(
        data=[d.model_dump() for d in data], total=total, page=page, per_page=per_page
    )


async def fetch_transaction_by_id(session: AsyncSession, transaction_id: str) -> Transaction | None:
    return await session.get(Transaction, transaction_id)

async def fetch_transactions_by_account_id(
    session: AsyncSession, account_id: str
) -> Sequence[Transaction]:
    result = await session.execute(
        select(Transaction).where(Transaction.account_id == account_id)
    )
    return result.scalars().all()

async def fetch_active_account_by_id(session: AsyncSession, account_id: str) -> Account | None:
    account = await session.get(Account, account_id)
    if not account or not account.is_active:
        return None
    return account


async def fetch_category_by_id(session: AsyncSession, category_id: str) -> Category | None:
    return await session.get(Category, category_id)


async def create_transaction_record(
    session: AsyncSession, account: Account, payload: TransactionCreate
) -> TransactionResponse:
    txn = Transaction(**payload.model_dump())
    session.add(txn)

    if payload.type == "EXPENSE":
        account.balance = Decimal(account.balance or 0) - Decimal(payload.amount)
    elif payload.type == "INCOME":
        account.balance = Decimal(account.balance or 0) + Decimal(payload.amount)

    await session.commit()
    await session.refresh(txn)
    return TransactionResponse.model_validate(txn)


def format_transaction_detail(txn: Transaction) -> TransactionResponse:
    result = TransactionResponse.model_validate(txn)
    if txn.account:
        result.account_name = txn.account.name
    if txn.category:
        result.category_name = txn.category.name
    return result


async def update_transaction_record(
    session: AsyncSession, txn: Transaction, payload: TransactionUpdate
) -> TransactionResponse:
    old_amount = Decimal(txn.amount) if txn.amount else 0
    old_type = txn.type

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(txn, key, value)

    if payload.amount is not None or payload.type is not None:
        account = await session.get(Account, txn.account_id)
        if account:
            if old_type == "EXPENSE":
                account.balance = Decimal(account.balance or 0) + old_amount
            elif old_type == "INCOME":
                account.balance = Decimal(account.balance or 0) - old_amount

            new_amount = Decimal(payload.amount) if payload.amount else old_amount
            new_type = payload.type if payload.type else old_type
            if new_type == "EXPENSE":
                account.balance = Decimal(account.balance or 0) - new_amount
            elif new_type == "INCOME":
                account.balance = Decimal(account.balance or 0) + new_amount

    await session.commit()
    await session.refresh(txn)
    return TransactionResponse.model_validate(txn)


async def delete_transaction_record(session: AsyncSession, txn: Transaction) -> None:
    account = await session.get(Account, txn.account_id)
    if account:
        if txn.type == "EXPENSE":
            account.balance = Decimal(account.balance or 0) + Decimal(txn.amount)
        elif txn.type == "INCOME":
            account.balance = Decimal(account.balance or 0) - Decimal(txn.amount)

    await session.delete(txn)
    await session.commit()




async def delete_transaction_records(
    session: AsyncSession, txns: Sequence[Transaction]
) -> None:
    if not txns:
        return

    # 1. Fetch all distinct affected accounts in a single query
    account_ids = {txn.account_id for txn in txns if txn.account_id is not None}
    accounts_by_id: dict[int, Account] = {}

    if account_ids:
        result = await session.execute(
            select(Account).where(Account.id.in_(account_ids))
        )
        accounts_by_id = {account.id: account for account in result.scalars().all()}

    # 2. Reverse balance adjustments in memory and stage deletions
    for txn in txns:
        account = accounts_by_id.get(txn.account_id)
        if account:
            
            current_balance = Decimal(str(account.balance or 0))
            txn_amount = Decimal(str(txn.amount))

            if txn.type == "EXPENSE":
                account.balance = current_balance + txn_amount
            elif txn.type == "INCOME":
                account.balance = current_balance - txn_amount

        await session.delete(txn)

    # 3. Commit all balance updates and transaction deletions atomically
    await session.commit()


async def delete_all_transactions_and_reset_balances(session: AsyncSession) -> None:
    await session.execute(delete(Transaction))
    await session.execute(update(Account).values(balance=0))
    await session.commit()    