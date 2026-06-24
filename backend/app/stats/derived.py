from app.schemas.box_score import DerivedStats


def _safe_div(num: float, denom: float) -> float | None:
    if not denom:
        return None
    return round(num / denom, 4)


def compute_derived(raw: dict) -> DerivedStats:
    return DerivedStats(
        reb=raw["oreb"] + raw["dreb"],
        fg_pct=_safe_div(raw["fgm"], raw["fga"]),
        three_pct=_safe_div(raw["three_pm"], raw["three_pa"]),
        ft_pct=_safe_div(raw["ftm"], raw["fta"]),
        efg_pct=_safe_div(raw["fgm"] + 0.5 * raw["three_pm"], raw["fga"]),
        ts_pct=_safe_div(raw["points"], 2 * (raw["fga"] + 0.44 * raw["fta"])),
    )
