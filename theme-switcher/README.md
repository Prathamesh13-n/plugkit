# Theme switcher

Light, dark or system theme for any React app. The choice is remembered, the page never flashes the wrong colours when it loads, and a change spreads out as a circle from the button that was pressed.

No libraries beyond React. Plain CSS.

## Try it

```bash
npm install
npm run dev
```

## Add it to your project

1. Copy `src/theme/` into your project.
2. Copy the small `<script>` from the `<head>` of `index.html` into your own `index.html`. This is what stops the flash on reload. (For a server-rendered framework, use `getInitScript()` from `src/theme/initScript.js` instead.)
3. Wrap your app and drop in a control:

```jsx
import { ThemeProvider, ThemeSwitch, ThemeToggle } from './theme'

<ThemeProvider>
  <App />
  <ThemeSwitch />   {/* Light / System / Dark */}
  <ThemeToggle />   {/* one button, sun and moon */}
</ThemeProvider>
```

4. Style your page with the tokens in `theme.css`, or with your own selectors on `[data-theme="dark"]`.

## Read or change the theme in code

```jsx
import { useTheme } from './theme'

const { theme, resolvedTheme, setTheme, toggle } = useTheme()

theme          // "light" | "dark" | "system"  what the person chose
resolvedTheme  // "light" | "dark"             what is on screen
setTheme('dark', { origin: buttonElement })     // origin is where the reveal starts
toggle(buttonElement)
```

## Options

`<ThemeProvider>`

| Prop | Default | What it does |
|---|---|---|
| `defaultTheme` | `"system"` | Used until the person chooses |
| `storageKey` | `"plugkit-theme"` | Where the choice is saved. Keep it the same in the `<head>` script |
| `attribute` | `"data-theme"` | Use `"class"` to put `light` or `dark` on `<html>` (for Tailwind's `dark:` variant, set `darkMode: 'class'` style selectors) |
| `animate` | `true` | Circular reveal on change |

`<ThemeSwitch showLabels />` shows words beside the icons.

## Good to know

- Follows the device live when set to System.
- Other open tabs update when the theme changes in one.
- With reduced motion turned on, the theme changes instantly.
- Browsers without View Transitions get a short colour fade instead.
- If storage is blocked, the choice still works for that visit.
- Sets `color-scheme`, so scrollbars and form controls match.
