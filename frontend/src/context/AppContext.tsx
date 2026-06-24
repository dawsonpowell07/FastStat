import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

interface AppContextValue {
  teamId: string | null
  seasonId: string | null
  setTeam: (id: string) => void
  setSeason: (id: string) => void
}

const AppContext = createContext<AppContextValue>({
  teamId: null,
  seasonId: null,
  setTeam: () => {},
  setSeason: () => {},
})

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const [teamId, setTeamId] = useState<string | null>(
    searchParams.get('teamId') ?? localStorage.getItem('lastTeamId'),
  )
  const [seasonId, setSeasonId] = useState<string | null>(
    searchParams.get('seasonId') ?? localStorage.getItem('lastSeasonId'),
  )

  useEffect(() => {
    const params = new URLSearchParams(searchParams)
    if (teamId) params.set('teamId', teamId)
    else params.delete('teamId')
    if (seasonId) params.set('seasonId', seasonId)
    else params.delete('seasonId')
    setSearchParams(params, { replace: true })
  }, [teamId, seasonId]) // eslint-disable-line react-hooks/exhaustive-deps

  const setTeam = useCallback((id: string) => {
    setTeamId(id)
    localStorage.setItem('lastTeamId', id)
  }, [])

  const setSeason = useCallback((id: string) => {
    setSeasonId(id)
    localStorage.setItem('lastSeasonId', id)
  }, [])

  return (
    <AppContext.Provider value={{ teamId, seasonId, setTeam, setSeason }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  return useContext(AppContext)
}
