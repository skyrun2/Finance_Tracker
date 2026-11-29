from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session


async def get_database_session() -> AsyncIterator[AsyncSession]:
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()