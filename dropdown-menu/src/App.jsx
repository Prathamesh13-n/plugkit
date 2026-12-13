import { useState, useSyncExternalStore } from 'react'
import {
  Menu, MenuButton, MenuList, MenuItem, MenuCheckboxItem,
  MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuLabel,
} from './menu'
import './demo.css'

const icon = (path) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
)
const UserIcon = () => icon('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0')
const CardIcon = () => icon('M3.5 6.5h17v11h-17zM3.5 10.5h17')
const HelpIcon = () => icon('M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17.5v.01')
const OutIcon = () => icon('M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h9')

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

const query = '(prefers-color-scheme: dark)'
function useTheme() {
  const dark = useSyncExternalStore(
    (notify) => { const m = matchMedia(query); m.addEventListener('change', notify); return () => m.removeEventListener('change', notify) },
    () => matchMedia(query).matches,
    () => true,
  )
  return dark ? 'dark' : 'light'
}

export default function App() {
  const theme = useTheme()
  const [log, setLog] = useState('Nothing chosen yet')
  const [view, setView] = useState({ grid: true, sidebar: false, preview: true })
  const [sort, setSort] = useState('recent')

  return (
    <main className="page">
      <header className="top">
        <span className="mark">plugkit / dropdown menu</span>
        <Menu>
          <MenuButton aria-label="Account menu">
            <span className="avatar" aria-hidden="true">P</span>
            <Chevron />
          </MenuButton>
          <MenuList label="Account" align="end" theme={theme}>
            <MenuLabel>Signed in as prathamesh</MenuLabel>
            <MenuItem icon={<UserIcon />} shortcut="G P" onSelect={() => setLog('Profile')}>Profile</MenuItem>
            <MenuItem icon={<CardIcon />} onSelect={() => setLog('Billing')}>Billing</MenuItem>
            <MenuItem icon={<HelpIcon />} disabled>Support</MenuItem>
            <MenuSeparator />
            <MenuItem icon={<OutIcon />} danger onSelect={() => setLog('Signed out')}>Sign out</MenuItem>
          </MenuList>
        </Menu>
      </header>

      <section className="intro">
        <h1>A menu that behaves like the ones in your desktop apps.</h1>
        <p>Open it with the mouse or with Arrow Down. Type a few letters to jump. Escape puts focus back on the button.</p>
      </section>

      <section className="panel">
        <h2>Actions</h2>
        <p className="hint">Last choice: <b data-testid="log">{log}</b></p>
        <Menu>
          <MenuButton>Actions <Chevron /></MenuButton>
          <MenuList theme={theme}>
            <MenuItem shortcut="⌘ D" onSelect={() => setLog('Duplicate')}>Duplicate</MenuItem>
            <MenuItem shortcut="⌘ E" onSelect={() => setLog('Export')}>Export</MenuItem>
            <MenuItem onSelect={() => setLog('Rename')}>Rename</MenuItem>
            <MenuItem disabled>Archive</MenuItem>
            <MenuSeparator />
            <MenuItem danger onSelect={() => setLog('Delete')}>Delete</MenuItem>
          </MenuList>
        </Menu>
      </section>

      <section className="panel">
        <h2>Ticks and choices</h2>
        <p className="hint">
          Checkboxes stay open so you can change several. Choosing a sort order closes it.
          View: <b data-testid="view">{Object.entries(view).filter(([, on]) => on).map(([name]) => name).join(', ') || 'none'}</b>
          {' / '}Sort: <b data-testid="sort">{sort}</b>
        </p>
        <div className="row">
          <Menu>
            <MenuButton>View <Chevron /></MenuButton>
            <MenuList theme={theme}>
              <MenuLabel>Show</MenuLabel>
              {Object.keys(view).map((name) => (
                <MenuCheckboxItem key={name} checked={view[name]} onCheckedChange={(on) => setView((v) => ({ ...v, [name]: on }))}>
                  {name[0].toUpperCase() + name.slice(1)}
                </MenuCheckboxItem>
              ))}
            </MenuList>
          </Menu>

          <Menu>
            <MenuButton>Sort by <Chevron /></MenuButton>
            <MenuList theme={theme}>
              <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
                <MenuRadioItem value="recent">Recent</MenuRadioItem>
                <MenuRadioItem value="name">Name</MenuRadioItem>
                <MenuRadioItem value="size">Size</MenuRadioItem>
                <MenuRadioItem value="type">Type</MenuRadioItem>
              </MenuRadioGroup>
            </MenuList>
          </Menu>
        </div>
      </section>

      <section className="panel">
        <h2>Long list</h2>
        <p className="hint">Scrolls inside the menu when the screen is short.</p>
        <Menu>
          <MenuButton>Country <Chevron /></MenuButton>
          <MenuList theme={theme}>
            {['Argentina', 'Australia', 'Brazil', 'Canada', 'Denmark', 'Egypt', 'Finland', 'Germany', 'India', 'Japan', 'Kenya', 'Mexico', 'Norway', 'Peru', 'Spain', 'Vietnam'].map((name) => (
              <MenuItem key={name} onSelect={() => setLog(name)}>{name}</MenuItem>
            ))}
          </MenuList>
        </Menu>
      </section>

      <div className="spacer" />
      <footer className="foot">
        <Menu>
          <MenuButton>Opens upward when there is no room below <Chevron /></MenuButton>
          <MenuList theme={theme}>
            <MenuItem onSelect={() => setLog('One')}>First option</MenuItem>
            <MenuItem onSelect={() => setLog('Two')}>Second option</MenuItem>
            <MenuItem onSelect={() => setLog('Three')}>Third option</MenuItem>
          </MenuList>
        </Menu>
      </footer>
    </main>
  )
}
