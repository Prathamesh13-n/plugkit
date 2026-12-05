# Command palette

A `Ctrl+K` search box for React that finds and runs actions. No animation
library, and no CSS framework needed.

- **Fast search:** every word must match, with fuzzy matching ("gtp" finds
  "Go to projects"), keywords, and highlighted matches
- **Keyboard first:** arrow keys, Enter, Esc, and Backspace to go back
- **Second pages:** a command can open its own list of choices
- **Recent:** recently used commands appear first when the box is empty
- **Accessible:** built as an ARIA combobox on the native `<dialog>` element;
  screen readers hear the number of results
- **Ctrl+K or Command+K** hotkey, scroll lock, dark and light themes, and
  reduced-motion support

## Run the demo

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

## Use it in your app

Copy `src/palette/` into your project.

```jsx
import { CommandPalette, useCommandPalette } from './palette'

const commands = [
  { id: 'projects', section: 'Navigate', title: 'Go to Projects', onSelect: () => navigate('/projects') },
  { id: 'new', section: 'Projects', title: 'Create new project', keywords: ['add'], onSelect: createProject },
]

function App() {
  const palette = useCommandPalette()      // Ctrl+K or Command+K opens it

  return (
    <>
      <button onClick={palette.onOpen}>Search</button>
      <CommandPalette {...palette} commands={commands} />
    </>
  )
}
```

## Commands

| Field | Purpose |
|-------|---------|
| `id` | Required and unique |
| `title` | Required. Matches are highlighted |
| `subtitle` | Smaller line under the title. Searchable |
| `section` | Heading the command is listed under. Searchable |
| `keywords` | Extra words that find it, such as `['logout']` for "Sign out" |
| `icon` | Any element, usually a small SVG |
| `shortcut` | Keys to display, such as `['Shift', 'D']`. Display only: bind the key yourself |
| `onSelect` | Runs after the palette has closed, so it can safely open a modal or move focus |
| `children` | An array of commands. Selecting opens them as a second page |
| `disabled` | Shown dimmed and skipped by the arrow keys |

## Props

| Prop | Default | Purpose |
|------|---------|---------|
| `open`, `onClose` | required | Spread the result of `useCommandPalette()` |
| `commands` | required | The list above |
| `placeholder` | `"Search commands"` | Also the accessible name of the input |
| `initialQuery` | `""` | Text typed in when it opens |
| `recent` | `true` | Show recently used commands first |
| `storageKey` | `"plugkit-palette-recent"` | Where recent commands are saved |
| `theme` | `"dark"` | `"dark"` or `"light"` |
| `label` | `"Command palette"` | Accessible name of the dialog |

`useCommandPalette({ hotkey })` returns `{ open, onOpen, onClose, toggle }`.
Pass `{ hotkey: false }` to bind the shortcut yourself. `modKey` is the label
to show for it: `⌘` on Apple devices, `Ctrl` elsewhere. `Kbd` renders a key.

## Keys

| Key | Action |
|-----|--------|
| Up / Down | Move through results, skipping disabled ones |
| Enter | Run the highlighted command |
| Backspace on an empty box | Go back from a second page |
| Esc | Close |

## Styling

```css
.cmd {
  --cmd-bg: #111;
  --cmd-accent: #5fd39a;
  --cmd-radius: 12px;
}
```

Available: `--cmd-bg`, `--cmd-fg`, `--cmd-muted`, `--cmd-border`,
`--cmd-accent`, `--cmd-dim`, `--cmd-shadow`, `--cmd-radius`.

## Notes

- Keep `EXIT_MS` in `CommandPalette.jsx` equal to the exit animation length in
  `palette.css` (200 ms).
- Recent commands are saved in `localStorage`. If it is blocked, they are kept
  for the current visit only.
- The search is built for lists of up to a few thousand commands.
- Needs a browser with `<dialog>` support: Chrome 37+, Safari 15.4+, Firefox 98+.
