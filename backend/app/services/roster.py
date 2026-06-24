from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.basketball_box_score import BasketballBoxScore
from app.models.roster_entry import RosterEntry
from app.schemas.roster_entry import RosterEntryCreate, RosterEntryUpdate


async def create_roster_entry(db: AsyncSession, data: RosterEntryCreate, program_id: UUID) -> RosterEntry:
    entry = RosterEntry(**data.model_dump())
    db.add(entry)
    try:
        await db.flush()
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Player already on roster for this team and season")
    return entry


async def list_roster_entries(
    db: AsyncSession,
    program_id: UUID,
    team_id: UUID | None = None,
    season_id: UUID | None = None,
) -> list[RosterEntry]:
    stmt = select(RosterEntry)
    if team_id:
        stmt = stmt.where(RosterEntry.team_id == team_id)
    if season_id:
        stmt = stmt.where(RosterEntry.season_id == season_id)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_roster_entry(db: AsyncSession, entry_id: UUID, program_id: UUID) -> RosterEntry:
    result = await db.execute(select(RosterEntry).where(RosterEntry.id == entry_id))
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=404, detail="Roster entry not found")
    return entry


async def update_roster_entry(
    db: AsyncSession, entry_id: UUID, data: RosterEntryUpdate, program_id: UUID
) -> RosterEntry:
    entry = await get_roster_entry(db, entry_id, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(entry, field, value)
    await db.flush()
    return entry


async def delete_roster_entry(db: AsyncSession, entry_id: UUID, program_id: UUID) -> None:
    entry = await get_roster_entry(db, entry_id, program_id)
    result = await db.execute(
        select(BasketballBoxScore).where(BasketballBoxScore.roster_entry_id == entry_id).limit(1)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="Cannot remove player from roster — they have box score stats recorded",
        )
    await db.delete(entry)
    await db.flush()
