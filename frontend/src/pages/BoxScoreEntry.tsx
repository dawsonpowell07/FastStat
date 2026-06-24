import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Save, ArrowLeft, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useBoxScore, useSaveBoxScore } from '@/hooks/useBoxScore'
import { useRoster } from '@/hooks/useRoster'
import { useAppContext } from '@/context/AppContext'
import { BOX_SCORE_COLUMNS, type BoxScoreKey } from '@/lib/constants'
import { pct, avg } from '@/lib/format'
import { playerName } from '@/lib/format'
import type { BoxScoreLineInput } from '@/api/types'

type Row = BoxScoreLineInput & { _errors: Set<string> }

function blankRow(rosterEntryId: string): Row {
  return {
    roster_entry_id: rosterEntryId,
    minutes: null,
    points: 0,
    fgm: 0,
    fga: 0,
    three_pm: 0,
    three_pa: 0,
    ftm: 0,
    fta: 0,
    oreb: 0,
    dreb: 0,
    assists: 0,
    steals: 0,
    blocks: 0,
    turnovers: 0,
    fouls: 0,
    _errors: new Set(),
  }
}

function validateRow(row: Row): Set<string> {
  const errors = new Set<string>()
  const r = row
  if ((r.fgm ?? 0) > (r.fga ?? 0)) errors.add('fgm')
  if ((r.three_pm ?? 0) > (r.three_pa ?? 0)) errors.add('three_pm')
  if ((r.ftm ?? 0) > (r.fta ?? 0)) errors.add('ftm')
  if ((r.three_pm ?? 0) > (r.fgm ?? 0)) errors.add('three_pm')
  for (const col of BOX_SCORE_COLUMNS) {
    const val = r[col.key as keyof BoxScoreLineInput]
    if (typeof val === 'number' && val < 0) errors.add(col.key)
  }
  return errors
}

function computeDerived(row: Row) {
  const { fgm = 0, fga = 0, three_pm = 0, three_pa = 0, ftm = 0, fta = 0, oreb = 0, dreb = 0, points = 0 } = row
  return {
    reb: oreb + dreb,
    fg_pct: fga > 0 ? fgm / fga : null,
    three_pct: three_pa > 0 ? three_pm / three_pa : null,
    ft_pct: fta > 0 ? ftm / fta : null,
    efg_pct: fga > 0 ? (fgm + 0.5 * three_pm) / fga : null,
    ts_pct: fga + 0.44 * fta > 0 ? points / (2 * (fga + 0.44 * fta)) : null,
  }
}

