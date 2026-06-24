import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Game, GameCreate, GameUpdate } from '@/api/types'

export function useGames(teamId?: string | null, seasonId?: string | null) {
  return useQuery({
    queryKey: queryKeys.games.list(teamId ?? undefined, seasonId ?? undefined),
    queryFn: () =>
      apiFetch<Game[]>('/games', { params: { team_id: teamId, season_id: seasonId } }),
    enabled: !!teamId && !!seasonId,
  })
}

export function useCreateGame() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GameCreate) => apiFetch<Game>('/games', { method: 'POST', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['games'] }),
  })
}

export function useUpdateGame(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: GameUpdate) =>
      apiFetch<Game>(`/games/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['games'] })
    },
  })
}

export function useDeleteGame() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/games/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['games'] }),
  })
}
