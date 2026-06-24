from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.team import Team
from app.schemas.team import TeamCreate, TeamUpdate


async def create_team(db: AsyncSession, data: TeamCreate, program_id: UUID) -> Team:
    team = Team(program_id=program_id, **data.model_dump())
    db.add(team)
    try:
        await db.flush()
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Team name already exists for this program")
    return team


async def list_teams(db: AsyncSession, program_id: UUID) -> list[Team]:
    result = await db.execute(select(Team).where(Team.program_id == program_id))
    return list(result.scalars().all())


async def get_team(db: AsyncSession, team_id: UUID, program_id: UUID) -> Team:
    result = await db.execute(
        select(Team).where(Team.id == team_id, Team.program_id == program_id)
    )
    team = result.scalar_one_or_none()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


async def update_team(db: AsyncSession, team_id: UUID, data: TeamUpdate, program_id: UUID) -> Team:
    team = await get_team(db, team_id, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(team, field, value)
    try:
        await db.flush()
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Team name already exists for this program")
    return team
