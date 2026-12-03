import { useEffect, useState } from 'react'
import {
  Skeleton,
  SkeletonBoundary,
  SkeletonCard,
  SkeletonList,
  SkeletonTable,
} from './skeleton'

// How long each section takes to "load", so the page fills in piece by piece.
const DELAY = { profile: 1100, projects: 1900, activity: 2700, table: 3400 }

const PROJECTS = [
  { title: 'Harbour Lights redesign', text: 'Brand refresh and a new storefront for a coastal lighting studio.', status: 'In review', due: 'Dec 12', colors: ['#16383c', '#7fbcae'] },
  { title: 'Field notes app', text: 'Offline-first notes for researchers who work without a signal.', status: 'Building', due: 'Jan 08', colors: ['#3d2f1b', '#e2c99b'] },
  { title: 'Tide pool dashboard', text: 'Live water-quality readings from twelve monitoring stations.', status: 'Planning', due: 'Jan 30', colors: ['#1b3350', '#8fb6d8'] },
]

const ACTIVITY = [
  { initials: 'MR', title: 'Maya Rao commented on Harbour Lights', time: '2 hours ago', tag: 'Comment' },
  { initials: 'JT', title: 'Jon Tan merged the checkout branch', time: 'Yesterday, 6:40 pm', tag: 'Merge' },
  { initials: 'SK', title: 'Sana Khan uploaded 14 field photos', time: 'Yesterday, 11:05 am', tag: 'Upload' },
  { initials: 'LB', title: 'Leo Brandt closed 3 open issues', time: 'Mon, 4:12 pm', tag: 'Issues' },
]

const ROWS = [
  ['Harbour Lights redesign', 'Maya Rao', 'In review', '2 hours ago'],
  ['Field notes app', 'Jon Tan', 'Building', 'Yesterday'],
  ['Tide pool dashboard', 'Sana Khan', 'Planning', 'Mon'],
  ['Annual report layout', 'Leo Brandt', 'Done', 'Last week'],
]

const GRID = { gridTemplateColumns: '1.6fr 1fr 1fr 1fr' }

/** Marks a section as loaded after `delay` ms, and again on every reload. */
function useLoaded(delay, run) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    setDone(false)
    const timer = setTimeout(() => setDone(true), delay)
    return () => clearTimeout(timer)
  }, [delay, run])
  return done
}

const pill = 'rounded-full border px-3 py-1 text-xs font-light leading-4'
const rule = 'border-mist/10'

function Heading({ children }) {
  return <h2 className="mt-12 mb-4 text-sm font-normal text-sage">{children}</h2>
}

function Choice({ pressed, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="cursor-pointer rounded-full border border-mist/15 px-4 py-2.5 text-sm font-light text-mist/70 transition-colors hover:text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass aria-pressed:border-brass/70 aria-pressed:text-brass"
    >
      {children}
    </button>
  )
}

