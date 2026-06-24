import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { StatView } from '@/api/types'

export function usePlayerStats(
  playerId?: string,
  seasonId?: string | null,
  teamId?: string | null,
  split?: string,
) {
  return useQuery({
    queryKey: queryKeys.players.stats(playerId ?? '', seasonId ?? undefined, teamId ?? undefined, split),
    queryFn: () =>
      apiFetch<StatView>(`/players/${playerId}/stats`, {
        params: {
          season_id: seasonId,
          team_id: teamId,
          split: split === 'overall' ? undefined : split,
        },
      }),
    enabled: !!playerId && !!seasonId,
  })
}
