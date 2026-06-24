export const queryKeys = {
  programs: {
    all: ['programs'] as const,
    detail: (id: string) => ['programs', id] as const,
  },
  seasons: {
    all: ['seasons'] as const,
    list: (filters?: { is_active?: boolean }) => ['seasons', 'list', filters] as const,
    detail: (id: string) => ['seasons', id] as const,
  },
  teams: {
    all: ['teams'] as const,
    list: () => ['teams', 'list'] as const,
    detail: (id: string) => ['teams', id] as const,
  },
  players: {
    all: ['players'] as const,
    list: (q?: string) => ['players', 'list', q] as const,
    detail: (id: string) => ['players', id] as const,
    stats: (id: string, seasonId?: string, teamId?: string, split?: string) =>
      ['players', id, 'stats', seasonId, teamId, split] as const,
  },
  roster: {
    list: (teamId?: string, seasonId?: string) => ['roster', teamId, seasonId] as const,
    detail: (id: string) => ['roster', id] as const,
  },
  games: {
    list: (teamId?: string, seasonId?: string) => ['games', teamId, seasonId] as const,
    detail: (id: string) => ['games', id] as const,
  },
  boxScore: {
    detail: (gameId: string) => ['boxScore', gameId] as const,
  },
  teamStats: {
    detail: (teamId: string, seasonId: string, split?: string) =>
      ['teamStats', teamId, seasonId, split] as const,
  },
  leaderboard: {
    detail: (seasonId: string, stat: string, mode: string) =>
      ['leaderboard', seasonId, stat, mode] as const,
  },
}
