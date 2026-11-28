from datetime import datetime, date
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from decimal import Decimal
from app.models import Transaction
from app.lib.types import Get_inc_exp_save, Open_close_bal


async def get_inc_exp_save(
    db: AsyncSession,
    active_tx_accounts,
    start: datetime | None = None,
    end: datetime | None = None,
    get_inc: bool = True,
    get_exp: bool = True,
    get_save: bool = False,
    exclude_internal: bool = False,
    get_all: bool = False
) -> Get_inc_exp_save:
    aggr = []
    filters = [
        Transaction.account_id.in_(active_tx_accounts),
        Transaction.type.in_(["INCOME", "EXPENSE", "SAVINGS"]),
    ]
    if exclude_internal:
        filters.append(Transaction.is_internal == False)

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

    if end is not None :
        filters.append(Transaction.transaction_date <= end)

    result = await db.execute(select(*aggr).where(*filters))
    row = result.one()

    inc: Decimal = Decimal("0.00")
    exp: Decimal = Decimal("0.00")
    save: Decimal = Decimal("0.00")

    if get_inc:
        inc = Decimal(str(row.income))
    if get_exp:
        exp = Decimal(str(row.expense))
    if get_save:
        save = Decimal(str(row.savings))

    return {
        "inc": inc,
        "exp": exp,
        "save": save,
    }


async def get_last_trans(db:AsyncSession,active_tx_accounts)-> Transaction:
    last_transaction : Transaction|None =(
        await db.execute(
            select(Transaction)
            .where(Transaction.account_id.in_(active_tx_accounts))
            .order_by(Transaction.transaction_date.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    return last_transaction

async def get_first_trans(db:AsyncSession,active_tx_accounts)-> Transaction:
    last_transaction : Transaction|None =(
        await db.execute(
            select(Transaction)
            .where(Transaction.account_id.in_(active_tx_accounts))
            .order_by(Transaction.transaction_date.asc())
            .limit(1)
        )
    ).scalar_one_or_none()
    return last_transaction

    
async def get_open_close_bal(
    db: AsyncSession,
    active_tx_accounts: list,
    start:datetime,
    end:datetime
)->Open_close_bal:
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

    return{
        "open":Decimal(open_res or 0),
        "close":Decimal(close_res or 0)
    }
        
        