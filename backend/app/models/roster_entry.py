from uuid import UUID

from sqlalchemy import ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPKMixin


class RosterEntry(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "roster_entry"
    __table_args__ = (UniqueConstraint("player_id", "team_id", "season_id"),)

    player_id: Mapped[UUID] = mapped_column(ForeignKey("player.id"), nullable=False, index=True)
    team_id: Mapped[UUID] = mapped_column(ForeignKey("team.id"), nullable=False, index=True)
    season_id: Mapped[UUID] = mapped_column(ForeignKey("season.id"), nullable=False, index=True)
    jersey_number: Mapped[int | None] = mapped_column(Integer)
    position: Mapped[str | None] = mapped_column(String(8))
    class_year: Mapped[str | None] = mapped_column(String(4))

    player = relationship("Player", back_populates=None)
    team = relationship("Team", back_populates=None)
    season = relationship("Season", back_populates=None)
