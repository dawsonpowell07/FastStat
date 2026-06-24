from uuid import UUID

from sqlalchemy import ForeignKey, Integer, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPKMixin


class BasketballBoxScore(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "basketball_box_score"
    __table_args__ = (UniqueConstraint("game_id", "roster_entry_id"),)

    game_id: Mapped[UUID] = mapped_column(ForeignKey("game.id", ondelete="CASCADE"), nullable=False, index=True)
    roster_entry_id: Mapped[UUID] = mapped_column(ForeignKey("roster_entry.id"), nullable=False, index=True)
    minutes: Mapped[float | None] = mapped_column(Numeric(4, 1))
    points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fgm: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fga: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    three_pm: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    three_pa: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    ftm: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fta: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    oreb: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    dreb: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    assists: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    steals: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    blocks: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    turnovers: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fouls: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    game = relationship("Game", back_populates=None)
    roster_entry = relationship("RosterEntry", back_populates=None)
