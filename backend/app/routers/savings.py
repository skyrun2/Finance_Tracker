from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Account, Category, Investment, Subcategory, Transaction

router = APIRouter(prefix="/api/v1/savings", tags=["savings"])


class SavingsBucketCreate(BaseModel):
    name: str
    description: str | None = None
    current_value: float = 0.0
    invested_value: float = 0.0
    type: str = "OWEALTH"


class SavingsBucketUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    current_value: float | None = None
    invested_value: float | None = None
    type: str | None = None


@router.get("")
async def get_savings_overview(
    months: int = Query(6, ge=1, le=24),
    db: AsyncSession = Depends(get_db),
):
    active_accounts = select(Account.id).where(Account.is_active == True).scalar_subquery()

    # 1. Aggregate real SAVINGS transactions grouped by subcategory (OWealth, SafeBox, Spend & Save, Targets, Fixed)
    bucket_rows = (
        await db.execute(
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

    # 2. Monthly savings activity trend
    monthly_rows = (
        await db.execute(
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
            "year": int(r.year),
            "month": int(r.month),
            "volume": float(r.volume or 0),
            "count": int(r.count or 0),
        }
        for r in reversed(monthly_rows)
    ]

    # 3. Manual / tracked savings buckets (reusing Investment model table)
    manual_buckets = (
        await db.scalars(select(Investment).where(Investment.is_active == True).order_by(Investment.created_at.desc()))
    ).all()

    # 4. Recent savings transactions
    recent_txns = (
        await db.scalars(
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
            for t in recent_txns
        ],
    }


@router.post("/buckets", status_code=status.HTTP_201_CREATED)
async def create_savings_bucket(body: SavingsBucketCreate, db: AsyncSession = Depends(get_db)):
    bucket = Investment(
        name=body.name,
        description=body.description,
        current_value=body.current_value,
        invested_value=body.invested_value,
        type=body.type,
    )
    db.add(bucket)
    await db.commit()
    await db.refresh(bucket)
    return bucket


@router.patch("/buckets/{bucket_id}")
async def update_savings_bucket(bucket_id: str, body: SavingsBucketUpdate, db: AsyncSession = Depends(get_db)):
    bucket = await db.get(Investment, bucket_id)
    if not bucket or not bucket.is_active:
        raise HTTPException(status_code=404, detail="Savings bucket not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(bucket, k, v)
    bucket.updated_at = date.today()
    await db.commit()
    await db.refresh(bucket)
    return bucket


@router.delete("/buckets/{bucket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_savings_bucket(bucket_id: str, db: AsyncSession = Depends(get_db)):
    bucket = await db.get(Investment, bucket_id)
    if not bucket:
        raise HTTPException(status_code=404, detail="Savings bucket not found")
    bucket.is_active = False
    await db.commit()