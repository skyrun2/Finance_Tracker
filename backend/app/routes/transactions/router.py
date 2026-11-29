from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.transactions._helpers import (
    create_transaction_record,
    delete_transaction_record,
    delete_transaction_records,
    delete_all_transactions_and_reset_balances,
    fetch_active_account_by_id,
    fetch_category_by_id,
    fetch_paginated_transactions,
    fetch_transaction_by_id,
    fetch_transactions_by_account_id,
    fetch_transaction_filter_options,
    format_transaction_detail,
    update_transaction_record,
)
from app.routes.transactions.schemas import (
    PaginatedResponse,
    TransactionCreate,
    TransactionResponse,
    TransactionUpdate,
)

transactions_router = APIRouter(prefix="/api/v1/transactions", tags=["transactions"])


@transactions_router.get("/filters/options")
async def get_transaction_filter_options(session: AsyncSession = Depends(get_database_session)):
    return await fetch_transaction_filter_options(session)


@transactions_router.get("", response_model=PaginatedResponse)
async def get_transactions(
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
    session: AsyncSession = Depends(get_database_session),
):
    return await fetch_paginated_transactions(
        session,
        page=page,
        per_page=per_page,
        account_id=account_id,
        category_id=category_id,
        subcategory_id=subcategory_id,
        bank_id=bank_id,
        provider_id=provider_id,
        counterparty=counterparty,
        counterparty_id=counterparty_id,
        is_internal=is_internal,
        uncategorized_only=uncategorized_only,
        txn_type=type,
        txn_status=status,
        start_date=start_date,
        end_date=end_date,
        months=months,
        years=years,
        days=days,
        search=search,
    )


@transactions_router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def create_transaction(
    payload: TransactionCreate, session: AsyncSession = Depends(get_database_session)
):
    account = await fetch_active_account_by_id(session, payload.account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")

    if payload.category_id:
        category = await fetch_category_by_id(session, payload.category_id)
        if category is None:
            raise HTTPException(status_code=404, detail="Category not found")

    return await create_transaction_record(session, account, payload)


@transactions_router.get("/{transaction_id}", response_model=TransactionResponse)
async def get_transaction(
    transaction_id: str, session: AsyncSession = Depends(get_database_session)
):
    txn = await fetch_transaction_by_id(session, transaction_id)
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return format_transaction_detail(txn)


@transactions_router.patch("/{transaction_id}", response_model=TransactionResponse)
async def update_transaction(
    transaction_id: str,
    payload: TransactionUpdate,
    session: AsyncSession = Depends(get_database_session),
):
    txn = await fetch_transaction_by_id(session, transaction_id)
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return await update_transaction_record(session, txn, payload)


@transactions_router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transaction(
    transaction_id: str, session: AsyncSession = Depends(get_database_session)
):
    txn = await fetch_transaction_by_id(session, transaction_id)
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    await delete_transaction_record(session, txn)

@transactions_router.delete("/by_account/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_transactions_by_account_id(
    account_id: str, session: AsyncSession = Depends(get_database_session)
):
    
    txns_by_account_id = await fetch_transactions_by_account_id(session, account_id=account_id)
    if txns_by_account_id is None:
        raise HTTPException(status_code=404, detail="Transactions not found")
    await delete_transaction_records(session, txns_by_account_id)

@transactions_router.delete("/all", status_code=status.HTTP_204_NO_CONTENT)
async def delete_all_transactions(
    account_id: str, session: AsyncSession = Depends(get_database_session)
):
    all_txns = await fetch_transactions_by_account_id(session, account_id=account_id)
    if all_txns is None:
        raise HTTPException(status_code=404, detail="Transactions not found")
    await delete_transaction_records(session, all_txns)