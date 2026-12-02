import { useState } from 'react'
import LoadingScreen from './components/LoadingScreen/LoadingScreen.jsx'
import { LOADERS } from './components/LoadingScreen/loaders.js'

// Preview gallery. In your own app, render one <LoadingScreen /> instead.
export default function App() {
  const [active, setActive] = useState(0)
  const [run, setRun] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  const play = (index) => {
    setActive(index)
    setRun((count) => count + 1) // a new key restarts the loader
    setIsLoading(true)
  }

  const { id, name, props } = LOADERS[active]

  return (
    <>
      {isLoading ? (
        <LoadingScreen key={run} {...props} onComplete={() => setIsLoading(false)} />
      ) : (
        <main className="grid min-h-dvh place-items-center px-6 text-center">
          <div>
            <h1 className="text-3xl font-extralight tracking-tight sm:text-4xl">
              {name} finished loading
            </h1>
            <button
              type="button"
              onClick={() => play(active)}
              className="mt-8 cursor-pointer rounded-full border border-mist/20 px-6 py-3 text-sm font-light text-sage transition-colors hover:border-brass/60 hover:text-mist focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
            >
              Replay
            </button>
          </div>
        </main>
      )}

      <nav
        aria-label="Loading screen styles"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex -translate-x-1/2 gap-1 rounded-full border border-mist/10 bg-black/30 p-1"
      >
        {LOADERS.map((loader, index) => (
          <button
            key={loader.id}
            type="button"
            aria-pressed={loader.id === id}
            onClick={() => play(index)}
            className="cursor-pointer rounded-full px-3 py-2 text-xs font-light text-mist/60 transition-colors hover:text-mist focus-visible:outline-2 focus-visible:outline-mist aria-pressed:bg-mist/12 aria-pressed:text-mist sm:px-4"
          >
            {loader.name}
          </button>
        ))}
      </nav>
    </>
  )
}
