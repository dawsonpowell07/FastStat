from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.basketball_box_score import BasketballBoxScore
from app.models.game import Game
from app.models.player import Player
from app.models.roster_entry import RosterEntry
from app.models.season import Season
from app.models.team import Team
from app.schemas.box_score import RawStatTotals, StatAverages, StatViewResponse
from app.schemas.game import GameRead
from app.stats.derived import compute_derived

STAT_COLS = [
    "points", "fgm", "fga", "three_pm", "three_pa",
    "ftm", "fta", "oreb", "dreb", "assists", "steals", "blocks",
    "turnovers", "fouls",
]

ALLOWED_LEADERBOARD_STATS = set(STAT_COLS + ["reb", "minutes"])


def _apply_split(stmt: Select, split: str | None) -> Select:
    if not split:
        return stmt
    if split == "home":
        return stmt.where(Game.location == "home")
    if split == "away":
        return stmt.where(Game.location == "away")
    if split == "wins":
        return stmt.where(Game.result == "W")
    if split == "losses":
        return stmt.where(Game.result == "L")
    if split.startswith("opponent:"):
        opponent = split.removeprefix("opponent:")
        return stmt.where(Game.opponent_name == opponent)
    return stmt


def _build_totals_query(base_filter):
    agg_cols = [func.sum(getattr(BasketballBoxScore, col)).label(col) for col in STAT_COLS]
    return (
        select(
            func.count(func.distinct(BasketballBoxScore.game_id)).label("games_played"),
            *agg_cols,
        )
        .join(Game, BasketballBoxScore.game_id == Game.id)
        .where(base_filter)
    )


def _build_stat_view(row) -> StatViewResponse:
    gp = row.games_played or 0
    raw = {col: getattr(row, col) or 0 for col in STAT_COLS}
    totals = RawStatTotals(**raw)
    averages = StatAverages(**{col: round(raw[col] / gp, 2) if gp else 0.0 for col in STAT_COLS})
    derived = compute_derived(raw)
    return StatViewResponse(games_played=gp, totals=totals, averages=averages, derived=derived)


async def get_player_stats(
    db: AsyncSession,
    player_id: UUID,
    program_id: UUID,
    season_id: UUID | None = None,
    team_id: UUID | None = None,
    split: str | None = None,
) -> StatViewResponse:
    base = (
        BasketballBoxScore.roster_entry_id.in_(
            select(RosterEntry.id).where(RosterEntry.player_id == player_id)
        )
    )
    stmt = _build_totals_query(base)
    if season_id:
        stmt = stmt.where(Game.season_id == season_id)
    if team_id:
        stmt = stmt.join(RosterEntry, BasketballBoxScore.roster_entry_id == RosterEntry.id).where(
            RosterEntry.team_id == team_id
        )
    stmt = _apply_split(stmt, split)
    result = await db.execute(stmt)
    row = result.one()
    return _build_stat_view(row)


async def get_team_stats(
    db: AsyncSession,
    team_id: UUID,
    program_id: UUID,
    season_id: UUID | None = None,
    split: str | None = None,
) -> StatViewResponse:
    team_check = await db.execute(select(Team).where(Team.id == team_id, Team.program_id == program_id))
    if not team_check.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Team not found")

    base = Game.team_id == team_id
    stmt = _build_totals_query(base)
    if season_id:
        stmt = stmt.where(Game.season_id == season_id)
    stmt = _apply_split(stmt, split)
    result = await db.execute(stmt)
    row = result.one()
    return _build_stat_view(row)


async def get_season_leaderboard(
    db: AsyncSession,
    season_id: UUID,
    program_id: UUID,
    stat: str = "points",
    mode: str = "total",
) -> list[dict]:
    if stat not in ALLOWED_LEADERBOARD_STATS:
        raise HTTPException(status_code=422, detail=f"Invalid stat '{stat}'. Allowed: {sorted(ALLOWED_LEADERBOARD_STATS)}")

    season_check = await db.execute(
        select(Season).where(Season.id == season_id, Season.program_id == program_id)
    )
    if not season_check.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Season not found")

    agg_cols = [func.sum(getattr(BasketballBoxScore, col)).label(col) for col in STAT_COLS]
    stmt = (
        select(
            RosterEntry.id.label("roster_entry_id"),
            Player.id.label("player_id"),
            Player.first_name,
            Player.last_name,
            func.count(func.distinct(BasketballBoxScore.game_id)).label("games_played"),
            *agg_cols,
        )
        .join(Game, BasketballBoxScore.game_id == Game.id)
        .join(RosterEntry, BasketballBoxScore.roster_entry_id == RosterEntry.id)
        .join(Player, RosterEntry.player_id == Player.id)
        .where(Game.season_id == season_id)
        .group_by(RosterEntry.id, Player.id, Player.first_name, Player.last_name)
    )
    result = await db.execute(stmt)
    rows = result.all()

    entries = []
    for row in rows:
        gp = row.games_played or 0
        raw = {col: getattr(row, col) or 0 for col in STAT_COLS}
        raw_with_reb = {**raw, "reb": raw["oreb"] + raw["dreb"]}
        total_val = raw_with_reb.get(stat, 0)
        per_game_val = round(total_val / gp, 2) if gp else 0.0
        entries.append({
            "roster_entry_id": row.roster_entry_id,
            "player_id": row.player_id,
            "player_name": f"{row.first_name} {row.last_name}",
            "games_played": gp,
            "total": total_val,
            "per_game": per_game_val,
        })

    sort_key = "per_game" if mode == "per_game" else "total"
    entries.sort(key=lambda x: x[sort_key], reverse=True)
    return entries


async def get_season_games(
    db: AsyncSession,
    season_id: UUID,
    program_id: UUID,
) -> list[Game]:
    season_check = await db.execute(
        select(Season).where(Season.id == season_id, Season.program_id == program_id)
    )
    if not season_check.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Season not found")

    result = await db.execute(
        select(Game)
        .join(Team, Game.team_id == Team.id)
        .where(Game.season_id == season_id, Team.program_id == program_id)
        .order_by(Game.game_date)
    )
    return list(result.scalars().all())
