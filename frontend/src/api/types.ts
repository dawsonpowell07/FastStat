// ── Programs ──────────────────────────────────────────────────────────────
export interface Program {
  id: string
  name: string
  level: 'high_school' | 'college' | null
  created_at: string
  updated_at: string
}

export interface ProgramUpdate {
  name?: string
  level?: 'high_school' | 'college'
}

// ── Seasons ───────────────────────────────────────────────────────────────
export interface Season {
  id: string
  program_id: string
  name: string
  start_date: string | null
  end_date: string | null
  is_active: boolean
}

export interface SeasonCreate {
  name: string
  start_date?: string
  end_date?: string
  is_active?: boolean
}

export interface SeasonUpdate {
  name?: string
  start_date?: string
  end_date?: string
  is_active?: boolean
}

// ── Teams ─────────────────────────────────────────────────────────────────
export interface Team {
  id: string
  program_id: string
  name: string
  level: string | null
}

export interface TeamCreate {
  name: string
  level?: string
}

export interface TeamUpdate {
  name?: string
  level?: string
}

// ── Players ───────────────────────────────────────────────────────────────
export interface Player {
  id: string
  program_id: string
  first_name: string
  last_name: string
  height_inches: number | null
  birth_year: number | null
  notes: string | null
}

export interface PlayerCreate {
  first_name: string
  last_name: string
  height_inches?: number
  birth_year?: number
  notes?: string
}

export interface PlayerUpdate {
  first_name?: string
  last_name?: string
  height_inches?: number
  birth_year?: number
  notes?: string
}

// ── Roster ────────────────────────────────────────────────────────────────
export interface RosterEntry {
  id: string
  player_id: string
  team_id: string
  season_id: string
  jersey_number: number | null
  position: string | null
  class_year: string | null
}

// RosterEntry joined with player data (assembled client-side)
export interface RosterEntryWithPlayer extends RosterEntry {
  player: Player
}

export interface RosterEntryCreate {
  player_id: string
  team_id: string
  season_id: string
  jersey_number?: number
  position?: string
  class_year?: string
}

export interface RosterEntryUpdate {
  jersey_number?: number
  position?: string
  class_year?: string
}

// ── Games ─────────────────────────────────────────────────────────────────
export interface Game {
  id: string
  team_id: string
  season_id: string
  opponent_name: string
  game_date: string
  location: 'home' | 'away' | 'neutral' | null
  team_score: number | null
  opponent_score: number | null
  result: 'W' | 'L' | 'T' | null
  notes: string | null
}

export interface GameCreate {
  team_id: string
  season_id: string
  opponent_name: string
  game_date: string
  location?: 'home' | 'away' | 'neutral'
  team_score?: number
  opponent_score?: number
  notes?: string
}

export interface GameUpdate {
  opponent_name?: string
  game_date?: string
  location?: 'home' | 'away' | 'neutral'
  team_score?: number
  opponent_score?: number
  notes?: string
}

// ── Box Score ─────────────────────────────────────────────────────────────
export interface DerivedLineStat {
  reb: number | null
  fg_pct: number | null
  three_pct: number | null
  ft_pct: number | null
  efg_pct: number | null
  ts_pct: number | null
}

// API returns a flat array of lines
export interface BoxScoreLine {
  id: string
  game_id: string
  roster_entry_id: string
  minutes: number | null
  points: number
  fgm: number
  fga: number
  three_pm: number
  three_pa: number
  ftm: number
  fta: number
  oreb: number
  dreb: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fouls: number
  derived: DerivedLineStat
}

export interface BoxScoreLineInput {
  roster_entry_id: string
  minutes?: number | null
  points?: number
  fgm?: number
  fga?: number
  three_pm?: number
  three_pa?: number
  ftm?: number
  fta?: number
  oreb?: number
  dreb?: number
  assists?: number
  steals?: number
  blocks?: number
  turnovers?: number
  fouls?: number
}

// ── Stat Views ────────────────────────────────────────────────────────────
export interface StatTotals {
  points: number
  fgm: number
  fga: number
  three_pm: number
  three_pa: number
  ftm: number
  fta: number
  oreb: number
  dreb: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fouls: number
  minutes?: number | null
}

export interface StatAverages {
  points: number
  fgm: number
  fga: number
  three_pm: number
  three_pa: number
  ftm: number
  fta: number
  oreb: number
  dreb: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fouls: number
  minutes?: number | null
}

export interface StatDerived {
  reb: number | null
  fg_pct: number | null
  three_pct: number | null
  ft_pct: number | null
  efg_pct: number | null
  ts_pct: number | null
}

export interface StatView {
  totals: StatTotals
  averages: StatAverages
  derived: StatDerived
  games_played: number
}

// ── Leaderboard ───────────────────────────────────────────────────────────
// API returns a flat array
export interface LeaderboardEntry {
  roster_entry_id: string
  player_id: string
  player_name: string
  games_played: number
  total: number
  per_game: number
}

// ── Chat ──────────────────────────────────────────────────────────────────
export type ChartType = 'line' | 'bar' | 'pie' | 'table'

export interface ChartSpec {
  type: ChartType
  title: string
  data: Record<string, unknown>[]
  xKey: string
  yKeys: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  charts?: ChartSpec[]
}

export interface ChatRequest {
  message: string
  team_id: string
  season_id: string
  history: ChatMessage[]
}

export interface ChatResponse {
  text: string
  charts?: ChartSpec[]
}
