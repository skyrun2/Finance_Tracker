from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.accounts._helpers import (
    create_account_record,
    deactivate_account_record,
    fetch_active_account,
    fetch_active_accounts,
    update_account_record,
)
from app.routes.accounts.schemas import AccountCreate, AccountResponse, AccountUpdate

accounts_router = APIRouter(prefix="/api/v1/accounts", tags=["accounts"])


@accounts_router.get("", response_model=list[AccountResponse])
async def get_accounts(session: AsyncSession = Depends(get_database_session)):
    return await fetch_active_accounts(session)


@accounts_router.post("", response_model=AccountResponse, status_code=status.HTTP_201_CREATED)
async def create_account(
    payload: AccountCreate, session: AsyncSession = Depends(get_database_session)
):
    return await create_account_record(session, payload)


@accounts_router.get("/{account_id}", response_model=AccountResponse)
async def get_account(account_id: str, session: AsyncSession = Depends(get_database_session)):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


@accounts_router.patch("/{account_id}", response_model=AccountResponse)
async def update_account(
    account_id: str,
    payload: AccountUpdate,
    session: AsyncSession = Depends(get_database_session),
):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    return await update_account_record(session, account, payload)


@accounts_router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_account(account_id: str, session: AsyncSession = Depends(get_database_session)):
    account = await fetch_active_account(session, account_id)
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    await deactivate_account_record(session, account)