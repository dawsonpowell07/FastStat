import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppProvider } from '@/context/AppContext'
import Dashboard from '@/pages/Dashboard'
import Roster from '@/pages/Roster'
import PlayerDetail from '@/pages/PlayerDetail'
import Games from '@/pages/Games'
import BoxScoreEntry from '@/pages/BoxScoreEntry'
import TeamStats from '@/pages/TeamStats'
import Leaderboard from '@/pages/Leaderboard'
import Chat from '@/pages/Chat'
import ProgramSettings from '@/pages/ProgramSettings'

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/roster" element={<Roster />} />
          <Route path="/players/:playerId" element={<PlayerDetail />} />
          <Route path="/games" element={<Games />} />
          <Route path="/games/:gameId/box-score" element={<BoxScoreEntry />} />
          <Route path="/stats" element={<TeamStats />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/settings" element={<ProgramSettings />} />
        </Route>
      </Routes>
    </AppProvider>
  )
}
