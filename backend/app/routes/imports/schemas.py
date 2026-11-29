from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class ImportResponse(BaseModel):
    id: str
    account_id: str
    filename: str
    file_type: str
    status: str
    total_rows: int
    processed_rows: int
    error_rows: int
    summary: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    transaction_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class ImportDetailResponse(ImportResponse):
    error_log: Optional[dict] = None
    original_filename: Optional[str] = None