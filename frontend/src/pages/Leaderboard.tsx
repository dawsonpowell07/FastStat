import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useLeaderboard } from '@/hooks/useLeaderboard'
import { useAppContext } from '@/context/AppContext'
import { LEADERBOARD_STATS } from '@/lib/constants'

export default function Leaderboard() {
  const { seasonId } = useAppContext()
  const [stat, setStat] = useState('points')
  const [mode, setMode] = useState<'per_game' | 'total'>('per_game')

  const { data: entries, isLoading } = useLeaderboard(seasonId, stat, mode)

  if (!seasonId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Select a season to view leaderboard</p>
      </div>
    )
  }

  const top10 = entries?.slice(0, 10) ?? []
  const statLabel = LEADERBOARD_STATS.find((s) => s.value === stat)?.label ?? stat
  const valueKey = mode === 'per_game' ? 'per_game' : 'total'

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Season rankings</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={stat} onValueChange={setStat}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEADERBOARD_STATS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={mode} onValueChange={(v) => setMode(v as 'per_game' | 'total')}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="per_game">Per Game</SelectItem>
              <SelectItem value="total">Total</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bar chart */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Top 10 — {statLabel} ({mode === 'per_game' ? 'Per Game' : 'Total'})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : top10.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={top10} layout="vertical" margin={{ left: 100, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="player_name"
                  tick={{ fontSize: 12 }}
                  width={100}
                />
                <Tooltip formatter={(val) => [typeof val === 'number' ? val.toFixed(1) : val, statLabel]} />
                <Bar dataKey={valueKey} radius={[0, 3, 3, 0]}>
                  {top10.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#f97316' : i <= 2 ? '#fb923c' : '#d1d5db'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-10">Rank</TableHead>
                <TableHead>Player</TableHead>
                <TableHead className="text-right">Per Game</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">GP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))}
              {!isLoading && (!entries || entries.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No stats yet
                  </TableCell>
                </TableRow>
              )}
              {entries?.map((entry, i) => (
                <TableRow key={entry.roster_entry_id}>
                  <TableCell className="tabular-nums font-medium text-muted-foreground">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                  </TableCell>
                  <TableCell className="font-medium">{entry.player_name}</TableCell>
                  <TableCell className="text-right tabular-nums font-semibold text-primary">
                    {entry.per_game.toFixed(1)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {entry.total}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {entry.games_played}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
