from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.roster_entry import RosterEntryCreate, RosterEntryRead, RosterEntryUpdate
from app.services import roster as svc

router = APIRouter(prefix="/api/v1", tags=["roster"])


@router.post("/roster", response_model=RosterEntryRead, status_code=201)
async def create_roster_entry(
    data: RosterEntryCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_roster_entry(db, data, program_id)


@router.get("/roster", response_model=list[RosterEntryRead])
async def list_roster_entries(
    team_id: UUID | None = None,
    season_id: UUID | None = None,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.list_roster_entries(db, program_id, team_id, season_id)


@router.get("/roster/{entry_id}", response_model=RosterEntryRead)
async def get_roster_entry(
    entry_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.get_roster_entry(db, entry_id, program_id)


@router.patch("/roster/{entry_id}", response_model=RosterEntryRead)
async def update_roster_entry(
    entry_id: UUID,
    data: RosterEntryUpdate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.update_roster_entry(db, entry_id, data, program_id)


@router.delete("/roster/{entry_id}", status_code=204)
async def delete_roster_entry(
    entry_id: UUID,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    await svc.delete_roster_entry(db, entry_id, program_id)
