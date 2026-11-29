from collections.abc import Sequence
from sqlalchemy import select,delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Account,Transaction,Import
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
    await session.execute(
        delete(Transaction).where(Transaction.account_id == account.id)
    )
    await session.execute(
        delete(Import).where(Import.account_id == account.id)
    )
    await session.delete(account)
    await session.commit()

async def delete_account_records(
    session: AsyncSession, accounts: Sequence[Account]
) -> None:
    if not accounts:
        return

    account_ids = [account.id for account in accounts]

    # 1. Delete transactions first (in case transactions also reference imports.id)
    await session.execute(
        delete(Transaction).where(Transaction.account_id.in_(account_ids))
    )
    # 2. Delete imports tied to those accounts
    await session.execute(
        delete(Import).where(Import.account_id.in_(account_ids))
    )
    # 3. Delete the accounts
    await session.execute(
        delete(Account).where(Account.id.in_(account_ids))
    )
    await session.commit()