export default function App() {
  const [run, setRun] = useState(0)
  const [animation, setAnimation] = useState('shimmer')
  const [theme, setTheme] = useState('dark')

  const profile = useLoaded(DELAY.profile, run)
  const projects = useLoaded(DELAY.projects, run)
  const activity = useLoaded(DELAY.activity, run)
  const table = useLoaded(DELAY.table, run)

  return (
    <div data-theme={theme} className="min-h-dvh bg-ink text-mist transition-colors duration-500">
      <main className="mx-auto w-full max-w-4xl px-6 pt-14 pb-24 sm:pt-20">
        <h1 className="text-4xl font-extralight tracking-tight sm:text-5xl">Skeleton</h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed font-light text-sage">
          Placeholders that hold the shape of content while it loads. Each section below finishes on its own.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRun((count) => count + 1)}
            className="cursor-pointer rounded-full bg-mist px-5 py-2.5 text-sm font-normal text-ink transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass"
          >
            Reload
          </button>
          <span className="mx-1 h-5 w-px bg-mist/15" aria-hidden="true" />
          {['shimmer', 'pulse', 'none'].map((value) => (
            <Choice key={value} pressed={animation === value} onClick={() => setAnimation(value)}>
              {value === 'none' ? 'still' : value}
            </Choice>
          ))}
          <span className="mx-1 h-5 w-px bg-mist/15" aria-hidden="true" />
          {['dark', 'light'].map((value) => (
            <Choice key={value} pressed={theme === value} onClick={() => setTheme(value)}>
              {value}
            </Choice>
          ))}
        </div>

        {/* Profile: composed from the primitives */}
        <SkeletonBoundary
          className="mt-12"
          loading={!profile}
          animation={animation}
          label="Loading profile"
          fallback={
            <div className="flex items-center gap-4">
              <Skeleton shape="circle" width={56} height={56} />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton shape="text" height={16} width="min(12rem, 60%)" />
                <Skeleton shape="text" height={11} width="min(16rem, 80%)" />
              </div>
              <Skeleton shape="pill" width={104} height={40} />
            </div>
          }
        >
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-full bg-glass/20 text-base font-light text-glass">AK</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base leading-6 font-normal">Anika Kapoor</p>
              <p className="truncate text-sm leading-5 font-light text-sage">Design lead, 14 projects</p>
            </div>
            <button type="button" className="h-10 cursor-pointer rounded-full border border-mist/20 px-5 text-sm font-light text-mist/85 transition-colors hover:border-brass/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass">
              Edit profile
            </button>
          </div>
        </SkeletonBoundary>

        <Heading>Recent projects</Heading>
        <SkeletonBoundary
          loading={!projects}
          animation={animation}
          label="Loading projects"
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROJECTS.map((project) => <SkeletonCard key={project.title} />)}
            </div>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECTS.map((project) => (
              <article key={project.title} className={`overflow-hidden rounded-2xl border ${rule}`}>
                <div className="aspect-[16/10]" style={{ background: `linear-gradient(135deg, ${project.colors[0]}, ${project.colors[1]})` }} />
                <div className="flex flex-col gap-1 p-4">
                  <h3 className="flex h-[22px] items-center text-[0.9375rem] font-normal">{project.title}</h3>
                  <p className="line-clamp-2 h-10 text-[0.8125rem] leading-5 font-light text-sage">{project.text}</p>
                  <div className="mt-2 flex h-7 items-center justify-between">
                    <span className={`${pill} border-glass/40 text-glass`}>{project.status}</span>
                    <span className="text-xs font-light text-sage">Due {project.due}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </SkeletonBoundary>

        <Heading>Activity</Heading>
        <SkeletonBoundary loading={!activity} animation={animation} label="Loading activity" fallback={<SkeletonList count={4} />}>
          <ul>
            {ACTIVITY.map((item) => (
              <li key={item.title} className={`flex items-center gap-3.5 border-b py-3 ${rule}`}>
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-mist/10 text-xs font-light text-mist/80">{item.initials}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm leading-5 font-normal">{item.title}</p>
                  <p className="text-xs leading-4 font-light text-sage">{item.time}</p>
                </div>
                <span className={`${pill} border-mist/20 text-sage`}>{item.tag}</span>
              </li>
            ))}
          </ul>
        </SkeletonBoundary>

        <Heading>All projects</Heading>
        <div className="overflow-x-auto">
          <SkeletonBoundary className="min-w-[32rem]" loading={!table} animation={animation} label="Loading table" fallback={<SkeletonTable rows={4} columns={4} />}>
            <div role="table" aria-label="All projects">
              <div role="row" style={GRID} className={`grid h-10 items-center gap-x-4 border-b text-xs font-normal text-sage ${rule}`}>
                {['Project', 'Owner', 'Status', 'Updated'].map((name) => <span key={name} role="columnheader">{name}</span>)}
              </div>
              {ROWS.map((row) => (
                <div key={row[0]} role="row" style={GRID} className={`grid h-[52px] items-center gap-x-4 border-b text-sm font-light ${rule}`}>
                  {row.map((cell, index) => <span key={index} role="cell" className={`truncate ${index === 0 ? 'font-normal' : 'text-sage'}`}>{cell}</span>)}
                </div>
              ))}
            </div>
          </SkeletonBoundary>
        </div>
      </main>
    </div>
  )
}
