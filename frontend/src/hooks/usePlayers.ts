import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Player, PlayerCreate, PlayerUpdate } from '@/api/types'

export function usePlayers(q?: string) {
  return useQuery({
    queryKey: queryKeys.players.list(q),
    queryFn: () => apiFetch<Player[]>('/players', { params: { q } }),
  })
}

export function usePlayer(id?: string) {
  return useQuery({
    queryKey: queryKeys.players.detail(id ?? ''),
    queryFn: () => apiFetch<Player>(`/players/${id}`),
    enabled: !!id,
  })
}

export function useCreatePlayer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PlayerCreate) =>
      apiFetch<Player>('/players', { method: 'POST', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.players.all }),
  })
}

export function useUpdatePlayer(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: PlayerUpdate) =>
      apiFetch<Player>(`/players/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.players.all }),
  })
}
