from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import select

from app.database import async_session, init_db
from app.models import Category

DEFAULT_CATEGORY_NAMES = [
    "Bills & Utilities",
    "Transfers",
    "Self Transfers",
    "Savings",
    "Shopping & Payments",
    "Card Payments",
    "Betting & Gaming",
    "Loans & Debt",
    "Bank Charges & Taxes",
    "Cashback & Rewards",
    "Other",
]


async def seed_default_categories() -> None:
    async with async_session() as db:
        result = await db.execute(select(Category.name).where(Category.is_system == True))  # noqa: E712
        existing_names = set(result.scalars().all())

        new_categories = [
            Category(name=name, is_system=True)
            for name in DEFAULT_CATEGORY_NAMES
            if name not in existing_names
        ]
        if new_categories:
            db.add_all(new_categories)
            await db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await seed_default_categories()
    yield