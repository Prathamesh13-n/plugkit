import { ThemeProvider, ThemeSwitch, ThemeToggle, useTheme } from './theme'
import './demo.css'

function Readout() {
  const { theme, resolvedTheme } = useTheme()
  return (
    <dl className="readout">
      <div><dt>Chosen</dt><dd data-testid="chosen">{theme}</dd></div>
      <div><dt>On screen</dt><dd data-testid="resolved">{resolvedTheme}</dd></div>
    </dl>
  )
}

function Demo() {
  return (
    <main className="page">
      <header className="top">
        <span className="mark">plugkit / theme switcher</span>
        <ThemeToggle />
      </header>

      <section className="intro">
        <h1>Light, dark, or whatever your device says.</h1>
        <p>
          The choice is remembered, the page never flashes the wrong colours on reload,
          and a change spreads out from the button you pressed.
        </p>
      </section>

      <section className="panel">
        <h2>Switch</h2>
        <p className="hint">Three choices. Use the arrow keys once it has focus.</p>
        <div className="row">
          <ThemeSwitch />
          <ThemeSwitch showLabels />
        </div>
        <Readout />
      </section>

      <section className="panel">
        <h2>Sample content</h2>
        <p className="hint">Everything here reads the same colour tokens.</p>
        <div className="grid">
          <article className="card">
            <h3>Invoice 0412</h3>
            <p>Due on the 18th. Paid by bank transfer.</p>
            <button className="primary" type="button">Open</button>
          </article>
          <article className="card">
            <h3>Release notes</h3>
            <p>Small fixes, and a quieter settings page.</p>
            <button className="ghost" type="button">Read</button>
          </article>
          <form className="card" onSubmit={(event) => event.preventDefault()}>
            <h3>Email</h3>
            <input type="email" placeholder="you@example.com" aria-label="Email" />
            <select aria-label="Plan" defaultValue="team">
              <option value="solo">Solo</option>
              <option value="team">Team</option>
            </select>
          </form>
        </div>
      </section>
    </main>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <Demo />
    </ThemeProvider>
  )
}
