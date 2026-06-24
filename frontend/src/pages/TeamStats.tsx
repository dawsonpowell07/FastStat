import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { StatSplitTabs } from '@/components/stats/StatSplitTabs'
import { StatTable } from '@/components/stats/StatTable'
import { useTeamStats } from '@/hooks/useTeamStats'
import { useRoster } from '@/hooks/useRoster'
import { usePlayerStats } from '@/hooks/usePlayerStats'
import { useAppContext } from '@/context/AppContext'
import { avg, pct, playerName } from '@/lib/format'

function PlayerStatRow({ entryId, playerId, teamId, seasonId, split, name, number }: {
  entryId: string
  playerId: string
  teamId: string | null
  seasonId: string | null
  split: string
  name: string
  number: number | null
}) {
  const navigate = useNavigate()
  const { data: stats } = usePlayerStats(playerId, seasonId, teamId, split)
  void entryId
  return (
    <TableRow
      key={playerId}
      className="cursor-pointer hover:bg-accent/50"
      onClick={() => navigate(`/players/${playerId}`)}
    >
      <TableCell className="tabular-nums text-muted-foreground w-10">{number ?? '—'}</TableCell>
      <TableCell className="font-medium">{name}</TableCell>
      <TableCell className="text-right tabular-nums">{stats ? avg(stats.averages.points) : '—'}</TableCell>
      <TableCell className="text-right tabular-nums">{stats?.derived.reb !== null && stats ? avg(stats.derived.reb! / stats.games_played) : '—'}</TableCell>
      <TableCell className="text-right tabular-nums">{stats ? avg(stats.averages.assists) : '—'}</TableCell>
      <TableCell className="text-right tabular-nums">{stats ? pct(stats.derived.fg_pct) : '—'}</TableCell>
      <TableCell className="text-right tabular-nums">{stats ? pct(stats.derived.three_pct) : '—'}</TableCell>
      <TableCell className="text-right tabular-nums">{stats?.games_played ?? '—'}</TableCell>
    </TableRow>
  )
}

export default function TeamStats() {
  const { teamId, seasonId } = useAppContext()
  const [split, setSplit] = useState('overall')
  const { data: stats, isLoading } = useTeamStats(teamId, seasonId, split)
  const { data: roster } = useRoster(teamId, seasonId)

  if (!teamId || !seasonId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Select a team and season</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team Stats</h1>
          {stats && (
            <p className="text-sm text-muted-foreground mt-1">
              {stats.games_played} games played
            </p>
          )}
        </div>
        <StatSplitTabs value={split} onChange={setSplit} />
      </div>

      {/* Key stat cards */}
      {isLoading ? (
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-4"><Skeleton className="h-12 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'PPG', value: avg(stats.averages.points) },
            { label: 'RPG', value: stats.derived.reb !== null ? avg(stats.derived.reb / stats.games_played) : '—' },
            { label: 'APG', value: avg(stats.averages.assists) },
            { label: 'FG%', value: pct(stats.derived.fg_pct) },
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
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Team Totals & Averages</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-2">
                {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : stats ? (
              <StatTable data={stats} />
            ) : (
              <p className="p-4 text-sm text-muted-foreground">No stats yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Roster Stats</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead className="text-right">PPG</TableHead>
                  <TableHead className="text-right">RPG</TableHead>
                  <TableHead className="text-right">APG</TableHead>
                  <TableHead className="text-right">FG%</TableHead>
                  <TableHead className="text-right">3P%</TableHead>
                  <TableHead className="text-right">GP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!roster?.length && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No players on roster
                    </TableCell>
                  </TableRow>
                )}
                {roster?.map((entry) => (
                  <PlayerStatRow
                    key={entry.id}
                    entryId={entry.id}
                    playerId={entry.player_id}
                    teamId={teamId}
                    seasonId={seasonId}
                    split={split}
                    name={playerName(entry.player)}
                    number={entry.jersey_number}
                  />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
