from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.season import SeasonCreate, SeasonRead, SeasonUpdate
from app.services import seasons as svc
from app.stats.aggregates import get_season_games, get_season_leaderboard
from app.schemas.game import GameRead

router = APIRouter(prefix="/api/v1", tags=["seasons"])


@router.post("/seasons", response_model=SeasonRead, status_code=201)
async def create_season(
    data: SeasonCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_season(db, data, program_id)


@router.get("/seasons", response_model=list[SeasonRead])
async def list_seasons(
    is_active: bool | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.list_seasons(db, program_id, is_active)


@router.get("/seasons/{season_id}", response_model=SeasonRead)
async def get_season(
    season_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_season(db, season_id, program_id)


@router.patch("/seasons/{season_id}", response_model=SeasonRead)
async def update_season(
    season_id: UUID,
    data: SeasonUpdate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.update_season(db, season_id, data, program_id)


@router.get("/seasons/{season_id}/leaderboard")
async def season_leaderboard(
    season_id: UUID,
    stat: str = "points",
    mode: str = "total",
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await get_season_leaderboard(db, season_id, program_id, stat, mode)


@router.get("/seasons/{season_id}/games", response_model=list[GameRead])
async def season_games(
    season_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await get_season_games(db, season_id, program_id)
