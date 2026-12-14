import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import LandingPage from './pages/LandingPage'
import OnlineGame from './pages/OnlineGame'
import LocalGame from './pages/LocalGame'
import PlayModal from './components/PlayModal'
import { clearActiveGame, loadActiveGame, rejoin, saveActiveGame } from './game/socket'
import { loadLocalGame, newLocalGame, type LocalGameState, type LocalSetup, type PlayerIndex } from './game/local'
import type { Session } from './game/types'

const isLoggedIn = false

function Root() {
  const [session, setSession] = useState<Session | null>(null)
  const [localGame, setLocalGame] = useState<LocalGameState | null>(() => loadLocalGame())
  const [showPlay, setShowPlay] = useState(false)
  const [restoring, setRestoring] = useState(() => loadActiveGame() !== null)
  const restoreStarted = useRef(false)

  useEffect(() => {
    const saved = loadActiveGame()
    if (!saved || restoreStarted.current) return
    restoreStarted.current = true
    rejoin(saved)
      .then((res) => {
        if (!res.ok) throw new Error(res.error)
        const { ok: _ok, ...restored } = res
        setSession(restored)
      })
      .catch(() => clearActiveGame())
      .finally(() => setRestoring(false))
  }, [])

  const enterGame = (s: Session) => {
    saveActiveGame({ code: s.state.code, token: s.token })
    setShowPlay(false)
    setSession(s)
  }

  const startLocal = (setup: LocalSetup, whiteIs?: PlayerIndex) => {
    setShowPlay(false)
    setLocalGame(newLocalGame(setup, whiteIs))
  }

  if (restoring) {
    return (
      <div className="flex h-dvh items-center justify-center bg-page text-fg/60">
        Rejoining your game…
      </div>
    )
  }

  if (session) {
    return <OnlineGame key={session.state.code} session={session} onExit={() => setSession(null)} />
  }

  if (localGame) {
    return <LocalGame initial={localGame} onExit={() => setLocalGame(null)} />
  }

  return (
    <>
      <LandingPage
        isLoggedIn={isLoggedIn}
        onPlay={() => setShowPlay(true)}
        onPlayWithFriends={() => setShowPlay(true)}
      />
      {showPlay && (
        <PlayModal onClose={() => setShowPlay(false)} onEntered={enterGame} onLocal={startLocal} />
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
