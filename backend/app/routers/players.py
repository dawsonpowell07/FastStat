from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.box_score import StatViewResponse
from app.schemas.player import PlayerCreate, PlayerRead, PlayerUpdate
from app.services import players as svc
from app.stats.aggregates import get_player_stats

router = APIRouter(prefix="/api/v1", tags=["players"])


@router.post("/players", response_model=PlayerRead, status_code=201)
async def create_player(
    data: PlayerCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_player(db, data, program_id)


@router.get("/players", response_model=list[PlayerRead])
async def list_players(
    q: str | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.list_players(db, program_id, q)


@router.get("/players/{player_id}", response_model=PlayerRead)
async def get_player(
    player_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_player(db, player_id, program_id)


@router.patch("/players/{player_id}", response_model=PlayerRead)
async def update_player(
    player_id: UUID,
    data: PlayerUpdate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.update_player(db, player_id, data, program_id)


@router.get("/players/{player_id}/stats", response_model=StatViewResponse)
async def player_stats(
    player_id: UUID,
    season_id: UUID | None = None,
    team_id: UUID | None = None,
    split: str | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await get_player_stats(db, player_id, program_id, season_id, team_id, split)
