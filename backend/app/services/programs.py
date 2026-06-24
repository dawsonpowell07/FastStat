from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models.program import Program
from app.schemas.program import ProgramCreate, ProgramUpdate


async def create_program(db: AsyncSession, data: ProgramCreate, program_id: UUID) -> Program:
    program = Program(id=program_id, name=data.name, level=data.level)
    db.add(program)
    await db.flush()
    return program


async def get_program(db: AsyncSession, program_id: UUID) -> Program:
    result = await db.execute(select(Program).where(Program.id == program_id))
    program = result.scalar_one_or_none()
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    return program


async def update_program(db: AsyncSession, program_id: UUID, data: ProgramUpdate) -> Program:
    program = await get_program(db, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(program, field, value)
    await db.flush()
    return program
