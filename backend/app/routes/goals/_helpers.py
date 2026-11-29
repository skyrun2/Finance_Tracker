from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Goal
from app.routes.goals.schemas import GoalCreate, GoalUpdate


async def fetch_active_goals(session: AsyncSession):
    result = await session.execute(
        select(Goal).where(Goal.is_active == True).order_by(Goal.year.desc(), Goal.month)  # noqa: E712
    )
    return result.scalars().all()


async def fetch_active_goal(session: AsyncSession, goal_id: str) -> Goal | None:
    goal = await session.get(Goal, goal_id)
    if not goal or not goal.is_active:
        return None
    return goal


async def create_goal_record(session: AsyncSession, payload: GoalCreate) -> Goal:
    goal = Goal(**payload.model_dump())
    session.add(goal)
    await session.commit()
    await session.refresh(goal)
    return goal


async def update_goal_record(session: AsyncSession, goal: Goal, payload: GoalUpdate) -> Goal:
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(goal, key, value)
    await session.commit()
    await session.refresh(goal)
    return goal


async def deactivate_goal_record(session: AsyncSession, goal: Goal) -> None:
    goal.is_active = False
    await session.commit()