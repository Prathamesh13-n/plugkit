import { useRef, useState } from 'react'
import { Drawer, Modal, useDisclosure } from './dialog'

const TERMS = [
  'These terms describe how people in a workspace share projects, files and comments with each other. By using the workspace you agree to follow them.',
  'Workspace owners decide who can view, comment on and edit each project. Anyone with edit access can invite others, unless an owner turns that option off in the sharing settings.',
  'Files you upload remain yours. We store them only to show them back to you and the people you choose, and we never use them to train models or show them to advertisers.',
  'Deleted projects stay in the trash for thirty days. After that they are removed from our systems, and the files cannot be recovered.',
  'You are responsible for the content you upload. Do not upload material you have no right to share, or anything that puts other people at risk.',
  'If an account is used in a way that harms the workspace or its members, an owner may suspend access. Suspended members can export their own files for fourteen days.',
  'We may update these terms as the product changes. When we do, owners receive an email at least fourteen days before the change takes effect.',
  'Questions about these terms can be sent to the workspace owner, or to our support team through the help centre.',
]

const NAV = ['Projects', 'Team', 'Billing', 'Help centre']

const SHARE = [
  ['Copy link', 'Anyone with the link can view'],
  ['Invite by email', 'Add people to this project'],
  ['Export as PDF', 'Download the latest version'],
]

const DEFAULTS = { emails: true, compact: false, activity: true, view: 'List' }

function Trigger({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full border border-mist/15 px-4 py-2.5 text-sm font-light text-mist/85 transition-colors hover:border-glass/60 hover:text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass"
    >
      {children}
    </button>
  )
}

function Group({ title, children }) {
  return (
    <section className="border-t border-mist/10 py-7">
      <h2 className="mb-4 text-sm font-normal text-sage">{title}</h2>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </section>
  )
}

