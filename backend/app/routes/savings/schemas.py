from pydantic import BaseModel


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