from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_database_session
from app.routes.goals._helpers import (
    create_goal_record,
    deactivate_goal_record,
    fetch_active_goal,
    fetch_active_goals,
    update_goal_record,
)
from app.routes.goals.schemas import GoalCreate, GoalResponse, GoalUpdate

goals_router = APIRouter(prefix="/api/v1/goals", tags=["goals"])


@goals_router.get("", response_model=list[GoalResponse])
async def get_goals(session: AsyncSession = Depends(get_database_session)):
    return await fetch_active_goals(session)


@goals_router.post("", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
async def create_goal(payload: GoalCreate, session: AsyncSession = Depends(get_database_session)):
    return await create_goal_record(session, payload)


@goals_router.get("/{goal_id}", response_model=GoalResponse)
async def get_goal(goal_id: str, session: AsyncSession = Depends(get_database_session)):
    goal = await fetch_active_goal(session, goal_id)
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal


@goals_router.patch("/{goal_id}", response_model=GoalResponse)
async def update_goal(
    goal_id: str,
    payload: GoalUpdate,
    session: AsyncSession = Depends(get_database_session),
):
    goal = await fetch_active_goal(session, goal_id)
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return await update_goal_record(session, goal, payload)


@goals_router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_goal(goal_id: str, session: AsyncSession = Depends(get_database_session)):
    goal = await fetch_active_goal(session, goal_id)
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    await deactivate_goal_record(session, goal)