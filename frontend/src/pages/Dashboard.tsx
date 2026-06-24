import { Link } from 'react-router-dom'
import { Plus, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAppContext } from '@/context/AppContext'
import { useGames } from '@/hooks/useGames'
import { useTeamStats } from '@/hooks/useTeamStats'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { useTeams } from '@/hooks/useTeams'
import { useSeasons } from '@/hooks/useSeasons'
import { avg, pct, formatDate } from '@/lib/format'

const RESULT_STYLES = {
  W: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  L: 'bg-red-500/15 text-red-400 border-red-500/20',
  T: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
}

export default function Dashboard() {
  const { teamId, seasonId } = useAppContext()
  const { data: teams } = useTeams()
  const { data: seasons } = useSeasons()
  const { data: games, isLoading: gamesLoading } = useGames(teamId, seasonId)
  const { data: stats, isLoading: statsLoading } = useTeamStats(teamId, seasonId)
  const { data: leaderboard } = useLeaderboard(seasonId, 'points', 'per_game')

  const team = teams?.find((t) => t.id === teamId)
  const season = seasons?.find((s) => s.id === seasonId)

  const wins = games?.filter((g) => g.result === 'W').length ?? 0
  const losses = games?.filter((g) => g.result === 'L').length ?? 0
  const recentGames = games?.slice().reverse().slice(0, 5) ?? []

  if (!teamId || !seasonId) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <div className="text-4xl">🏀</div>
        <div>
          <h2 className="text-xl font-bold">Welcome to CourtVision</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Select a team and season, or set one up in Settings.
          </p>
        </div>
        <Button asChild>
          <Link to="/settings">Go to Settings <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {team?.name ?? '—'}
          {season && <span className="text-muted-foreground font-normal ml-2 text-xl">· {season.name}</span>}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Season overview</p>
      </div>

      {/* Key stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Record', value: gamesLoading ? null : `${wins}–${losses}` },
          { label: 'PPG', value: statsLoading ? null : (stats ? avg(stats.averages.points) : '—') },
          { label: 'FG%', value: statsLoading ? null : (stats ? pct(stats.derived.fg_pct) : '—') },
          { label: '3P%', value: statsLoading ? null : (stats ? pct(stats.derived.three_pct) : '—') },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="pt-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{s.label}</p>
              {s.value === null ? (
                <Skeleton className="h-9 w-20 mt-1" />
              ) : (
                <p className="text-3xl font-bold tabular-nums mt-1 text-foreground">{s.value}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent games */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Games</CardTitle>
            <Link to="/games" className="text-xs text-primary hover:underline flex items-center gap-1">
              All games <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {gamesLoading && Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
            {!gamesLoading && recentGames.length === 0 && (
              <div className="py-6 text-center">
                <p className="text-sm text-muted-foreground">No games yet.</p>
                <Button asChild size="sm" className="mt-3">
                  <Link to="/games"><Plus className="h-4 w-4 mr-1" /> Add first game</Link>
                </Button>
              </div>
            )}
            {recentGames.map((game) => (
              <Link
                key={game.id}
                to={`/games/${game.id}/box-score`}
                className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2.5 hover:bg-accent/50 transition-colors"
              >
                <div>
                  <p className="font-medium text-sm">{game.opponent_name}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(game.game_date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {game.team_score !== null && game.opponent_score !== null && (
                    <span className="text-sm tabular-nums font-medium">
                      {game.team_score}–{game.opponent_score}
                    </span>
                  )}
                  {game.result && (
                    <Badge className={`text-xs font-semibold border ${RESULT_STYLES[game.result]}`}>
                      {game.result}
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Top performers */}
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Top Performers (PPG)</CardTitle>
            <Link to="/leaderboard" className="text-xs text-primary hover:underline flex items-center gap-1">
              Full leaderboard <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {leaderboard && leaderboard.length > 0 ? leaderboard.slice(0, 5).map((entry, i) => (
              <div
                key={entry.roster_entry_id}
                className="flex items-center gap-3 rounded-lg border border-border/60 px-3 py-2.5"
              >
                <span className="text-sm font-bold w-5 text-center text-muted-foreground tabular-nums">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{entry.player_name}</p>
                </div>
                <span className="text-lg font-bold tabular-nums text-primary">
                  {entry.per_game.toFixed(1)}
                </span>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No stats yet — enter some box scores first.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
