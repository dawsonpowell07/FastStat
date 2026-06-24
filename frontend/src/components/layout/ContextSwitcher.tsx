import { useEffect } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTeams } from '@/hooks/useTeams'
import { useSeasons } from '@/hooks/useSeasons'
import { useAppContext } from '@/context/AppContext'

export function ContextSwitcher() {
  const { teamId, seasonId, setTeam, setSeason } = useAppContext()
  const { data: teams } = useTeams()
  const { data: seasons } = useSeasons()

  useEffect(() => {
    if (teams?.length && !teamId) {
      setTeam(teams[0].id)
    }
  }, [teams, teamId, setTeam])

  useEffect(() => {
    if (seasons?.length && !seasonId) {
      const active = seasons.find((s) => s.is_active) ?? seasons[0]
      setSeason(active.id)
    }
  }, [seasons, seasonId, setSeason])

  return (
    <div className="flex flex-col gap-1.5">
      <Select value={teamId ?? ''} onValueChange={setTeam}>
        <SelectTrigger className="h-8 w-full text-xs">
          <SelectValue placeholder="Select team…" />
        </SelectTrigger>
        <SelectContent>
          {teams?.map((t) => (
            <SelectItem key={t.id} value={t.id} className="text-xs">
              {t.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={seasonId ?? ''} onValueChange={setSeason}>
        <SelectTrigger className="h-8 w-full text-xs">
          <SelectValue placeholder="Select season…" />
        </SelectTrigger>
        <SelectContent>
          {seasons?.map((s) => (
            <SelectItem key={s.id} value={s.id} className="text-xs">
              {s.name}
              {s.is_active ? ' ✓' : ''}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
