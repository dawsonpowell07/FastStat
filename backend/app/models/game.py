from datetime import date
from uuid import UUID

from sqlalchemy import Date, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPKMixin


class Game(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "game"
    __table_args__ = (Index("ix_game_team_season_date", "team_id", "season_id", "game_date"),)

    team_id: Mapped[UUID] = mapped_column(ForeignKey("team.id"), nullable=False, index=True)
    season_id: Mapped[UUID] = mapped_column(ForeignKey("season.id"), nullable=False, index=True)
    opponent_name: Mapped[str] = mapped_column(Text, nullable=False)
    game_date: Mapped[date] = mapped_column(Date, nullable=False)
    location: Mapped[str | None] = mapped_column(String(8))
    team_score: Mapped[int | None] = mapped_column(Integer)
    opponent_score: Mapped[int | None] = mapped_column(Integer)
    result: Mapped[str | None] = mapped_column(String(1))
    notes: Mapped[str | None] = mapped_column(Text)

    team = relationship("Team", back_populates=None)
    season = relationship("Season", back_populates=None)
