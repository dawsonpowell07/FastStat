import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/api/api'
import { queryKeys } from '@/api/queryKeys'
import type { Program, ProgramUpdate, Team } from '@/api/types'

export function useProgram() {
  return useQuery({
    queryKey: queryKeys.programs.all,
    queryFn: async () => {
      // No list endpoint — derive program_id from teams, then fetch by ID
      const teams = await apiFetch<Team[]>('/teams')
      const programId = teams[0]?.program_id
      if (!programId) return null
      return apiFetch<Program>(`/programs/${programId}`)
    },
  })
}

export function useUpdateProgram(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ProgramUpdate) =>
      apiFetch<Program>(`/programs/${id}`, { method: 'PATCH', body: data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.programs.all }),
  })
}
