import { useEffect, useMemo, useState } from 'react'
import { CommandPalette, Kbd, modKey, useCommandPalette } from './palette'

// Small line icons for the demo. Any element works as a command icon.
const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const ICONS = {
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  card: 'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
  plus: 'M12 5v14M5 12h14',
  pencil: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z',
  archive: 'M4 7h16v3H4zM6 10v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8M10 14h4',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  keyboard: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  logout: 'M9 4H5v16h4M16 8l4 4-4 4M20 12H9',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
}
const icon = (name) => <Icon d={ICONS[name]} />

const SUGGESTIONS = [
  ['proj', 'Matches by word'],
  ['gtp', 'Letters in order'],
  ['theme', 'Opens a second page'],
  ['xyz', 'No results'],
]

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [log, setLog] = useState('Nothing yet')
  const [initialQuery, setInitialQuery] = useState('')
  const palette = useCommandPalette()

  const say = (message) => () => setLog(message)

  // Shift+D toggles the theme, so the shortcut shown in the palette is real.
  useEffect(() => {
    const listener = (event) => {
      const typing = /input|textarea|select/i.test(event.target.tagName) || event.target.isContentEditable
      if (event.shiftKey && event.key === 'D' && !typing && !event.metaKey && !event.ctrlKey) {
        setTheme((value) => (value === 'dark' ? 'light' : 'dark'))
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  const commands = useMemo(
    () => [
      { id: 'go-projects', section: 'Navigate', title: 'Go to Projects', subtitle: 'See every project in this workspace', icon: icon('folder'), keywords: ['home', 'dashboard'], onSelect: say('Opened Projects') },
      { id: 'go-team', section: 'Navigate', title: 'Go to Team', subtitle: 'People and roles', icon: icon('users'), keywords: ['members', 'people'], onSelect: say('Opened Team') },
      { id: 'go-billing', section: 'Navigate', title: 'Go to Billing', subtitle: 'Plan, invoices and payment method', icon: icon('card'), keywords: ['invoice', 'payment', 'plan'], onSelect: say('Opened Billing') },
      { id: 'go-settings', section: 'Navigate', title: 'Open Settings', icon: icon('sliders'), keywords: ['preferences', 'options'], onSelect: say('Opened Settings') },

      { id: 'new-project', section: 'Projects', title: 'Create new project', icon: icon('plus'), keywords: ['add', 'start'], onSelect: say('Creating a project') },
      { id: 'rename-project', section: 'Projects', title: 'Rename project', subtitle: 'Harbour Lights redesign', icon: icon('pencil'), onSelect: say('Renaming the project') },
      { id: 'copy-link', section: 'Projects', title: 'Copy project link', icon: icon('link'), keywords: ['share', 'url'], onSelect: say('Link copied') },
      { id: 'archive-project', section: 'Projects', title: 'Archive project', icon: icon('archive'), onSelect: say('Project archived') },
      { id: 'delete-project', section: 'Projects', title: 'Delete project', subtitle: 'Only workspace owners can do this', icon: icon('trash'), disabled: true },

      {
        id: 'change-theme',
        section: 'Appearance',
        title: 'Change theme',
        icon: icon('moon'),
        keywords: ['dark', 'light', 'colour', 'color'],
        children: [
          { id: 'theme-dark', title: 'Dark', icon: icon('moon'), onSelect: () => { setTheme('dark'); setLog('Theme set to dark') } },
          { id: 'theme-light', title: 'Light', icon: icon('sun'), onSelect: () => { setTheme('light'); setLog('Theme set to light') } },
        ],
      },
      { id: 'toggle-theme', section: 'Appearance', title: 'Toggle theme', icon: icon('sun'), shortcut: ['Shift', 'D'], onSelect: () => { setTheme((value) => (value === 'dark' ? 'light' : 'dark')); setLog('Theme toggled') } },

      { id: 'shortcuts', section: 'Help', title: 'Keyboard shortcuts', icon: icon('keyboard'), onSelect: say('Showing shortcuts') },
      { id: 'support', section: 'Help', title: 'Contact support', subtitle: 'We reply within one working day', icon: icon('mail'), onSelect: say('Opening support') },
      { id: 'docs', section: 'Help', title: 'Read the documentation', icon: icon('help'), keywords: ['guide', 'manual'], onSelect: say('Opening the docs') },

      { id: 'sign-out', section: 'Account', title: 'Sign out', icon: icon('logout'), keywords: ['log out', 'logout'], onSelect: say('Signed out') },
    ],
    [],
  )

  const open = (query = '') => {
    setInitialQuery(query)
    palette.onOpen()
  }

  return (
    <div data-theme={theme} className="demo-shell">
      <header className="demo-header">
        <div className="demo-mark" aria-label="Plugkit">PK<span>/</span>01</div>
        <button
          type="button"
          className="demo-theme-button"
          onClick={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <span>{theme === 'dark' ? 'Dark' : 'Light'} edition</span>
          <span className="demo-theme-dot" aria-hidden="true" />
        </button>
      </header>

      <main className="demo-main">
        <section className="demo-copy">
          <p className="demo-kicker">Utility 001 / Command interface</p>
          <h1>Find it.<br /><em>Run it.</em></h1>
          <p className="demo-lede">
            Search workspace actions without leaving the keyboard.
            Press <span className="demo-inline-key">{modKey}</span> <span className="demo-inline-key">K</span> anywhere.
          </p>
        </section>

        <section className="demo-actions" aria-label="Palette controls">
          <button type="button" onClick={() => open()} className="demo-search-button">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <span>Open command</span>
            <span className="demo-keypair" aria-hidden="true"><Kbd>{modKey}</Kbd><Kbd>K</Kbd></span>
          </button>

          <div className="demo-status" role="status">
            <span>Last action</span>
            <strong>{log}</strong>
          </div>

          <div className="demo-tests">
            <p>Try a search</p>
            <div>
              {SUGGESTIONS.map(([query, hint]) => (
                <button key={query} type="button" onClick={() => open(query)}>
                  <span>{query}</span>
                  <small>{hint}</small>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <CommandPalette
        open={palette.open}
        onClose={palette.onClose}
        commands={commands}
        initialQuery={initialQuery}
        theme={theme}
      />
    </div>
  )
}
