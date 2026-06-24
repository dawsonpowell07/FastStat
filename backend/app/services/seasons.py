from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.season import Season
from app.schemas.season import SeasonCreate, SeasonUpdate


async def create_season(db: AsyncSession, data: SeasonCreate, program_id: UUID) -> Season:
    season = Season(program_id=program_id, **data.model_dump())
    db.add(season)
    try:
        await db.flush()
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Season name already exists for this program")
    return season


async def list_seasons(db: AsyncSession, program_id: UUID, is_active: bool | None = None) -> list[Season]:
    stmt = select(Season).where(Season.program_id == program_id)
    if is_active is not None:
        stmt = stmt.where(Season.is_active == is_active)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_season(db: AsyncSession, season_id: UUID, program_id: UUID) -> Season:
    result = await db.execute(
        select(Season).where(Season.id == season_id, Season.program_id == program_id)
    )
    season = result.scalar_one_or_none()
    if not season:
        raise HTTPException(status_code=404, detail="Season not found")
    return season


async def update_season(db: AsyncSession, season_id: UUID, data: SeasonUpdate, program_id: UUID) -> Season:
    season = await get_season(db, season_id, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(season, field, value)
    try:
        await db.flush()
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Season name already exists for this program")
    return season
