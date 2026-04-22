from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel


class Team(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    owner_id: str  # Supabase auth user UUID
    season_label: str  # e.g. "2024-25"
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)


class TeamMember(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team_id: int = Field(foreign_key="team.id")
    user_id: str  # Supabase auth user UUID
    role: str  # 'owner' | 'assistant' | 'viewer'


class Player(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team_id: int = Field(foreign_key="team.id")
    first_name: str
    last_name: str
    jersey_number: Optional[int] = None
    position: Optional[str] = None
    is_active: bool = True


class Game(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    team_id: int = Field(foreign_key="team.id")
    game_date: str
    opponent_name: str
    location: Optional[str] = None  # 'home' | 'away' | 'neutral'
    result: Optional[str] = None  # 'W' | 'L'
    team_score: Optional[int] = None
    opponent_score: Optional[int] = None
    season_label: str
    notes: Optional[str] = None


class PlayerGameStats(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    game_id: int = Field(foreign_key="game.id")
    player_id: int = Field(foreign_key="player.id")

    # Raw box score
    minutes: Optional[float] = None
    fgm: Optional[int] = None
    fga: Optional[int] = None
    fg3m: Optional[int] = None
    fg3a: Optional[int] = None
    ftm: Optional[int] = None
    fta: Optional[int] = None
    oreb: Optional[int] = None
    dreb: Optional[int] = None
    reb: Optional[int] = None
    ast: Optional[int] = None
    stl: Optional[int] = None
    blk: Optional[int] = None
    tov: Optional[int] = None
    pf: Optional[int] = None
    pts: Optional[int] = None
    plus_minus: Optional[int] = None

    # Computed on save
    fg_pct: Optional[float] = None
    fg3_pct: Optional[float] = None
    ft_pct: Optional[float] = None
    true_shooting_pct: Optional[float] = None
    usage_rate: Optional[float] = None
    per_36_pts: Optional[float] = None
    per_36_reb: Optional[float] = None
    per_36_ast: Optional[float] = None

    did_not_play: bool = False
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default_factory=datetime.utcnow)
