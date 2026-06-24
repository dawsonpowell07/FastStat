from datetime import date
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.game import Game
from app.models.season import Season
from app.models.team import Team
from app.schemas.game import GameCreate, GameUpdate


def _compute_result(team_score: int | None, opponent_score: int | None) -> str | None:
    if team_score is None or opponent_score is None:
        return None
    if team_score > opponent_score:
        return "W"
    if team_score < opponent_score:
        return "L"
    return "T"


async def create_game(db: AsyncSession, data: GameCreate, program_id: UUID) -> Game:
    team = await db.execute(select(Team).where(Team.id == data.team_id, Team.program_id == program_id))
    if not team.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Team not found")
    season = await db.execute(select(Season).where(Season.id == data.season_id, Season.program_id == program_id))
    if not season.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Season not found")

    game_data = data.model_dump()
    game_data["result"] = _compute_result(data.team_score, data.opponent_score)
    game = Game(**game_data)
    db.add(game)
    await db.flush()
    return game


async def list_games(
    db: AsyncSession,
    program_id: UUID,
    team_id: UUID | None = None,
    season_id: UUID | None = None,
    from_date: date | None = None,
    to_date: date | None = None,
) -> list[Game]:
    stmt = (
        select(Game)
        .join(Team, Game.team_id == Team.id)
        .where(Team.program_id == program_id)
    )
    if team_id:
        stmt = stmt.where(Game.team_id == team_id)
    if season_id:
        stmt = stmt.where(Game.season_id == season_id)
    if from_date:
        stmt = stmt.where(Game.game_date >= from_date)
    if to_date:
        stmt = stmt.where(Game.game_date <= to_date)
    stmt = stmt.order_by(Game.game_date)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_game(db: AsyncSession, game_id: UUID, program_id: UUID) -> Game:
    result = await db.execute(
        select(Game)
        .join(Team, Game.team_id == Team.id)
        .where(Game.id == game_id, Team.program_id == program_id)
    )
    game = result.scalar_one_or_none()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game


async def update_game(db: AsyncSession, game_id: UUID, data: GameUpdate, program_id: UUID) -> Game:
    game = await get_game(db, game_id, program_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(game, field, value)
    new_result = _compute_result(game.team_score, game.opponent_score)
    if new_result is not None:
        game.result = new_result
    await db.flush()
    return game


async def delete_game(db: AsyncSession, game_id: UUID, program_id: UUID) -> None:
    game = await get_game(db, game_id, program_id)
    await db.delete(game)
    await db.flush()
