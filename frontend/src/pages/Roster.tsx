import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, UserSearch } from 'lucide-react'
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
import { useRoster, useCreateRosterEntry, useUpdateRosterEntry, useDeleteRosterEntry } from '@/hooks/useRoster'
import { usePlayers, useCreatePlayer } from '@/hooks/usePlayers'
import { POSITIONS, CLASS_YEARS } from '@/lib/constants'
import { playerName } from '@/lib/format'
import type { RosterEntryWithPlayer } from '@/api/types'

type DialogMode = 'add' | 'edit' | null

export default function Roster() {
  const { teamId, seasonId } = useAppContext()
  const navigate = useNavigate()

  const { data: roster, isLoading } = useRoster(teamId, seasonId)
  const createEntry = useCreateRosterEntry()
  const deleteEntry = useDeleteRosterEntry()

  const [mode, setMode] = useState<DialogMode>(null)
  const [editEntry, setEditEntry] = useState<RosterEntryWithPlayer | null>(null)

  // Add form
  const [playerSearch, setPlayerSearch] = useState('')
  const [selectedPlayerId, setSelectedPlayerId] = useState('')
  const [newFirst, setNewFirst] = useState('')
  const [newLast, setNewLast] = useState('')
  const [jerseyNum, setJerseyNum] = useState('')
  const [position, setPosition] = useState('')
  const [classYear, setClassYear] = useState('')
  const [createMode, setCreateMode] = useState<'existing' | 'new'>('existing')

  const { data: players } = usePlayers(playerSearch)
  const createPlayer = useCreatePlayer()
  const updateEntry = useUpdateRosterEntry(editEntry?.id ?? '')

  function resetAddForm() {
    setPlayerSearch('')
    setSelectedPlayerId('')
    setNewFirst('')
    setNewLast('')
    setJerseyNum('')
    setPosition('')
    setClassYear('')
    setCreateMode('existing')
  }

  async function handleAdd() {
    if (!teamId || !seasonId) return
    try {
      let playerId = selectedPlayerId
      if (createMode === 'new') {
        if (!newFirst.trim() || !newLast.trim()) {
          toast.error('First and last name required')
          return
        }
        const p = await createPlayer.mutateAsync({
          first_name: newFirst.trim(),
          last_name: newLast.trim(),
        })
        playerId = p.id
      }
      if (!playerId) {
        toast.error('Select or create a player')
        return
      }
      await createEntry.mutateAsync({
        player_id: playerId,
        team_id: teamId,
        season_id: seasonId,
        jersey_number: jerseyNum ? parseInt(jerseyNum) : undefined,
        position: position || undefined,
        class_year: classYear || undefined,
      })
      toast.success('Player added to roster')
      setMode(null)
      resetAddForm()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add player')
    }
  }

  async function handleEdit() {
    if (!editEntry) return
    try {
      await updateEntry.mutateAsync({
        jersey_number: jerseyNum ? parseInt(jerseyNum) : undefined,
        position: position || undefined,
        class_year: classYear || undefined,
      })
      toast.success('Roster entry updated')
      setMode(null)
      setEditEntry(null)
    } catch {
      toast.error('Failed to update')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this player from the roster?')) return
    try {
      await deleteEntry.mutateAsync(id)
      toast.success('Removed from roster')
    } catch {
      toast.error('Failed to remove')
    }
  }

  function openEdit(entry: RosterEntryWithPlayer) {
    setEditEntry(entry)
    setJerseyNum(entry.jersey_number?.toString() ?? '')
    setPosition(entry.position ?? '')
    setClassYear(entry.class_year ?? '')
    setMode('edit')
  }

  if (!teamId || !seasonId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Select a team and season to view roster</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Roster</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {roster?.length ?? 0} players
          </p>
        </div>
        <Button onClick={() => { resetAddForm(); setMode('add') }}>
          <Plus className="h-4 w-4 mr-2" /> Add Player
        </Button>
      </div>

      <div className="rounded-lg border border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="w-14">#</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                  <TableCell />
                </TableRow>
              ))
            )}
            {!isLoading && roster?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  No players on roster. Add your first player.
                </TableCell>
              </TableRow>
            )}
            {roster?.map((entry) => (
              <TableRow
                key={entry.id}
                className="cursor-pointer"
                onClick={() => navigate(`/players/${entry.player_id}`)}
              >
                <TableCell className="tabular-nums font-medium text-muted-foreground">
                  {entry.jersey_number ?? '—'}
                </TableCell>
                <TableCell className="font-medium">
                  {playerName(entry.player)}
                </TableCell>
                <TableCell>
                  {entry.position ? (
                    <Badge variant="secondary">{entry.position}</Badge>
                  ) : '—'}
                </TableCell>
                <TableCell className="text-muted-foreground">{entry.class_year ?? '—'}</TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <span className="sr-only">Actions</span>
                        <span className="text-lg leading-none">⋯</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(entry)}>
                        <Pencil className="h-4 w-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(entry.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" /> Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Player Dialog */}
      <Dialog open={mode === 'add'} onOpenChange={(open) => !open && setMode(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Player to Roster</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex gap-2">
              <Button
                variant={createMode === 'existing' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCreateMode('existing')}
              >
                <UserSearch className="h-4 w-4 mr-1" /> Existing Player
              </Button>
              <Button
                variant={createMode === 'new' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCreateMode('new')}
              >
                <Plus className="h-4 w-4 mr-1" /> New Player
              </Button>
            </div>

            {createMode === 'existing' ? (
              <div className="space-y-2">
                <Input
                  placeholder="Search players…"
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                />
                <div className="max-h-40 overflow-y-auto rounded-md border">
                  {players?.length === 0 && (
                    <p className="p-3 text-sm text-muted-foreground">No players found</p>
                  )}
                  {players?.map((p) => (
                    <button
                      key={p.id}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-accent/50 ${
                        selectedPlayerId === p.id ? 'bg-primary/10 font-medium text-primary' : ''
                      }`}
                      onClick={() => setSelectedPlayerId(p.id)}
                    >
                      {playerName(p)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium">First Name</label>
                  <Input value={newFirst} onChange={(e) => setNewFirst(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Last Name</label>
                  <Input value={newLast} onChange={(e) => setNewLast(e.target.value)} />
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-medium">#</label>
                <Input
                  type="number"
                  placeholder="00"
                  value={jerseyNum}
                  onChange={(e) => setJerseyNum(e.target.value)}
                  className="tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Position</label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>
                    {POSITIONS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Class</label>
                <Select value={classYear} onValueChange={setClassYear}>
                  <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>
                    {CLASS_YEARS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMode(null)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={createEntry.isPending || createPlayer.isPending}>
              Add to Roster
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Roster Entry Dialog */}
      <Dialog open={mode === 'edit'} onOpenChange={(open) => !open && setMode(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              Edit — {editEntry ? playerName(editEntry.player) : ''}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-2 py-2">
            <div className="space-y-1">
              <label className="text-xs font-medium">#</label>
              <Input
                type="number"
                value={jerseyNum}
                onChange={(e) => setJerseyNum(e.target.value)}
                className="tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Position</label>
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                <SelectContent>
                  {POSITIONS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Class</label>
              <Select value={classYear} onValueChange={setClassYear}>
                <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                <SelectContent>
                  {CLASS_YEARS.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMode(null)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={updateEntry.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
