from datetime import date

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Account, Category, Investment, Subcategory, Transaction
from app.routes.savings.schemas import SavingsBucketCreate, SavingsBucketUpdate


async def build_savings_overview(session: AsyncSession, months: int) -> dict:
    active_accounts = select(Account.id).where(Account.is_active == True).scalar_subquery()  # noqa: E712

    bucket_rows = (
        await session.execute(
            select(
                func.coalesce(Subcategory.name, "general").label("product"),
                func.count(Transaction.id).label("tx_count"),
                func.coalesce(func.sum(Transaction.amount), 0).label("total_volume"),
                func.max(Transaction.transaction_date).label("last_activity"),
            )
            .outerjoin(Subcategory, Transaction.subcategory_id == Subcategory.id)
            .outerjoin(Category, Transaction.category_id == Category.id)
            .where(
                Transaction.account_id.in_(active_accounts),
                (Transaction.type == "SAVINGS") | (func.lower(Category.name) == "savings"),
            )
            .group_by(Subcategory.name)
            .order_by(func.sum(Transaction.amount).desc())
        )
    ).all()

    products = [
        {
            "product": row.product,
            "tx_count": int(row.tx_count or 0),
            "total_volume": float(row.total_volume or 0),
            "last_activity": row.last_activity.isoformat() if row.last_activity else None,
        }
        for row in bucket_rows
    ]

    monthly_rows = (
        await session.execute(
            select(
                func.strftime("%Y", Transaction.transaction_date).label("year"),
                func.strftime("%m", Transaction.transaction_date).label("month"),
                func.coalesce(func.sum(Transaction.amount), 0).label("volume"),
                func.count(Transaction.id).label("count"),
            )
            .outerjoin(Category, Transaction.category_id == Category.id)
            .where(
                Transaction.account_id.in_(active_accounts),
                (Transaction.type == "SAVINGS") | (func.lower(Category.name) == "savings"),
            )
            .group_by(
                func.strftime("%Y", Transaction.transaction_date),
                func.strftime("%m", Transaction.transaction_date),
            )
            .order_by(
                func.strftime("%Y", Transaction.transaction_date).desc(),
                func.strftime("%m", Transaction.transaction_date).desc(),
            )
            .limit(months)
        )
    ).all()

    monthly_trend = [
        {
            "year": int(row.year),
            "month": int(row.month),
            "volume": float(row.volume or 0),
            "count": int(row.count or 0),
        }
        for row in reversed(monthly_rows)
    ]

    manual_buckets = (
        await session.scalars(
            select(Investment)
            .where(Investment.is_active == True)  # noqa: E712
            .order_by(Investment.created_at.desc())
        )
    ).all()

    recent_transactions = (
        await session.scalars(
            select(Transaction)
            .outerjoin(Category, Transaction.category_id == Category.id)
            .where(
                Transaction.account_id.in_(active_accounts),
                (Transaction.type == "SAVINGS") | (func.lower(Category.name) == "savings"),
            )
            .order_by(Transaction.transaction_date.desc())
            .limit(15)
        )
    ).all()

    total_tracked_balance = sum(float(b.current_value or 0) for b in manual_buckets)
    total_tracked_principal = sum(float(b.invested_value or 0) for b in manual_buckets)
    total_statement_volume = sum(p["total_volume"] for p in products)

    return {
        "summary": {
            "tracked_balance": total_tracked_balance,
            "tracked_principal": total_tracked_principal,
            "statement_savings_volume": total_statement_volume,
            "total_savings_txns": sum(p["tx_count"] for p in products),
        },
        "products": products,
        "monthly_trend": monthly_trend,
        "buckets": [
            {
                "id": b.id,
                "name": b.name,
                "description": b.description,
                "current_value": float(b.current_value or 0),
                "invested_value": float(b.invested_value or 0),
                "type": b.type,
                "is_active": b.is_active,
            }
            for b in manual_buckets
        ],
        "recent_transactions": [
            {
                "id": t.id,
                "description": t.description,
                "amount": float(t.amount),
                "type": t.type,
                "subcategory_name": t.subcategory_name,
                "transaction_date": t.transaction_date.isoformat(),
                "balance": float(t.balance) if t.balance is not None else None,
            }
            for t in recent_transactions
        ],
    }


async def fetch_active_savings_bucket(session: AsyncSession, bucket_id: str) -> Investment | None:
    bucket = await session.get(Investment, bucket_id)
    if not bucket or not bucket.is_active:
        return None
    return bucket


async def fetch_savings_bucket_by_id(session: AsyncSession, bucket_id: str) -> Investment | None:
    return await session.get(Investment, bucket_id)


async def create_savings_bucket_record(
    session: AsyncSession, payload: SavingsBucketCreate
) -> Investment:
    bucket = Investment(
        name=payload.name,
        description=payload.description,
        current_value=payload.current_value,
        invested_value=payload.invested_value,
        type=payload.type,
    )
    session.add(bucket)
    await session.commit()
    await session.refresh(bucket)
    return bucket


async def update_savings_bucket_record(
    session: AsyncSession, bucket: Investment, payload: SavingsBucketUpdate
) -> Investment:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(bucket, key, value)
    bucket.updated_at = date.today()
    await session.commit()
    await session.refresh(bucket)
    return bucket


async def deactivate_savings_bucket_record(session: AsyncSession, bucket: Investment) -> None:
    bucket.is_active = False
    await session.commit()