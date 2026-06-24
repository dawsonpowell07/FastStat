import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { StatView } from '@/api/types'

export function useTeamStats(teamId?: string | null, seasonId?: string | null, split?: string) {
  return useQuery({
    queryKey: queryKeys.teamStats.detail(teamId ?? '', seasonId ?? '', split),
    queryFn: () =>
      apiFetch<StatView>(`/teams/${teamId}/stats`, {
        params: { season_id: seasonId, split: split === 'overall' ? undefined : split },
      }),
    enabled: !!teamId && !!seasonId,
  })
}
