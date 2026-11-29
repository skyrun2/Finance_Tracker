from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class InvestmentResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    current_value: float
    invested_value: float
    type: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class InvestmentSnapshotCreate(BaseModel):
    value: float


class InvestmentHistoryResponse(BaseModel):
    id: str
    investment_id: str
    value: float
    date: date

    model_config = ConfigDict(from_attributes=True)


class InvestmentFlowPoint(BaseModel):
    month: int
    year: int
    applied: float
    redeemed: float