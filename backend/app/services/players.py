from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.player import Player
from app.schemas.player import PlayerCreate, PlayerUpdate


async def create_player(db: AsyncSession, data: PlayerCreate, program_id: UUID) -> Player:
    player = Player(program_id=program_id, **data.model_dump())
    db.add(player)
    await db.flush()
    return player


async def list_players(db: AsyncSession, program_id: UUID, q: str | None = None) -> list[Player]:
    stmt = select(Player).where(Player.program_id == program_id)
    if q:
        pattern = f"%{q}%"
        stmt = stmt.where(
            (Player.first_name + " " + Player.last_name).ilike(pattern)
        )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_player(db: AsyncSession, player_id: UUID, program_id: UUID) -> Player:
    result = await db.execute(
        select(Player).where(Player.id == player_id, Player.program_id == program_id)
    )
    player = result.scalar_one_or_none()
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return player


async def update_player(db: AsyncSession, player_id: UUID, data: PlayerUpdate, program_id: UUID) -> Player:
    player = await get_player(db, player_id, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(player, field, value)
    await db.flush()
    return player
