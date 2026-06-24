import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Team, TeamCreate, TeamUpdate } from '@/api/types'

export function useTeams() {
  return useQuery({
    queryKey: queryKeys.teams.list(),
    queryFn: () => apiFetch<Team[]>('/teams'),
  })
}

export function useCreateTeam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TeamCreate) => apiFetch<Team>('/teams', { method: 'POST', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams.all }),
  })
}

export function useUpdateTeam(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: TeamUpdate) =>
      apiFetch<Team>(`/teams/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teams.all }),
  })
}