export default function BoxScoreEntry() {
  const { gameId } = useParams<{ gameId: string }>()
  const navigate = useNavigate()
  const { teamId, seasonId } = useAppContext()

  const { data: boxScore, isLoading: bsLoading } = useBoxScore(gameId ?? '')
  const { data: roster, isLoading: rosterLoading } = useRoster(teamId, seasonId)
  const save = useSaveBoxScore(gameId ?? '')

  const [rows, setRows] = useState<Row[]>([])
  const [dirty, setDirty] = useState(false)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  useEffect(() => {
    if (!roster) return
    if (boxScore && boxScore.length > 0) {
      setRows(
        boxScore.map((line) => ({
          ...line,
          _errors: new Set<string>(),
        })),
      )
    } else {
      setRows(roster.map((entry) => blankRow(entry.id)))
    }
    setDirty(false)
  }, [boxScore, roster])

const updateCell = useCallback((rowIdx: number, key: BoxScoreKey, raw: string) => {
    setRows((prev) => {
      const next = [...prev]
      const row = { ...next[rowIdx] }
      const val = raw === '' ? (key === 'minutes' ? null : 0) : parseFloat(raw)
      ;(row as Record<string, unknown>)[key] = isNaN(val as number) ? 0 : val
      row._errors = validateRow(row)
      next[rowIdx] = row
      return next
    })
    setDirty(true)
  }, [])

  function focusCell(rowIdx: number, colIdx: number) {
    const cell = gridRef.current?.querySelector<HTMLInputElement>(
      `[data-row="${rowIdx}"][data-col="${colIdx}"]`,
    )
    cell?.focus()
    cell?.select()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, rowIdx: number, colIdx: number) {
    const numCols = BOX_SCORE_COLUMNS.length
    const numRows = rows.length
    if (e.key === 'Tab') {
      e.preventDefault()
      if (e.shiftKey) {
        if (colIdx > 0) focusCell(rowIdx, colIdx - 1)
        else if (rowIdx > 0) focusCell(rowIdx - 1, numCols - 1)
      } else {
        if (colIdx < numCols - 1) focusCell(rowIdx, colIdx + 1)
        else if (rowIdx < numRows - 1) focusCell(rowIdx + 1, 0)
      }
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (rowIdx < numRows - 1) focusCell(rowIdx + 1, colIdx)
    } else if (e.key === 'ArrowRight' && (e.target as HTMLInputElement).selectionStart === (e.target as HTMLInputElement).value.length) {
      e.preventDefault()
      focusCell(rowIdx, colIdx + 1)
    } else if (e.key === 'ArrowLeft' && (e.target as HTMLInputElement).selectionStart === 0) {
      e.preventDefault()
      focusCell(rowIdx, colIdx - 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusCell(rowIdx + 1, colIdx)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusCell(rowIdx - 1, colIdx)
    }
  }

  async function handleSave() {
    const hasErrors = rows.some((r) => r._errors.size > 0)
    if (hasErrors) {
      toast.error('Fix validation errors before saving')
      return
    }
    try {
      await save.mutateAsync(
        rows.map(({ _errors: _, ...line }) => line),
      )
      toast.success('Box score saved')
      setDirty(false)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save')
    }
  }

  const isLoading = bsLoading || rosterLoading

  const rosterMap = Object.fromEntries(roster?.map((e) => [e.id, e]) ?? [])

  const totalErrors = rows.reduce((acc, r) => acc + r._errors.size, 0)

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 bg-card px-6 py-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (dirty && !confirm('You have unsaved changes. Leave anyway?')) return
              navigate('/games')
            }}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Games
          </Button>
          <div>
            <h1 className="text-lg font-bold leading-none">Box Score Entry</h1>
            {dirty && (
              <span className="text-xs text-primary font-medium">Unsaved changes</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {totalErrors > 0 && (
            <div className="flex items-center gap-1.5 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {totalErrors} error{totalErrors !== 1 ? 's' : ''}
            </div>
          )}
          <Button onClick={handleSave} disabled={save.isPending}>
            <Save className="h-4 w-4 mr-2" />
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto" ref={gridRef}>
        {isLoading ? (
          <div className="p-6 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <table className="w-full border-collapse text-sm" style={{ minWidth: 900 }}>
            <thead className="sticky top-0 z-10 bg-card text-foreground border-b border-border">
              <tr>
                <th className="sticky left-0 z-20 bg-card px-4 py-3 text-left font-medium text-muted-foreground w-40">
                  Player
                </th>
                {BOX_SCORE_COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    style={{ width: col.width }}
                    className="px-2 py-3 text-center font-medium text-gray-300 tabular-nums"
                  >
                    {col.label}
                  </th>
                ))}
                {/* Derived preview columns */}
                <th className="px-2 py-3 text-center font-medium text-primary/80 text-xs">REB</th>
                <th className="px-2 py-3 text-center font-medium text-primary/80 text-xs">FG%</th>
                <th className="px-2 py-3 text-center font-medium text-primary/80 text-xs">3P%</th>
                <th className="px-2 py-3 text-center font-medium text-primary/80 text-xs">FT%</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => {
                const entry = rosterMap[row.roster_entry_id]
                const derived = computeDerived(row)
                return (
                  <tr
                    key={row.roster_entry_id}
                    className={`border-b border-border/30 ${rowIdx % 2 === 0 ? 'bg-background' : 'bg-card/50'}`}
                  >
                    <td className="sticky left-0 z-10 bg-inherit px-4 py-1.5 font-medium">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-5 tabular-nums">
                          {entry?.jersey_number ?? ''}
                        </span>
                        <span className="text-sm leading-none">
                          {entry ? playerName(entry.player) : row.roster_entry_id.slice(0, 8)}
                        </span>
                      </div>
                    </td>
                    {BOX_SCORE_COLUMNS.map((col, colIdx) => {
                      const isError = row._errors.has(col.key)
                      const val = row[col.key as keyof BoxScoreLineInput]
                      return (
                        <td key={col.key} className="px-1 py-1">
                          <input
                            data-row={rowIdx}
                            data-col={colIdx}
                            type="number"
                            min={0}
                            step={col.key === 'minutes' ? 0.1 : 1}
                            value={val === null ? '' : val}
                            onChange={(e) => updateCell(rowIdx, col.key as BoxScoreKey, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                            onFocus={(e) => e.target.select()}
                            className={`w-full rounded px-1.5 py-1.5 text-center tabular-nums text-sm outline-none transition-colors
                              ${isError
                                ? 'bg-red-500/15 ring-1 ring-red-500/60 text-red-400'
                                : 'bg-transparent focus:bg-primary/10 focus:ring-1 focus:ring-primary/60'
                              }`}
                          />
                        </td>
                      )
                    })}
                    {/* Derived preview - read-only */}
                    <td className="px-2 py-1 text-center text-xs tabular-nums text-primary font-medium">
                      {derived.reb}
                    </td>
                    <td className="px-2 py-1 text-center text-xs tabular-nums text-primary">
                      {pct(derived.fg_pct, 0)}
                    </td>
                    <td className="px-2 py-1 text-center text-xs tabular-nums text-primary">
                      {pct(derived.three_pct, 0)}
                    </td>
                    <td className="px-2 py-1 text-center text-xs tabular-nums text-primary">
                      {pct(derived.ft_pct, 0)}
                    </td>
                  </tr>
                )
              })}

              {/* Team totals footer */}
              {rows.length > 0 && (() => {
                const totals = rows.reduce(
                  (acc, r) => ({
                    points: acc.points + (r.points ?? 0),
                    fgm: acc.fgm + (r.fgm ?? 0),
                    fga: acc.fga + (r.fga ?? 0),
                    three_pm: acc.three_pm + (r.three_pm ?? 0),
                    three_pa: acc.three_pa + (r.three_pa ?? 0),
                    ftm: acc.ftm + (r.ftm ?? 0),
                    fta: acc.fta + (r.fta ?? 0),
                    oreb: acc.oreb + (r.oreb ?? 0),
                    dreb: acc.dreb + (r.dreb ?? 0),
                    assists: acc.assists + (r.assists ?? 0),
                    steals: acc.steals + (r.steals ?? 0),
                    blocks: acc.blocks + (r.blocks ?? 0),
                    turnovers: acc.turnovers + (r.turnovers ?? 0),
                    fouls: acc.fouls + (r.fouls ?? 0),
                  }),
                  { points: 0, fgm: 0, fga: 0, three_pm: 0, three_pa: 0, ftm: 0, fta: 0, oreb: 0, dreb: 0, assists: 0, steals: 0, blocks: 0, turnovers: 0, fouls: 0 },
                )
                const d = computeDerived({ ...totals, minutes: null, roster_entry_id: '', _errors: new Set() })
                const vals: Record<string, number | string> = {
                  minutes: '—',
                  points: totals.points,
                  fgm: totals.fgm,
                  fga: totals.fga,
                  three_pm: totals.three_pm,
                  three_pa: totals.three_pa,
                  ftm: totals.ftm,
                  fta: totals.fta,
                  oreb: totals.oreb,
                  dreb: totals.dreb,
                  assists: totals.assists,
                  steals: totals.steals,
                  blocks: totals.blocks,
                  turnovers: totals.turnovers,
                  fouls: totals.fouls,
                }
                return (
                  <tr className="border-t-2 border-primary/30 bg-secondary text-secondary-foreground font-semibold">
                    <td className="sticky left-0 z-10 bg-secondary px-4 py-2 text-sm">
                      TEAM TOTALS
                    </td>
                    {BOX_SCORE_COLUMNS.map((col) => (
                      <td key={col.key} className="px-2 py-2 text-center tabular-nums text-sm">
                        {vals[col.key]}
                      </td>
                    ))}
                    <td className="px-2 py-2 text-center text-xs tabular-nums text-primary/80">
                      {d.reb}
                    </td>
                    <td className="px-2 py-2 text-center text-xs tabular-nums text-primary/80">
                      {pct(d.fg_pct, 0)}
                    </td>
                    <td className="px-2 py-2 text-center text-xs tabular-nums text-primary/80">
                      {pct(d.three_pct, 0)}
                    </td>
                    <td className="px-2 py-2 text-center text-xs tabular-nums text-primary/80">
                      {pct(d.ft_pct, 0)}
                    </td>
                  </tr>
                )
              })()}
            </tbody>
          </table>
        )}
      </div>

      {/* Keyboard hints */}
      <div className="border-t border-border/60 bg-card px-6 py-2 flex gap-4 text-xs text-muted-foreground">
        <span><kbd className="bg-muted border border-border rounded px-1">Tab</kbd> / <kbd className="bg-muted border border-border rounded px-1">Shift+Tab</kbd> move horizontally</span>
        <span><kbd className="bg-muted border border-border rounded px-1">Enter</kbd> move down</span>
        <span><kbd className="bg-muted border border-border rounded px-1">↑↓←→</kbd> navigate cells</span>
        <span className="text-primary font-medium">Preview columns are read-only. Saved stats come from server.</span>
      </div>

      {/* Unused import */}
      {void avg}
    </div>
  )
}
