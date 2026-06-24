import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Season, SeasonCreate, SeasonUpdate } from '@/api/types'

export function useSeasons() {
  return useQuery({
    queryKey: queryKeys.seasons.list(),
    queryFn: () => apiFetch<Season[]>('/seasons'),
  })
}

export function useCreateSeason() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SeasonCreate) =>
      apiFetch<Season>('/seasons', { method: 'POST', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.seasons.all }),
  })
}

export function useUpdateSeason(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SeasonUpdate) =>
      apiFetch<Season>(`/seasons/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.seasons.all }),
  })
}
