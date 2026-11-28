from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Investment, InvestmentHistory, Transaction
from app.routes.investments.schemas import InvestmentFlowPoint


async def fetch_active_investments(session: AsyncSession) -> list[Investment]:
    result = await session.execute(select(Investment).where(Investment.is_active == True))  # noqa: E712
    return list(result.scalars().all())


async def fetch_investment_by_id(session: AsyncSession, investment_id: str) -> Investment | None:
    return await session.get(Investment, investment_id)


async def record_investment_snapshot(
    session: AsyncSession, investment: Investment, value: float
) -> Investment:
    today = date.today()
    investment.current_value = value
    investment.updated_at = today

    snapshot = InvestmentHistory(
        investment_id=investment.id,
        value=value,
        date=today,
    )
    session.add(snapshot)
    await session.commit()
    await session.refresh(investment)
    return investment


async def fetch_investment_history(session: AsyncSession, months: int) -> list[InvestmentHistory]:
    cutoff = date.today() - timedelta(days=months * 30)
    result = await session.execute(
        select(InvestmentHistory)
        .where(InvestmentHistory.date >= cutoff)
        .order_by(InvestmentHistory.date)
    )
    return list(result.scalars().all())


async def compute_investment_flows(
    session: AsyncSession, months: int
) -> list[InvestmentFlowPoint]:
    today = date.today()
    first = date(today.year, today.month, 1)
    for _ in range(months - 1):
        if first.month == 1:
            first = date(first.year - 1, 12, 1)
        else:
            first = date(first.year, first.month - 1, 1)

    rows = (
        await session.execute(
            select(
                func.strftime("%m", Transaction.transaction_date).label("month"),
                func.strftime("%Y", Transaction.transaction_date).label("year"),
                Transaction.description,
                func.sum(Transaction.amount).label("total"),
            )
            .where(
                Transaction.transaction_date >= first,
                Transaction.type == "TRANSFER",
            )
            .group_by(
                func.strftime("%m", Transaction.transaction_date),
                func.strftime("%Y", Transaction.transaction_date),
                Transaction.description,
            )
            .order_by(
                func.strftime("%Y", Transaction.transaction_date),
                func.strftime("%m", Transaction.transaction_date),
            )
        )
    ).all()

    result: list[InvestmentFlowPoint] = []
    for month, year, description, total in rows:
        key = f"{year}-{month}"
        point = next((p for p in result if f"{p.year}-{p.month:02d}" == key), None)
        if point is None:
            point = InvestmentFlowPoint(
                month=int(month), year=int(year), applied=0.0, redeemed=0.0
            )
            result.append(point)
        lowered = str(description).lower()
        if lowered.startswith("resgat"):
            point.redeemed += float(total)
        elif lowered.startswith("aplica"):
            point.applied += float(total)

    return result