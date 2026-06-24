from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class PlayerCreate(BaseModel):
    first_name: str
    last_name: str
    height_inches: int | None = None
    birth_year: int | None = None
    notes: str | None = None


class PlayerUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    height_inches: int | None = None
    birth_year: int | None = None
    notes: str | None = None


class PlayerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    program_id: UUID
    first_name: str
    last_name: str
    height_inches: int | None
    birth_year: int | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
