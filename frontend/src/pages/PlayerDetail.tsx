import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { StatSplitTabs } from '@/components/stats/StatSplitTabs'
import { StatTable } from '@/components/stats/StatTable'
import { usePlayerStats } from '@/hooks/usePlayerStats'
import { usePlayer } from '@/hooks/usePlayers'
import { useAppContext } from '@/context/AppContext'
import { useRoster } from '@/hooks/useRoster'
import { heightDisplay, playerName } from '@/lib/format'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const TREND_STATS = [
  { value: 'points', label: 'Points' },
  { value: 'assists', label: 'Assists' },
  { value: 'reb', label: 'Rebounds' },
  { value: 'steals', label: 'Steals' },
]

export default function PlayerDetail() {
  const { playerId } = useParams<{ playerId: string }>()
  const { teamId, seasonId } = useAppContext()
  const [split, setSplit] = useState('overall')
  const [trendStat, setTrendStat] = useState('points')

  const { data: player } = usePlayer(playerId)
  const { data: stats, isLoading } = usePlayerStats(playerId, seasonId, teamId, split)
  const { data: roster } = useRoster(teamId, seasonId)

  const rosterEntry = roster?.find((e) => e.player_id === playerId)

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground text-2xl font-bold tabular-nums">
          {rosterEntry?.jersey_number ?? '#'}
        </div>
        <div>
          {player ? (
            <>
              <h1 className="text-3xl font-bold tracking-tight">{playerName(player)}</h1>
              <div className="flex items-center gap-2 mt-1.5">
                {rosterEntry?.position && (
                  <Badge variant="secondary">{rosterEntry.position}</Badge>
                )}
                {rosterEntry?.class_year && (
                  <span className="text-sm text-muted-foreground">{rosterEntry.class_year}</span>
                )}
                {player.height_inches && (
                  <span className="text-sm text-muted-foreground">{heightDisplay(player.height_inches)}</span>
                )}
              </div>
            </>
          ) : (
            <Skeleton className="h-9 w-48" />
          )}
        </div>
      </div>

      {/* Split tabs */}
      <StatSplitTabs value={split} onChange={setSplit} />

      {/* Key stats cards */}
      {isLoading ? (
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'PPG', value: stats.averages.points.toFixed(1) },
            { label: 'RPG', value: stats.derived.reb !== null ? (stats.derived.reb / stats.games_played).toFixed(1) : '—' },
            { label: 'APG', value: stats.averages.assists.toFixed(1) },
            { label: 'FG%', value: stats.derived.fg_pct !== null ? (stats.derived.fg_pct * 100).toFixed(1) + '%' : '—' },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="pt-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{s.label}</p>
                <p className="text-3xl font-bold tabular-nums mt-1">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Full stat table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Season Stats</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : stats ? (
              <StatTable data={stats} />
            ) : (
              <p className="p-4 text-sm text-muted-foreground">No stats yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Trend chart placeholder */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Season Trend</CardTitle>
            <Select value={trendStat} onValueChange={setTrendStat}>
              <SelectTrigger className="h-8 w-32 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TREND_STATS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              Per-game trend derived from box score data.
            </p>
            <div className="h-48 flex items-center justify-center text-sm text-muted-foreground border border-border/60 rounded-md bg-muted/20">
              <span>Per-game trend available after box scores are entered</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
