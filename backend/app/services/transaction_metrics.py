from datetime import datetime
from decimal import Decimal
from typing import TypedDict

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Transaction


class IncomeExpenseSummary(TypedDict):
    inc: Decimal
    exp: Decimal
    save: Decimal


class BalanceSnapshot(TypedDict):
    open: Decimal
    close: Decimal


async def get_inc_exp_save(
    db: AsyncSession,
    active_tx_accounts,
    start: datetime | None = None,
    end: datetime | None = None,
    get_inc: bool = True,
    get_exp: bool = True,
    get_save: bool = False,
    exclude_internal: bool = False,
    get_all: bool = False,
) -> IncomeExpenseSummary:
    aggr = []
    filters = [
        Transaction.account_id.in_(active_tx_accounts),
        Transaction.type.in_(["INCOME", "EXPENSE", "SAVINGS"]),
    ]
    if exclude_internal:
        filters.append(Transaction.is_internal == False)  # noqa: E712

    if get_inc:
        aggr.append(
            func.coalesce(
                func.sum(
                    case(
                        (Transaction.type == "INCOME", Transaction.amount),
                        else_=0,
                    )
                ),
                0,
            ).label("income")
        )

    if get_exp:
        aggr.append(
            func.coalesce(
                func.sum(
                    case(
                        (Transaction.type == "EXPENSE", Transaction.amount),
                        else_=0,
                    )
                ),
                0,
            ).label("expense")
        )

    if get_save:
        aggr.append(
            func.coalesce(
                func.sum(
                    case(
                        (Transaction.type == "SAVINGS", Transaction.amount),
                        else_=0,
                    )
                ),
                0,
            ).label("savings")
        )

    if start is not None and get_all is False:
        filters.append(Transaction.transaction_date >= start)

    if end is not None:
        filters.append(Transaction.transaction_date <= end)

    result = await db.execute(select(*aggr).where(*filters))
    row = result.one()

    inc: Decimal = Decimal(str(row.income)) if get_inc else Decimal("0.00")
    exp: Decimal = Decimal(str(row.expense)) if get_exp else Decimal("0.00")
    save: Decimal = Decimal(str(row.savings)) if get_save else Decimal("0.00")

    return {
        "inc": inc,
        "exp": exp,
        "save": save,
    }


async def get_last_trans(db: AsyncSession, active_tx_accounts) -> Transaction | None:
    return (
        await db.execute(
            select(Transaction)
            .where(Transaction.account_id.in_(active_tx_accounts))
            .order_by(Transaction.transaction_date.desc())
            .limit(1)
        )
    ).scalar_one_or_none()


async def get_first_trans(db: AsyncSession, active_tx_accounts) -> Transaction | None:
    return (
        await db.execute(
            select(Transaction)
            .where(Transaction.account_id.in_(active_tx_accounts))
            .order_by(Transaction.transaction_date.asc())
            .limit(1)
        )
    ).scalar_one_or_none()


async def get_open_close_bal(
    db: AsyncSession,
    active_tx_accounts,
    start: datetime,
    end: datetime,
) -> BalanceSnapshot:
    open_res = await db.scalar(
        select(Transaction.balance)
        .where(
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.transaction_date <= start,
            Transaction.balance.is_not(None),
        )
        .order_by(Transaction.transaction_date.desc())
        .limit(1)
    )

    close_res = await db.scalar(
        select(Transaction.balance)
        .where(
            Transaction.account_id.in_(active_tx_accounts),
            Transaction.transaction_date <= end,
            Transaction.balance.is_not(None),
        )
        .order_by(Transaction.transaction_date.desc())
        .limit(1)
    )

    return {
        "open": Decimal(open_res or 0),
        "close": Decimal(close_res or 0),
    }