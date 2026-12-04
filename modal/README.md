# Modal and drawer

Dialogs for React, built on the browser's native `<dialog>` element. No
animation library, and the dialogs need no CSS framework.

- **Modal:** centred dialog in three sizes
- **Drawer:** slides in from the right, left or bottom
- **Phones:** modals become bottom sheets you can swipe down
- **Accessible:** focus is trapped and the page behind is inert, Esc closes
  the top dialog, focus returns to the button that opened it, and title and
  description are announced
- **Stackable:** open a modal from a drawer; Esc closes only the top one
- **Scroll lock** without layout jump, dark and light themes, and
  reduced-motion support

## Run the demo

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

## Use it in your app

Copy `src/dialog/` into your project.

```jsx
import { Modal, useDisclosure } from './dialog'

function DeleteButton() {
  const dialog = useDisclosure()

  return (
    <>
      <button onClick={dialog.onOpen}>Delete</button>

      <Modal
        {...dialog}                       // open and onClose
        size="sm"
        title="Delete this project?"
        description="This can't be undone."
        footer={
          <>
            <button className="dlg-btn" onClick={dialog.onClose}>Cancel</button>
            <button className="dlg-btn dlg-btn--danger" onClick={handleDelete}>Delete</button>
          </>
        }
      />
    </>
  )
}
```

Without the hook: `<Modal open={isOpen} onClose={() => setIsOpen(false)} />`.

## Props

Shared by `Modal` and `Drawer`:

| Prop | Default | Purpose |
|------|---------|---------|
| `open` | required | Whether the dialog is shown |
| `onClose` | required | Called for Esc, backdrop click, the close button and swipe-down |
| `title` | none | Heading, also the accessible name |
| `description` | none | Supporting text, announced by screen readers |
| `label` | none | Accessible name when there is no `title` |
| `footer` | none | Usually buttons |
| `size` | `"md"` | `"sm"`, `"md"` or `"lg"` |
| `dismissible` | `true` | `false` blocks Esc and backdrop clicks, with a small nudge as feedback |
| `initialFocus` | first control | A ref, or a CSS selector inside the dialog |
| `theme` | `"dark"` | `"dark"` or `"light"` |

`Drawer` also takes `side`: `"right"` (default), `"left"` or `"bottom"`.

`useDisclosure(initial)` returns `{ open, onOpen, onClose, toggle }`.

## Choosing where focus starts

- **Confirmations, especially destructive ones:** focus the safe choice (Cancel).
- **Forms:** focus the first field.
- **Reading dialogs:** leave the default.

## Styling

Change colours, radius and shadow on `.dlg`:

```css
.dlg {
  --dlg-bg: #111;
  --dlg-accent: #5fd39a;
  --dlg-radius: 12px;
}
```

Available: `--dlg-bg`, `--dlg-fg`, `--dlg-muted`, `--dlg-border`,
`--dlg-accent`, `--dlg-danger`, `--dlg-dim`, `--dlg-shadow`, `--dlg-radius`.
The `.dlg-btn` classes are optional helpers for footer buttons.

## Notes

- Dialogs render in place and use the browser's top layer, so z-index does not
  matter.
- Keep `EXIT_MS` in `Dialog.jsx` equal to the exit animation length in
  `dialog.css` (260 ms).
- Needs a browser with `<dialog>` support: Chrome 37+, Safari 15.4+, Firefox 98+.
