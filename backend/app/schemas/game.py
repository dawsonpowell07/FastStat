from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class GameCreate(BaseModel):
    team_id: UUID
    season_id: UUID
    opponent_name: str
    game_date: date
    location: Literal["home", "away", "neutral"] | None = None
    team_score: int | None = None
    opponent_score: int | None = None
    notes: str | None = None


class GameUpdate(BaseModel):
    opponent_name: str | None = None
    game_date: date | None = None
    location: Literal["home", "away", "neutral"] | None = None
    team_score: int | None = None
    opponent_score: int | None = None
    result: Literal["W", "L", "T"] | None = None
    notes: str | None = None


class GameRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    team_id: UUID
    season_id: UUID
    opponent_name: str
    game_date: date
    location: str | None
    team_score: int | None
    opponent_score: int | None
    result: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
