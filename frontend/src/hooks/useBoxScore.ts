import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { BoxScoreLine, BoxScoreLineInput } from '@/api/types'

export function useBoxScore(gameId: string) {
  return useQuery({
    queryKey: queryKeys.boxScore.detail(gameId),
    queryFn: () => apiFetch<BoxScoreLine[]>(`/games/${gameId}/boxscore`),
    enabled: !!gameId,
  })
}

export function useSaveBoxScore(gameId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (lines: BoxScoreLineInput[]) =>
      apiFetch<BoxScoreLine[]>(`/games/${gameId}/boxscore`, {
        method: 'PUT',
        body: { lines },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.boxScore.detail(gameId) })
      qc.invalidateQueries({ queryKey: ['teamStats'] })
      qc.invalidateQueries({ queryKey: ['leaderboard'] })
      qc.invalidateQueries({ queryKey: ['games'] })
    },
  })
}
