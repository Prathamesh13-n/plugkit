# Loading screen collection

Four styles: Tide, Lattice, Silk and Meridian. `npm run dev` opens a gallery
with a switcher. To use one in your app:

    import LoadingScreen from './components/LoadingScreen/LoadingScreen.jsx'
    import LatticePulse from './components/LoadingScreen/visuals/LatticePulse.jsx'

    <LoadingScreen theme="lattice" brand="Your name" Visual={LatticePulse} />

For Tide, also pass `showCounter={false}`. A new style is any component that
accepts `percent` and is passed as `Visual`.

## Meridian

A globe of meridian lines that fills with warm light as your app loads.
React, Tailwind CSS v4 and plain CSS. No animation libraries.

## Run it

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open the address Vite prints (usually http://localhost:5173).
For production: `npm run build`, then `npm run preview`.

## Structure

    index.html                     fonts and meta tags
    vite.config.js                 React and Tailwind plugins
    src/main.jsx                   entry point
    src/App.jsx                    example usage
    src/index.css                  Tailwind import and color tokens
    src/components/LoadingScreen/
      LoadingScreen.jsx            layout, completion and exit
      useLoadingProgress.js        progress timing
      MeridianSphere.jsx           animated globe
      PercentCounter.jsx           0-100 readout
      ProgressBar.jsx              hairline bar
      StatusMessage.jsx            cross-fading messages
      loading-screen.css           motion and light

## Add to an existing Vite + React project

1. `npm install -D tailwindcss @tailwindcss/vite`
2. Add `tailwindcss()` to the plugins in `vite.config.js`.
3. Copy `src/components/LoadingScreen/`.
4. Add the `@import` and `@theme` block from `src/index.css` to your global CSS.
5. Add the Sora font link from `index.html`.

## Use real progress

By default the load is simulated (6.5 s). Pass `progress` (0-100) to drive it
from your own loading logic. Provide it from the first render:

    const [progress, setProgress] = useState(0)
    // call setProgress as your data or assets arrive
    <LoadingScreen progress={progress} onComplete={() => setReady(true)} />

## Props

| Prop         | Default      | Purpose                                  |
|--------------|--------------|------------------------------------------|
| `brand`      | `"Meridian"` | Name at the top                          |
| `progress`   | none         | Real progress, 0-100                     |
| `duration`   | `6500`       | Simulated load length in ms              |
| `messages`   | five lines   | `[{ at, text }]` in ascending order      |
| `onComplete` | none         | Called after the exit transition         |

## Customizing

Colors are in `src/index.css`. If you change the exit length, update both
`EXIT_MS` and `--exit-duration`. Reduced-motion preferences are respected.
The Array `findLast` method needs a browser from 2022 or later.
