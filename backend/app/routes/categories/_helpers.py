from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Category, Transaction
from app.routes.categories.schemas import CategoryCreate, CategoryUpdate


def get_cycle_range(month: int, year: int) -> tuple[date, date]:
    if month == 1:
        previous_month, previous_year = 12, year - 1
    else:
        previous_month, previous_year = month - 1, year
    start_date = date(previous_year, previous_month, 6)
    end_date = date(year, month, 6)
    return start_date, end_date


async def fetch_active_categories_with_spending(
    session: AsyncSession, month: int | None, year: int | None
):
    today = date.today()
    year = year or today.year
    month = month or today.month
    cycle_start, cycle_end = get_cycle_range(month, year)

    result = await session.execute(select(Category).where(Category.is_active == True))  # noqa: E712
    categories = result.scalars().all()

    spending_result = await session.execute(
        select(
            Transaction.category_id,
            func.coalesce(func.sum(Transaction.amount), 0).label("total"),
        )
        .where(
            Transaction.type == "EXPENSE",
            Transaction.category_id.isnot(None),
            Transaction.transaction_date >= cycle_start,
            Transaction.transaction_date <= cycle_end,
        )
        .group_by(Transaction.category_id)
    )
    spending_by_category_id = {row[0]: Decimal(str(row[1])) for row in spending_result}

    for category in categories:
        category.spending = spending_by_category_id.get(category.id, Decimal("0"))

    return categories


async def fetch_active_category(session: AsyncSession, category_id: str) -> Category | None:
    category = await session.get(Category, category_id)
    if not category or not category.is_active:
        return None
    return category


async def create_category_record(session: AsyncSession, payload: CategoryCreate) -> Category:
    category = Category(**payload.model_dump())
    session.add(category)
    await session.commit()
    await session.refresh(category)
    return category


async def update_category_record(
    session: AsyncSession, category: Category, payload: CategoryUpdate
) -> Category:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(category, key, value)
    await session.commit()
    await session.refresh(category)
    return category


async def deactivate_category_record(session: AsyncSession, category: Category) -> None:
    category.is_active = False
    await session.commit()