function Switch({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-mist/10 py-4 first:pt-0">
      <div>
        <p className="text-sm leading-5 font-normal text-mist">{label}</p>
        <p className="text-[0.8125rem] leading-5 font-light text-sage">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-mist/15 transition-colors aria-checked:bg-glass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass"
      >
        <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-mist transition-transform ${checked ? 'translate-x-5 bg-ink' : ''}`} />
      </button>
    </div>
  )
}

export default function App() {
  const [theme, setTheme] = useState('dark')
  const [log, setLog] = useState('Nothing yet')
  const [prefs, setPrefs] = useState(DEFAULTS)
  const [name, setName] = useState('Harbour Lights redesign')
  const [draft, setDraft] = useState(name)
  const [error, setError] = useState('')

  const remove = useDisclosure()
  const rename = useDisclosure()
  const terms = useDisclosure()
  const plan = useDisclosure()
  const settings = useDisclosure()
  const reset = useDisclosure()
  const nav = useDisclosure()
  const share = useDisclosure()

  const cancelRef = useRef(null)
  const nameRef = useRef(null)

  const done = (disclosure, message) => {
    setLog(message)
    disclosure.onClose()
  }

  const submitRename = (event) => {
    event.preventDefault()
    if (!draft.trim()) {
      setError('Enter a project name.')
      nameRef.current?.focus()
      return
    }
    setName(draft.trim())
    done(rename, `Renamed to "${draft.trim()}"`)
  }

  return (
    <div data-theme={theme} className="min-h-dvh bg-ink text-mist transition-colors duration-500">
      <main className="mx-auto w-full max-w-2xl px-6 pt-16 pb-24 sm:pt-24">
        <h1 className="text-4xl font-extralight tracking-tight sm:text-5xl">Modal and drawer</h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed font-light text-sage">
          Dialogs that trap focus, close with Esc, and turn into swipeable sheets on phones.
        </p>

        <p role="status" className="mt-8 text-sm font-light text-sage">
          Last action: <span className="text-brass">{log}</span>
        </p>

        <div className="mt-6">
          <Group title="Modal">
            <Trigger onClick={remove.onOpen}>Confirm a delete</Trigger>
            <Trigger onClick={() => { setDraft(name); setError(''); rename.onOpen() }}>Form with validation</Trigger>
            <Trigger onClick={terms.onOpen}>Long content</Trigger>
            <Trigger onClick={plan.onOpen}>Cannot be dismissed</Trigger>
          </Group>

          <Group title="Drawer">
            <Trigger onClick={settings.onOpen}>Right drawer</Trigger>
            <Trigger onClick={nav.onOpen}>Left drawer</Trigger>
            <Trigger onClick={share.onOpen}>Bottom sheet</Trigger>
          </Group>

          <Group title="Theme">
            {['dark', 'light'].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === theme}
                onClick={() => setTheme(value)}
                className="cursor-pointer rounded-full border border-mist/15 px-4 py-2.5 text-sm font-light text-mist/70 transition-colors hover:text-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass aria-pressed:border-brass/70 aria-pressed:text-brass"
              >
                {value}
              </button>
            ))}
          </Group>
        </div>
      </main>

      {/* Confirm: focus starts on the safe choice */}
      <Modal
        {...remove}
        theme={theme}
        size="sm"
        title="Delete this project?"
        description={`"${name}" and its 14 files will be removed. This can't be undone.`}
        initialFocus={cancelRef}
        footer={
          <>
            <button ref={cancelRef} type="button" className="dlg-btn" onClick={remove.onClose}>Cancel</button>
            <button type="button" className="dlg-btn dlg-btn--danger" onClick={() => done(remove, 'Project deleted')}>Delete project</button>
          </>
        }
      >
        <p className="m-0 text-[0.9375rem] text-sage">Members will lose access immediately. Files stay in the trash for 30 days.</p>
      </Modal>

      {/* Form: focus starts in the input */}
      <Modal
        {...rename}
        theme={theme}
        size="sm"
        title="Rename project"
        description="Pick a name your team will recognise."
        initialFocus={nameRef}
        footer={
          <>
            <button type="button" className="dlg-btn" onClick={rename.onClose}>Cancel</button>
            <button type="submit" form="rename-form" className="dlg-btn dlg-btn--primary">Save name</button>
          </>
        }
      >
        <form id="rename-form" onSubmit={submitRename} noValidate>
          <label htmlFor="project-name" className="mb-2 block text-sm font-normal">Project name</label>
          <input
            ref={nameRef}
            id="project-name"
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setError('') }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'project-name-error' : undefined}
            className="w-full rounded-xl border border-current/20 bg-transparent px-4 py-3 text-base font-light outline-none transition-colors focus:border-brass aria-invalid:border-[#ee9391]"
          />
          {error && <p id="project-name-error" className="mt-2 mb-0 text-sm text-[#ee9391]">{error}</p>}
        </form>
      </Modal>

      <Modal
        {...terms}
        theme={theme}
        size="lg"
        title="Workspace terms"
        description="Last updated 12 November."
        footer={
          <>
            <button type="button" className="dlg-btn" onClick={() => done(terms, 'Terms declined')}>Decline</button>
            <button type="button" className="dlg-btn dlg-btn--primary" onClick={() => done(terms, 'Terms accepted')}>Accept terms</button>
          </>
        }
      >
        {TERMS.map((paragraph) => <p key={paragraph} className="mt-0 mb-4">{paragraph}</p>)}
      </Modal>

      <Modal
        {...plan}
        theme={theme}
        size="sm"
        dismissible={false}
        title="Choose a plan to continue"
        description="Your trial has ended. Pick a plan to keep your projects."
        footer={
          <>
            <button type="button" className="dlg-btn" onClick={() => done(plan, 'Continued on Free')}>Stay on Free</button>
            <button type="button" className="dlg-btn dlg-btn--primary" onClick={() => done(plan, 'Upgraded to Team')}>Upgrade to Team</button>
          </>
        }
      >
        <p className="m-0 text-[0.9375rem] text-sage">Esc and clicking outside are turned off, so you need to pick one.</p>
      </Modal>

      <Drawer
        {...settings}
        theme={theme}
        title="Preferences"
        description="Changes apply to this workspace."
        footer={
          <>
            <button type="button" className="dlg-btn" onClick={reset.onOpen}>Reset to defaults</button>
            <button type="button" className="dlg-btn dlg-btn--primary" onClick={() => done(settings, 'Preferences saved')}>Save</button>
          </>
        }
      >
        <Switch label="Email summaries" hint="A weekly digest of activity." checked={prefs.emails} onChange={(emails) => setPrefs({ ...prefs, emails })} />
        <Switch label="Compact layout" hint="Show more rows on each screen." checked={prefs.compact} onChange={(compact) => setPrefs({ ...prefs, compact })} />
        <Switch label="Show activity" hint="Display recent changes in the sidebar." checked={prefs.activity} onChange={(activity) => setPrefs({ ...prefs, activity })} />
        <p className="mt-6 mb-3 text-sm font-normal">Default view</p>
        <div className="flex gap-2">
          {['List', 'Grid', 'Board'].map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={prefs.view === view}
              onClick={() => setPrefs({ ...prefs, view })}
              className="cursor-pointer rounded-full border border-current/20 px-4 py-2 text-sm font-light transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glass aria-pressed:border-brass aria-pressed:text-brass"
            >
              {view}
            </button>
          ))}
        </div>
      </Drawer>

      {/* Opens above the drawer. Esc closes only the top dialog. */}
      <Modal
        {...reset}
        theme={theme}
        size="sm"
        title="Reset preferences?"
        description="All preferences return to their defaults."
        footer={
          <>
            <button type="button" className="dlg-btn" onClick={reset.onClose}>Keep my settings</button>
            <button type="button" className="dlg-btn dlg-btn--primary" onClick={() => { setPrefs(DEFAULTS); done(reset, 'Preferences reset') }}>Reset</button>
          </>
        }
      />

      <Drawer {...nav} theme={theme} side="left" size="sm" title="Navigate">
        <ul className="m-0 list-none p-0">
          {NAV.map((item) => (
            <li key={item}>
              <button type="button" onClick={() => done(nav, `Opened ${item}`)} className="w-full cursor-pointer rounded-xl px-3 py-3 text-left text-base font-light text-inherit transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-glass">
                {item}
              </button>
            </li>
          ))}
        </ul>
      </Drawer>

      <Drawer {...share} theme={theme} side="bottom" title="Share project">
        <ul className="m-0 list-none p-0">
          {SHARE.map(([title, hint]) => (
            <li key={title}>
              <button type="button" onClick={() => done(share, title)} className="w-full cursor-pointer rounded-xl px-3 py-3 text-left text-inherit transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-glass">
                <span className="block text-base leading-6 font-normal">{title}</span>
                <span className="block text-sm leading-5 font-light opacity-60">{hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </Drawer>
    </div>
  )
}
