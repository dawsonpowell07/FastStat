import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Player, RosterEntry, RosterEntryCreate, RosterEntryUpdate, RosterEntryWithPlayer } from '@/api/types'

export function useRoster(teamId?: string | null, seasonId?: string | null) {
  return useQuery({
    queryKey: queryKeys.roster.list(teamId ?? undefined, seasonId ?? undefined),
    queryFn: async () => {
      const [entries, players] = await Promise.all([
        apiFetch<RosterEntry[]>('/roster', { params: { team_id: teamId, season_id: seasonId } }),
        apiFetch<Player[]>('/players'),
      ])
      const playerMap = Object.fromEntries(players.map((p) => [p.id, p]))
      return entries.map((e): RosterEntryWithPlayer => ({
        ...e,
        player: playerMap[e.player_id] ?? {
          id: e.player_id,
          program_id: '',
          first_name: 'Unknown',
          last_name: '',
          height_inches: null,
          birth_year: null,
          notes: null,
        },
      }))
    },
    enabled: !!teamId && !!seasonId,
  })
}

export function useCreateRosterEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: RosterEntryCreate) =>
      apiFetch<RosterEntry>('/roster', { method: 'POST', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roster'] }),
  })
}

export function useUpdateRosterEntry(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: RosterEntryUpdate) =>
      apiFetch<RosterEntry>(`/roster/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roster'] }),
  })
}

export function useDeleteRosterEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/roster/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roster'] }),
  })
}
