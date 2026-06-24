from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.box_score import BoxScoreLineRead, BoxScorePutRequest, BoxScoreUpsertLine
from app.services import box_scores as svc

router = APIRouter(prefix="/api/v1", tags=["box_scores"])


@router.put("/games/{game_id}/boxscore", response_model=list[BoxScoreLineRead])
async def upsert_boxscore(
    game_id: UUID,
    request: BoxScorePutRequest,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.upsert_boxscore(db, game_id, request, program_id)


@router.get("/games/{game_id}/boxscore", response_model=list[BoxScoreLineRead])
async def get_boxscore(
    game_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_boxscore(db, game_id, program_id)


@router.patch("/games/{game_id}/boxscore/{roster_entry_id}", response_model=BoxScoreLineRead)
async def patch_boxscore_line(
    game_id: UUID,
    roster_entry_id: UUID,
    data: BoxScoreUpsertLine,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.patch_boxscore_line(db, game_id, roster_entry_id, data, program_id)
