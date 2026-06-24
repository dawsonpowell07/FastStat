from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_program_id
from app.schemas.program import ProgramCreate, ProgramRead, ProgramUpdate
from app.services import programs as svc

router = APIRouter(prefix="/api/v1", tags=["programs"])


@router.post("/programs", response_model=ProgramRead, status_code=201)
async def create_program(
    data: ProgramCreate,
    db: AsyncSession = Depends(get_db),
    program_id: UUID = Depends(get_current_program_id),
):
    return await svc.create_program(db, data, program_id)


@router.get("/programs/{program_id}", response_model=ProgramRead)
async def get_program(
    program_id: UUID,
    db: AsyncSession = Depends(get_db),
    _: UUID = Depends(get_current_program_id),
):
    return await svc.get_program(db, program_id)


@router.patch("/programs/{program_id}", response_model=ProgramRead)
async def update_program(
    program_id: UUID,
    data: ProgramUpdate,
    db: AsyncSession = Depends(get_db),
    _: UUID = Depends(get_current_program_id),
):
    return await svc.update_program(db, program_id, data)
