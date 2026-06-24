from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class SeasonCreate(BaseModel):
    name: str
    start_date: date | None = None
    end_date: date | None = None
    is_active: bool = False


class SeasonUpdate(BaseModel):
    name: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_active: bool | None = None


class SeasonRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    program_id: UUID
    name: str
    start_date: date | None
    end_date: date | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
