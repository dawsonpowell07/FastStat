import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { avg, pct } from '@/lib/format'
import type { StatView } from '@/api/types'

interface Props {
  data: StatView
}

const STAT_ROWS = [
  { label: 'Games Played', key: 'games_played' as const },
]

export function StatTable({ data }: Props) {
  const rows = [
    { label: 'PTS', total: data.totals.points, avg: data.averages.points },
    { label: 'FGM', total: data.totals.fgm, avg: data.averages.fgm },
    { label: 'FGA', total: data.totals.fga, avg: data.averages.fga },
    { label: 'FG%', total: null, avg: null, derived: data.derived.fg_pct, isPct: true },
    { label: '3PM', total: data.totals.three_pm, avg: data.averages.three_pm },
    { label: '3PA', total: data.totals.three_pa, avg: data.averages.three_pa },
    { label: '3P%', total: null, avg: null, derived: data.derived.three_pct, isPct: true },
    { label: 'FTM', total: data.totals.ftm, avg: data.averages.ftm },
    { label: 'FTA', total: data.totals.fta, avg: data.averages.fta },
    { label: 'FT%', total: null, avg: null, derived: data.derived.ft_pct, isPct: true },
    { label: 'REB', total: null, avg: null, derived: data.derived.reb },
    { label: 'OREB', total: data.totals.oreb, avg: data.averages.oreb },
    { label: 'DREB', total: data.totals.dreb, avg: data.averages.dreb },
    { label: 'AST', total: data.totals.assists, avg: data.averages.assists },
    { label: 'STL', total: data.totals.steals, avg: data.averages.steals },
    { label: 'BLK', total: data.totals.blocks, avg: data.averages.blocks },
    { label: 'TOV', total: data.totals.turnovers, avg: data.averages.turnovers },
    { label: 'PF', total: data.totals.fouls, avg: data.averages.fouls },
    { label: 'eFG%', total: null, avg: null, derived: data.derived.efg_pct, isPct: true },
    { label: 'TS%', total: null, avg: null, derived: data.derived.ts_pct, isPct: true },
  ]

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Stat</TableHead>
          <TableHead className="text-right tabular-nums">Total</TableHead>
          <TableHead className="text-right tabular-nums">Per Game</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium text-muted-foreground">Games Played</TableCell>
          <TableCell className="text-right tabular-nums font-medium">{data.games_played}</TableCell>
          <TableCell />
        </TableRow>
        {rows.map((row) => (
          <TableRow key={row.label}>
            <TableCell className="font-medium text-muted-foreground">{row.label}</TableCell>
            <TableCell className="text-right tabular-nums font-medium">
              {row.derived !== undefined
                ? row.isPct
                  ? pct(row.derived)
                  : avg(row.derived)
                : row.total !== null
                  ? avg(row.total, 0)
                  : '—'}
            </TableCell>
            <TableCell className="text-right tabular-nums font-medium">
              {row.derived !== undefined
                ? '—'
                : row.avg !== null
                  ? avg(row.avg)
                  : '—'}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

void STAT_ROWS
