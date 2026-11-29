from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class GoalCreate(BaseModel):
    category_id: Optional[str] = None
    name: str
    target_amount: Decimal
    current_amount: Decimal = Decimal("0")
    month: Optional[str] = None
    year: int
    type: str = "MONTHLY"
    deadline: Optional[date] = None


class GoalUpdate(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[Decimal] = None
    current_amount: Optional[Decimal] = None
    month: Optional[str] = None
    year: Optional[int] = None
    type: Optional[str] = None
    deadline: Optional[date] = None
    is_active: Optional[bool] = None


class GoalResponse(BaseModel):
    id: str
    category_id: Optional[str]
    name: str
    target_amount: Decimal
    current_amount: Decimal
    month: Optional[str]
    year: int
    type: str
    deadline: Optional[date]
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}