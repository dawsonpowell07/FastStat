from datetime import date
from uuid import UUID

from sqlalchemy import Boolean, Date, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin, UUIDPKMixin


class Season(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "season"
    __table_args__ = (UniqueConstraint("program_id", "name"),)

    program_id: Mapped[UUID] = mapped_column(ForeignKey("program.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    start_date: Mapped[date | None] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)
    is_active: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    program = relationship("Program", back_populates=None)
