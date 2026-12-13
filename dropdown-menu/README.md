# Dropdown menu

The menu behind an "Account" or "More" button. Opens under the button, flips upward when there is no room, and works fully from the keyboard.

No libraries beyond React. Plain CSS.

## Try it

```bash
npm install
npm run dev
```

## Add it to your project

Copy `src/menu/` into your project, then:

```jsx
import { Menu, MenuButton, MenuList, MenuItem, MenuSeparator } from './menu'

<Menu>
  <MenuButton>Actions</MenuButton>
  <MenuList>
    <MenuItem onSelect={duplicate}>Duplicate</MenuItem>
    <MenuItem onSelect={rename}>Rename</MenuItem>
    <MenuSeparator />
    <MenuItem danger onSelect={remove}>Delete</MenuItem>
  </MenuList>
</Menu>
```

## Parts

| Part | What it is |
|---|---|
| `Menu` | Wraps the button and the list. Optional `open` and `onOpenChange` to control it |
| `MenuButton` | The button. Takes any button props, such as `aria-label` |
| `MenuList` | The popup. Props: `align` (`"start"` or `"end"`), `side` (`"bottom"` or `"top"`), `theme` (`"dark"` or `"light"`), `label` |
| `MenuItem` | One action. Props: `onSelect`, `disabled`, `danger`, `icon`, `shortcut`, `closeOnSelect` |
| `MenuCheckboxItem` | A tick. Props: `checked`, `onCheckedChange`. Stays open when chosen |
| `MenuRadioGroup` + `MenuRadioItem` | One choice from several. Props: `value`, `onValueChange` on the group |
| `MenuSeparator`, `MenuLabel` | A divider and a small heading |

`shortcut` only displays text. Bind the real keys yourself.

## Keyboard

| Key | What it does |
|---|---|
| Arrow Down or Arrow Up on the button | Open, on the first or last item |
| Arrow keys, Home, End | Move between items. Disabled ones are skipped |
| Type letters | Jump to an item that starts with them. Repeat a letter to step through matches |
| Enter or Space | Choose the item |
| Escape | Close and return focus to the button |
| Tab | Close |

## Good to know

- The list is added at the end of `<body>`, so a card with `overflow: hidden` cannot cut it off.
- It stays attached to the button when the page scrolls or the window resizes.
- A tall list scrolls inside itself when the screen is short.
- `onSelect` runs just after the menu has closed, so it can safely open a dialog.
- Because the list sits outside your page, it has its own colours. Change them at the top of `menu.css`, or pass `theme="light"`.
- With reduced motion turned on, nothing animates.
