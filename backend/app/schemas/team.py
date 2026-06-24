from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class TeamCreate(BaseModel):
    name: str
    level: Literal["varsity", "jv", "freshman"] | None = None


class TeamUpdate(BaseModel):
    name: str | None = None
    level: Literal["varsity", "jv", "freshman"] | None = None


class TeamRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    program_id: UUID
    name: str
    level: str | None
    created_at: datetime
    updated_at: datetime
