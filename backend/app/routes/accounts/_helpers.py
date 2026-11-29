from collections.abc import Sequence
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Account
from app.routes.accounts.schemas import AccountCreate, AccountUpdate


async def fetch_active_accounts(session: AsyncSession):
    result = await session.execute(select(Account).where(Account.is_active == True))  # noqa: E712
    return result.scalars().all()


async def fetch_active_account(session: AsyncSession, account_id: str) -> Account | None:
    account = await session.get(Account, account_id)
    if not account or not account.is_active:
        return None
    return account


async def create_account_record(session: AsyncSession, payload: AccountCreate) -> Account:
    account = Account(**payload.model_dump())
    session.add(account)
    await session.commit()
    await session.refresh(account)
    return account


async def update_account_record(
    session: AsyncSession, account: Account, payload: AccountUpdate
) -> Account:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(account, key, value)
    await session.commit()
    await session.refresh(account)
    return account


async def deactivate_account_record(session: AsyncSession, account: Account) -> None:
    account.is_active = False
    account.include_in_dashboard = False
    await session.commit()

async def deactivate_account_records(
    session: AsyncSession, accounts: Sequence[Account]
) -> None:
    for account in accounts:
        account.is_active = False
        account.include_in_dashboard = False
    await session.commit()
    

async def delete_account_record(session: AsyncSession, account: Account) -> None:
    await session.delete(account)
    await session.commit()

async def delete_account_records(
    session: AsyncSession, accounts: Sequence[Account]
) -> None:
    for account in accounts:
        await session.delete(account)
    await session.commit()    