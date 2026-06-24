import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppContext } from '@/context/AppContext'
import { useGames, useCreateGame, useUpdateGame, useDeleteGame } from '@/hooks/useGames'
import { formatDate } from '@/lib/format'
import type { Game } from '@/api/types'

const RESULT_COLORS = {
  W: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  L: 'bg-red-500/15 text-red-400 border-red-500/20',
  T: 'bg-yellow-100 text-yellow-700 border-yellow-200',
}

const LOCATION_LABELS = { home: 'Home', away: 'Away', neutral: 'Neutral' }

export default function Games() {
  const { teamId, seasonId } = useAppContext()
  const navigate = useNavigate()
  const { data: games, isLoading } = useGames(teamId, seasonId)
  const createGame = useCreateGame()
  const deleteGame = useDeleteGame()

  const [addDialog, setAddDialog] = useState(false)
  const [editGame, setEditGame] = useState<Game | null>(null)

  const [opponent, setOpponent] = useState('')
  const [gameDate, setGameDate] = useState('')
  const [location, setLocation] = useState<'home' | 'away' | 'neutral' | ''>('')
  const [teamScore, setTeamScore] = useState('')
  const [oppScore, setOppScore] = useState('')

  const updateGame = useUpdateGame(editGame?.id ?? '')

  function resetForm() {
    setOpponent('')
    setGameDate('')
    setLocation('')
    setTeamScore('')
    setOppScore('')
  }

  async function handleCreate() {
    if (!teamId || !seasonId || !opponent.trim() || !gameDate) {
      toast.error('Opponent and date are required')
      return
    }
    try {
      const game = await createGame.mutateAsync({
        team_id: teamId,
        season_id: seasonId,
        opponent_name: opponent.trim(),
        game_date: gameDate,
        location: location || undefined,
        team_score: teamScore ? parseInt(teamScore) : undefined,
        opponent_score: oppScore ? parseInt(oppScore) : undefined,
      })
      toast.success('Game added')
      setAddDialog(false)
      resetForm()
      navigate(`/games/${game.id}/box-score`)
    } catch {
      toast.error('Failed to create game')
    }
  }

  async function handleUpdate() {
    if (!editGame) return
    try {
      await updateGame.mutateAsync({
        opponent_name: opponent.trim(),
        game_date: gameDate,
        location: location || undefined,
        team_score: teamScore ? parseInt(teamScore) : undefined,
        opponent_score: oppScore ? parseInt(oppScore) : undefined,
      })
      toast.success('Game updated')
      setEditGame(null)
      resetForm()
    } catch {
      toast.error('Failed to update game')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this game and all its box score data?')) return
    try {
      await deleteGame.mutateAsync(id)
      toast.success('Game deleted')
    } catch {
      toast.error('Failed to delete game')
    }
  }

  function openEdit(game: Game) {
    setEditGame(game)
    setOpponent(game.opponent_name)
    setGameDate(game.game_date)
    setLocation(game.location ?? '')
    setTeamScore(game.team_score?.toString() ?? '')
    setOppScore(game.opponent_score?.toString() ?? '')
  }

  if (!teamId || !seasonId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Select a team and season to view games</p>
      </div>
    )
  }

  const GameForm = (
    <div className="space-y-4 py-2">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">Opponent</label>
        <Input
          placeholder="e.g. Lincoln High"
          value={opponent}
          onChange={(e) => setOpponent(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Date</label>
          <Input
            type="date"
            value={gameDate}
            onChange={(e) => setGameDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Location</label>
          <Select value={location} onValueChange={(v) => setLocation(v as 'home' | 'away' | 'neutral' | '')}>
            <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">—</SelectItem>
              <SelectItem value="home">Home</SelectItem>
              <SelectItem value="away">Away</SelectItem>
              <SelectItem value="neutral">Neutral</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Our Score (optional)</label>
          <Input
            type="number"
            placeholder="0"
            value={teamScore}
            onChange={(e) => setTeamScore(e.target.value)}
            className="tabular-nums"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Their Score (optional)</label>
          <Input
            type="number"
            placeholder="0"
            value={oppScore}
            onChange={(e) => setOppScore(e.target.value)}
            className="tabular-nums"
          />
        </div>
      </div>
    </div>
  )

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Games</h1>
          <p className="text-sm text-muted-foreground mt-1">{games?.length ?? 0} games this season</p>
        </div>
        <Button onClick={() => { resetForm(); setAddDialog(true) }}>
          <Plus className="h-4 w-4 mr-2" /> Add Game
        </Button>
      </div>

      <div className="rounded-lg border border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead>Date</TableHead>
              <TableHead>Opponent</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-center">Score</TableHead>
              <TableHead className="w-20 text-center">Result</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 4 }).map((_, i) => (
              <TableRow key={i}>
                {Array.from({ length: 6 }).map((_, j) => (
                  <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                ))}
              </TableRow>
            ))}
            {!isLoading && games?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                  No games logged yet.{' '}
                  <button
                    className="text-primary hover:underline font-medium"
                    onClick={() => { resetForm(); setAddDialog(true) }}
                  >
                    Add your first game
                  </button>
                </TableCell>
              </TableRow>
            )}
            {games?.map((game) => (
              <TableRow key={game.id} className="cursor-pointer hover:bg-accent/50" onClick={() => navigate(`/games/${game.id}/box-score`)}>
                <TableCell className="text-sm text-muted-foreground">{formatDate(game.game_date)}</TableCell>
                <TableCell className="font-medium">{game.opponent_name}</TableCell>
                <TableCell>
                  {game.location ? (
                    <span className="text-sm text-muted-foreground">
                      {LOCATION_LABELS[game.location]}
                    </span>
                  ) : '—'}
                </TableCell>
                <TableCell className="text-center tabular-nums font-medium">
                  {game.team_score !== null && game.opponent_score !== null
                    ? `${game.team_score}–${game.opponent_score}`
                    : '—'}
                </TableCell>
                <TableCell className="text-center">
                  {game.result ? (
                    <Badge className={`text-xs font-semibold ${RESULT_COLORS[game.result]}`}>
                      {game.result}
                    </Badge>
                  ) : '—'}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-1 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => navigate(`/games/${game.id}/box-score`)}
                    >
                      <ClipboardList className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <span className="text-lg leading-none">⋯</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(game)}>
                          <Pencil className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(game.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Game Dialog */}
      <Dialog open={addDialog} onOpenChange={(open) => !open && setAddDialog(false)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Game</DialogTitle></DialogHeader>
          {GameForm}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createGame.isPending}>
              Add & Enter Box Score
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Game Dialog */}
      <Dialog open={!!editGame} onOpenChange={(open) => !open && setEditGame(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Game</DialogTitle></DialogHeader>
          {GameForm}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditGame(null)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={updateGame.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
