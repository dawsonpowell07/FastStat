from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, model_validator


class DerivedStats(BaseModel):
    reb: int
    fg_pct: float | None
    three_pct: float | None
    ft_pct: float | None
    efg_pct: float | None
    ts_pct: float | None


class BoxScoreUpsertLine(BaseModel):
    roster_entry_id: UUID
    minutes: float | None = None
    points: int = 0
    fgm: int = 0
    fga: int = 0
    three_pm: int = 0
    three_pa: int = 0
    ftm: int = 0
    fta: int = 0
    oreb: int = 0
    dreb: int = 0
    assists: int = 0
    steals: int = 0
    blocks: int = 0
    turnovers: int = 0
    fouls: int = 0

    @model_validator(mode="after")
    def validate_stat_constraints(self):
        errors = []
        if self.fgm > self.fga:
            errors.append("fgm cannot exceed fga")
        if self.three_pm > self.three_pa:
            errors.append("three_pm cannot exceed three_pa")
        if self.ftm > self.fta:
            errors.append("ftm cannot exceed fta")
        if self.three_pm > self.fgm:
            errors.append("three_pm cannot exceed fgm")
        for field in ["points", "fgm", "fga", "three_pm", "three_pa", "ftm", "fta",
                      "oreb", "dreb", "assists", "steals", "blocks", "turnovers", "fouls"]:
            if getattr(self, field) < 0:
                errors.append(f"{field} cannot be negative")
        if errors:
            raise ValueError("; ".join(errors))
        return self


class BoxScorePutRequest(BaseModel):
    lines: list[BoxScoreUpsertLine]


class BoxScoreLineRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    game_id: UUID
    roster_entry_id: UUID
    minutes: float | None
    points: int
    fgm: int
    fga: int
    three_pm: int
    three_pa: int
    ftm: int
    fta: int
    oreb: int
    dreb: int
    assists: int
    steals: int
    blocks: int
    turnovers: int
    fouls: int
    derived: DerivedStats
    created_at: datetime
    updated_at: datetime


class RawStatTotals(BaseModel):
    points: int
    fgm: int
    fga: int
    three_pm: int
    three_pa: int
    ftm: int
    fta: int
    oreb: int
    dreb: int
    assists: int
    steals: int
    blocks: int
    turnovers: int
    fouls: int


class StatAverages(BaseModel):
    points: float
    fgm: float
    fga: float
    three_pm: float
    three_pa: float
    ftm: float
    fta: float
    oreb: float
    dreb: float
    assists: float
    steals: float
    blocks: float
    turnovers: float
    fouls: float


class StatViewResponse(BaseModel):
    games_played: int
    totals: RawStatTotals
    averages: StatAverages
    derived: DerivedStats
