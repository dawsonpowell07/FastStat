from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class RosterEntryCreate(BaseModel):
    player_id: UUID
    team_id: UUID
    season_id: UUID
    jersey_number: int | None = None
    position: str | None = None
    class_year: str | None = None


class RosterEntryUpdate(BaseModel):
    jersey_number: int | None = None
    position: str | None = None
    class_year: str | None = None


class RosterEntryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    player_id: UUID
    team_id: UUID
    season_id: UUID
    jersey_number: int | None
    position: str | None
    class_year: str | None
    created_at: datetime
    updated_at: datetime
