from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict
from typing import Literal


class ProgramCreate(BaseModel):
    name: str
    level: Literal["high_school", "college"] | None = None


class ProgramUpdate(BaseModel):
    name: str | None = None
    level: Literal["high_school", "college"] | None = None


class ProgramRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    level: str | None
    created_at: datetime
    updated_at: datetime
