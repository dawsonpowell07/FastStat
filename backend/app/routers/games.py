from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.game import GameCreate, GameRead, GameUpdate
from app.services import games as svc

router = APIRouter(prefix="/api/v1", tags=["games"])


@router.post("/games", response_model=GameRead, status_code=201)
async def create_game(
    data: GameCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_game(db, data, program_id)


@router.get("/games", response_model=list[GameRead])
async def list_games(
    team_id: UUID | None = None,
    season_id: UUID | None = None,
    from_date: date | None = None,
    to_date: date | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.list_games(db, program_id, team_id, season_id, from_date, to_date)


@router.get("/games/{game_id}", response_model=GameRead)
async def get_game(
    game_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_game(db, game_id, program_id)


@router.patch("/games/{game_id}", response_model=GameRead)
async def update_game(
    game_id: UUID,
    data: GameUpdate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.update_game(db, game_id, data, program_id)


@router.delete("/games/{game_id}", status_code=204)
async def delete_game(
    game_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    await svc.delete_game(db, game_id, program_id)
