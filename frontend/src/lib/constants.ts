export const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C']
export const CLASS_YEARS = ['FR', 'SO', 'JR', 'SR']
export const LOCATIONS = ['home', 'away', 'neutral'] as const
export const SPLITS = [
  { value: 'overall', label: 'Overall' },
  { value: 'home', label: 'Home' },
  { value: 'away', label: 'Away' },
  { value: 'wins', label: 'Wins' },
  { value: 'losses', label: 'Losses' },
]

export const BOX_SCORE_COLUMNS = [
  { key: 'minutes', label: 'MIN', width: 56 },
  { key: 'points', label: 'PTS', width: 56 },
  { key: 'fgm', label: 'FGM', width: 56 },
  { key: 'fga', label: 'FGA', width: 56 },
  { key: 'three_pm', label: '3PM', width: 56 },
  { key: 'three_pa', label: '3PA', width: 56 },
  { key: 'ftm', label: 'FTM', width: 56 },
  { key: 'fta', label: 'FTA', width: 56 },
  { key: 'oreb', label: 'OREB', width: 60 },
  { key: 'dreb', label: 'DREB', width: 60 },
  { key: 'assists', label: 'AST', width: 56 },
  { key: 'steals', label: 'STL', width: 56 },
  { key: 'blocks', label: 'BLK', width: 56 },
  { key: 'turnovers', label: 'TOV', width: 56 },
  { key: 'fouls', label: 'PF', width: 56 },
] as const

export type BoxScoreKey = (typeof BOX_SCORE_COLUMNS)[number]['key']

export const LEADERBOARD_STATS = [
  { value: 'points', label: 'Points' },
  { value: 'reb', label: 'Rebounds' },
  { value: 'assists', label: 'Assists' },
  { value: 'steals', label: 'Steals' },
  { value: 'blocks', label: 'Blocks' },
  { value: 'three_pm', label: '3-Pointers' },
]
