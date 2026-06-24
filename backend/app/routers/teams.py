from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.box_score import StatViewResponse
from app.schemas.team import TeamCreate, TeamRead, TeamUpdate
from app.services import teams as svc
from app.stats.aggregates import get_team_stats

router = APIRouter(prefix="/api/v1", tags=["teams"])


@router.post("/teams", response_model=TeamRead, status_code=201)
async def create_team(
    data: TeamCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_team(db, data, program_id)


@router.get("/teams", response_model=list[TeamRead])
async def list_teams(
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.list_teams(db, program_id)


@router.get("/teams/{team_id}", response_model=TeamRead)
async def get_team(
    team_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_team(db, team_id, program_id)


@router.patch("/teams/{team_id}", response_model=TeamRead)
async def update_team(
    team_id: UUID,
    data: TeamUpdate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.update_team(db, team_id, data, program_id)


@router.get("/teams/{team_id}/stats", response_model=StatViewResponse)
async def team_stats(
    team_id: UUID,
    season_id: UUID | None = None,
    split: str | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await get_team_stats(db, team_id, program_id, season_id, split)
