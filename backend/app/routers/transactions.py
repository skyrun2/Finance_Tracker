from datetime import date, datetime, time,timedelta
from dateutil.relativedelta import relativedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.lib.shared.db_components import get_last_trans

from app.database import get_db
from app.models import (
    Account,
    Bank,
    Category,
    Counterparty,
    CounterpartyAccount,
    Provider,
    Subcategory,
    Transaction,
)
from app.schemas import (
    PaginatedResponse,
    TransactionCreate,
    TransactionResponse,
    TransactionUpdate,
)

router = APIRouter(prefix="/api/v1/transactions", tags=["transactions"])


@router.get("/filters/options")
async def get_transaction_filter_options(db: AsyncSession = Depends(get_db)):
    banks = (await db.scalars(select(Bank).order_by(Bank.name))).all()
    providers = (await db.scalars(select(Provider).order_by(Provider.name))).all()
    counterparties = (
        await db.execute(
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
        "providers": [{"id": p.id, "name": p.name, "provider_type": p.provider_type} for p in providers if p.name],
        "counterparties": [{"id": r.id, "name": r.name, "count": r.tx_count} for r in counterparties],
    }


@router.get("", response_model=PaginatedResponse)
async def list_transactions(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=200),
    account_id: str | None = Query(None),
    category_id: str | None = Query(None),
    subcategory_id: str | None = Query(None),
    bank_id: str | None = Query(None),
    provider_id: str | None = Query(None),
    counterparty: str | None = Query(None),
    counterparty_id: str | None = None,
    is_internal: bool | None = Query(None),
    uncategorized_only: bool = Query(False),
    type: str | None = Query(None),
    status: str | None = Query(None),
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    months: int | None = Query(None),
    years: int | None = Query(None),
    days: int | None = Query(None),

    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    active_tx_accounts = select(Account.id).where(
        Account.is_active == True
    ).scalar_subquery()

    last_txn = await get_last_trans(db=db,active_tx_accounts=active_tx_accounts)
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
        cpa_ids = select(CounterpartyAccount.id).where(CounterpartyAccount.identifier.ilike(cp_term))
        query = query.where(
            or_(
                Transaction.counterparty_id.in_(cp_ids),
                Transaction.counterparty_account_id.in_(cpa_ids),
            )
        )
    
    if is_internal is not None:
        query = query.where(Transaction.is_internal == is_internal)
    if type:
        query = query.where(Transaction.type == type)
    if status:
        query = query.where(Transaction.status == status)
    if start_date:
        query = query.where(Transaction.transaction_date >= datetime.combine(start_date, time.min))
    if end_date:
        query = query.where(Transaction.transaction_date <= datetime.combine(end_date, time.max))
    elif days or months or years:
        cycle_end = last_txn.transaction_date
        query = query.where(Transaction.transaction_date <= last_txn.transaction_date)
        if days:
            cycle_start = cycle_end - timedelta(days=days)
        elif months:
            cycle_start = cycle_end - relativedelta(months=months)
        elif years: 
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

    count_query = select(func.count()).select_from(query.with_only_columns(Transaction.id).subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    query = query.order_by(Transaction.transaction_date.desc())
    query = query.offset((page - 1) * per_page).limit(per_page)
    result = await db.execute(query)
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

    return PaginatedResponse(data=[d.model_dump() for d in data], total=total, page=page, per_page=per_page)


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(data: TransactionCreate, db: AsyncSession = Depends(get_db)):
    account = await db.get(Account, data.account_id)
    if not account or not account.is_active:
        raise HTTPException(status_code=404, detail="Account not found")

    if data.category_id:
        category = await db.get(Category, data.category_id)
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

    txn = Transaction(**data.model_dump())
    db.add(txn)

    if data.type == "EXPENSE":
        account.balance = float(account.balance or 0) - float(data.amount)
    elif data.type == "INCOME":
        account.balance = float(account.balance or 0) + float(data.amount)

    await db.commit()
    await db.refresh(txn)
    return TransactionResponse.model_validate(txn)


@router.get("/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(transaction_id: str, db: AsyncSession = Depends(get_db)):
    txn = await db.get(Transaction, transaction_id)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    result = TransactionResponse.model_validate(txn)
    if txn.account:
        result.account_name = txn.account.name
    if txn.category:
        result.category_name = txn.category.name
    return result


@router.patch("/{transaction_id}", response_model=TransactionResponse)
async def update_transaction(transaction_id: str, data: TransactionUpdate, db: AsyncSession = Depends(get_db)):
    txn = await db.get(Transaction, transaction_id)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    old_amount = float(txn.amount) if txn.amount else 0
    old_type = txn.type

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(txn, key, value)

    if data.amount is not None or data.type is not None:
        account = await db.get(Account, txn.account_id)
        if account:
            if old_type == "EXPENSE":
                account.balance = float(account.balance or 0) + old_amount
            elif old_type == "INCOME":
                account.balance = float(account.balance or 0) - old_amount

            new_amount = float(data.amount) if data.amount else old_amount
            new_type = data.type if data.type else old_type
            if new_type == "EXPENSE":
                account.balance = float(account.balance or 0) - new_amount
            elif new_type == "INCOME":
                account.balance = float(account.balance or 0) + new_amount

    await db.commit()
    await db.refresh(txn)
    return TransactionResponse.model_validate(txn)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transaction(transaction_id: str, db: AsyncSession = Depends(get_db)):
    txn = await db.get(Transaction, transaction_id)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    account = await db.get(Account, txn.account_id)
    if account:
        if txn.type == "EXPENSE":
            account.balance = float(account.balance or 0) + float(txn.amount)
        elif txn.type == "INCOME":
            account.balance = float(account.balance or 0) - float(txn.amount)

    await db.delete(txn)
    await db.commit()
