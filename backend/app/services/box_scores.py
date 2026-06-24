from uuid import UUID, uuid4
from datetime import UTC, datetime

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.basketball_box_score import BasketballBoxScore
from app.models.roster_entry import RosterEntry
from app.schemas.box_score import BoxScoreLineRead, BoxScorePutRequest, BoxScoreUpsertLine
from app.services.games import get_game
from app.stats.derived import compute_derived

STAT_COLS = [
    "minutes", "points", "fgm", "fga", "three_pm", "three_pa",
    "ftm", "fta", "oreb", "dreb", "assists", "steals", "blocks",
    "turnovers", "fouls",
]


def _row_to_read(row: BasketballBoxScore) -> BoxScoreLineRead:
    raw = {col: getattr(row, col) or 0 for col in STAT_COLS}
    raw["oreb"] = row.oreb
    raw["dreb"] = row.dreb
    return BoxScoreLineRead(
        id=row.id,
        game_id=row.game_id,
        roster_entry_id=row.roster_entry_id,
        minutes=row.minutes,
        points=row.points,
        fgm=row.fgm,
        fga=row.fga,
        three_pm=row.three_pm,
        three_pa=row.three_pa,
        ftm=row.ftm,
        fta=row.fta,
        oreb=row.oreb,
        dreb=row.dreb,
        assists=row.assists,
        steals=row.steals,
        blocks=row.blocks,
        turnovers=row.turnovers,
        fouls=row.fouls,
        derived=compute_derived(raw),
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


async def upsert_boxscore(
    db: AsyncSession,
    game_id: UUID,
    request: BoxScorePutRequest,
    program_id: UUID,
) -> list[BoxScoreLineRead]:
    game = await get_game(db, game_id, program_id)

    # Verify all roster_entry_ids belong to this game's team + season
    roster_entry_ids = [line.roster_entry_id for line in request.lines]
    result = await db.execute(
        select(RosterEntry).where(
            RosterEntry.id.in_(roster_entry_ids),
            RosterEntry.team_id == game.team_id,
            RosterEntry.season_id == game.season_id,
        )
    )
    valid_entries = {e.id for e in result.scalars().all()}
    invalid = [str(rid) for rid in roster_entry_ids if rid not in valid_entries]
    if invalid:
        raise HTTPException(
            status_code=422,
            detail=f"roster_entry_ids not valid for this game's team+season: {invalid}",
        )

    now = datetime.now(UTC)
    rows = [
        {
            "id": uuid4(),
            "game_id": game_id,
            "roster_entry_id": line.roster_entry_id,
            "minutes": line.minutes,
            "points": line.points,
            "fgm": line.fgm,
            "fga": line.fga,
            "three_pm": line.three_pm,
            "three_pa": line.three_pa,
            "ftm": line.ftm,
            "fta": line.fta,
            "oreb": line.oreb,
            "dreb": line.dreb,
            "assists": line.assists,
            "steals": line.steals,
            "blocks": line.blocks,
            "turnovers": line.turnovers,
            "fouls": line.fouls,
            "created_at": now,
            "updated_at": now,
        }
        for line in request.lines
    ]

    stmt = pg_insert(BasketballBoxScore).values(rows)
    stmt = stmt.on_conflict_do_update(
        index_elements=["game_id", "roster_entry_id"],
        set_={col: stmt.excluded[col] for col in STAT_COLS + ["updated_at"]},
    )
    await db.execute(stmt)
    await db.flush()

    return await get_boxscore(db, game_id, program_id)


async def get_boxscore(
    db: AsyncSession,
    game_id: UUID,
    program_id: UUID,
) -> list[BoxScoreLineRead]:
    await get_game(db, game_id, program_id)
    result = await db.execute(
        select(BasketballBoxScore).where(BasketballBoxScore.game_id == game_id)
    )
    rows = result.scalars().all()
    return [_row_to_read(row) for row in rows]


async def patch_boxscore_line(
    db: AsyncSession,
    game_id: UUID,
    roster_entry_id: UUID,
    data: BoxScoreUpsertLine,
    program_id: UUID,
) -> BoxScoreLineRead:
    await get_game(db, game_id, program_id)
    result = await db.execute(
        select(BasketballBoxScore).where(
            BasketballBoxScore.game_id == game_id,
            BasketballBoxScore.roster_entry_id == roster_entry_id,
        )
    )
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Box score line not found")

    for col in STAT_COLS:
        val = getattr(data, col, None)
        if val is not None:
            setattr(row, col, val)
    await db.flush()
    await db.refresh(row)
    return _row_to_read(row)
