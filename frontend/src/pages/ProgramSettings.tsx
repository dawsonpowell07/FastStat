import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Badge } from '@/components/ui/badge'
import { useProgram, useUpdateProgram } from '@/hooks/useProgram'
import { useTeams, useCreateTeam, useUpdateTeam } from '@/hooks/useTeams'
import { useSeasons, useCreateSeason, useUpdateSeason } from '@/hooks/useSeasons'

export default function ProgramSettings() {
  const { data: program } = useProgram()
  const { data: teams } = useTeams()
  const { data: seasons } = useSeasons()

  const updateProgram = useUpdateProgram(program?.id ?? '')
  const createTeam = useCreateTeam()
  const createSeason = useCreateSeason()

  const [editProgram, setEditProgram] = useState(false)
  const [progName, setProgName] = useState('')
  const [progLevel, setProgLevel] = useState<'high_school' | 'college' | ''>('')

  const [newTeamDialog, setNewTeamDialog] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [newTeamLevel, setNewTeamLevel] = useState('')

  const [newSeasonDialog, setNewSeasonDialog] = useState(false)
  const [newSeasonName, setNewSeasonName] = useState('')
  const [newSeasonActive, setNewSeasonActive] = useState(false)

  const [editTeamId, setEditTeamId] = useState<string | null>(null)
  const [editTeamName, setEditTeamName] = useState('')
  const updateTeam = useUpdateTeam(editTeamId ?? '')

  const [editSeasonId, setEditSeasonId] = useState<string | null>(null)
  const [editSeasonName, setEditSeasonName] = useState('')
  const [editSeasonActive, setEditSeasonActive] = useState(false)
  const updateSeason = useUpdateSeason(editSeasonId ?? '')

  function openEditProgram() {
    setProgName(program?.name ?? '')
    setProgLevel(program?.level ?? '')
    setEditProgram(true)
  }

  async function saveProgram() {
    try {
      await updateProgram.mutateAsync({ name: progName, level: progLevel || undefined })
      toast.success('Program updated')
      setEditProgram(false)
    } catch {
      toast.error('Failed to update program')
    }
  }

  async function saveNewTeam() {
    if (!newTeamName.trim()) return
    try {
      await createTeam.mutateAsync({ name: newTeamName, level: newTeamLevel || undefined })
      toast.success('Team created')
      setNewTeamDialog(false)
      setNewTeamName('')
      setNewTeamLevel('')
    } catch {
      toast.error('Failed to create team')
    }
  }

  async function saveEditTeam() {
    try {
      await updateTeam.mutateAsync({ name: editTeamName })
      toast.success('Team updated')
      setEditTeamId(null)
    } catch {
      toast.error('Failed to update team')
    }
  }

  async function saveNewSeason() {
    if (!newSeasonName.trim()) return
    try {
      await createSeason.mutateAsync({ name: newSeasonName, is_active: newSeasonActive })
      toast.success('Season created')
      setNewSeasonDialog(false)
      setNewSeasonName('')
      setNewSeasonActive(false)
    } catch {
      toast.error('Failed to create season')
    }
  }

  async function saveEditSeason() {
    try {
      await updateSeason.mutateAsync({ name: editSeasonName, is_active: editSeasonActive })
      toast.success('Season updated')
      setEditSeasonId(null)
    } catch {
      toast.error('Failed to update season')
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Program Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your program, teams, and seasons</p>
      </div>

      {/* Program */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Program</CardTitle>
          <Button variant="ghost" size="sm" onClick={openEditProgram}>
            <Pencil className="h-4 w-4 mr-1" /> Edit
          </Button>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="font-semibold">{program?.name ?? '—'}</p>
          <p className="text-sm text-muted-foreground capitalize">
            {program?.level?.replace('_', ' ') ?? 'No level set'}
          </p>
        </CardContent>
      </Card>

      {/* Teams */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Teams</CardTitle>
          <Button size="sm" onClick={() => setNewTeamDialog(true)}>
            <Plus className="h-4 w-4 mr-1" /> New Team
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {teams?.length === 0 && (
            <p className="text-sm text-muted-foreground">No teams yet.</p>
          )}
          {teams?.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-md border px-3 py-2">
              <div>
                <p className="font-medium text-sm">{t.name}</p>
                {t.level && <p className="text-xs text-muted-foreground capitalize">{t.level}</p>}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditTeamId(t.id)
                  setEditTeamName(t.name)
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Seasons */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Seasons</CardTitle>
          <Button size="sm" onClick={() => setNewSeasonDialog(true)}>
            <Plus className="h-4 w-4 mr-1" /> New Season
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {seasons?.length === 0 && (
            <p className="text-sm text-muted-foreground">No seasons yet.</p>
          )}
          {seasons?.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-md border px-3 py-2">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm">{s.name}</p>
                {s.is_active && <Badge className="bg-primary text-primary-foreground text-xs">Active</Badge>}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditSeasonId(s.id)
                  setEditSeasonName(s.name)
                  setEditSeasonActive(s.is_active)
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Edit Program Dialog */}
      <Dialog open={editProgram} onOpenChange={setEditProgram}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Program</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input value={progName} onChange={(e) => setProgName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Level</label>
              <Select
                value={progLevel}
                onValueChange={(v) => setProgLevel(v as 'high_school' | 'college' | '')}
              >
                <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  <SelectItem value="high_school">High School</SelectItem>
                  <SelectItem value="college">College</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditProgram(false)}>Cancel</Button>
            <Button onClick={saveProgram} disabled={updateProgram.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Team Dialog */}
      <Dialog open={newTeamDialog} onOpenChange={setNewTeamDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Team</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="e.g. Varsity"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveNewTeam()}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Level (optional)</label>
              <Input
                placeholder="e.g. varsity, jv"
                value={newTeamLevel}
                onChange={(e) => setNewTeamLevel(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewTeamDialog(false)}>Cancel</Button>
            <Button onClick={saveNewTeam} disabled={createTeam.isPending}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Team Dialog */}
      <Dialog open={!!editTeamId} onOpenChange={(open) => !open && setEditTeamId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Team</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input value={editTeamName} onChange={(e) => setEditTeamName(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTeamId(null)}>Cancel</Button>
            <Button onClick={saveEditTeam} disabled={updateTeam.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Season Dialog */}
      <Dialog open={newSeasonDialog} onOpenChange={setNewSeasonDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Season</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="e.g. 2025-26"
                value={newSeasonName}
                onChange={(e) => setNewSeasonName(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newSeasonActive}
                onChange={(e) => setNewSeasonActive(e.target.checked)}
                className="rounded"
              />
              Set as active season
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewSeasonDialog(false)}>Cancel</Button>
            <Button onClick={saveNewSeason} disabled={createSeason.isPending}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Season Dialog */}
      <Dialog open={!!editSeasonId} onOpenChange={(open) => !open && setEditSeasonId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Season</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name</label>
              <Input value={editSeasonName} onChange={(e) => setEditSeasonName(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editSeasonActive}
                onChange={(e) => setEditSeasonActive(e.target.checked)}
                className="rounded"
              />
              Active season
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditSeasonId(null)}>Cancel</Button>
            <Button onClick={saveEditSeason} disabled={updateSeason.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
