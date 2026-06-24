import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { LeaderboardEntry } from '@/api/types'

export function useLeaderboard(seasonId?: string | null, stat = 'points', mode = 'per_game') {
  return useQuery({
    queryKey: queryKeys.leaderboard.detail(seasonId ?? '', stat, mode),
    queryFn: () =>
      apiFetch<LeaderboardEntry[]>(`/seasons/${seasonId}/leaderboard`, { params: { stat, mode } }),
    enabled: !!seasonId,
  })
}
