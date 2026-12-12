# Tabs and accordion

Two small components for organising content.

- **Tabs**: a line or pill indicator that glides between tabs, in horizontal or vertical layout.
- **Accordion**: sections that open and close smoothly, one at a time or many.

Both are built for the keyboard and screen readers. No libraries beyond React. Plain CSS. Colours follow the text colour around them, so they work on any background.

## Try it

```bash
npm install
npm run dev
```

## Add it to your project

Copy `src/tabs/` into your project, then:

```jsx
import { Tabs, TabList, Tab, TabPanel, Accordion, AccordionItem } from './tabs'

<Tabs defaultValue="overview">
  <TabList label="Project sections">
    <Tab value="overview">Overview</Tab>
    <Tab value="activity">Activity</Tab>
  </TabList>
  <TabPanel value="overview">...</TabPanel>
  <TabPanel value="activity">...</TabPanel>
</Tabs>

<Accordion type="single" defaultValue="export">
  <AccordionItem value="export" title="Can I export my data?">
    Yes, from Settings.
  </AccordionItem>
</Accordion>
```

Tab values are strings. Each `<Tab value>` needs a `<TabPanel>` with the same value.

## Tabs options

`<Tabs>`

| Prop | Default | What it does |
|---|---|---|
| `defaultValue` | first enabled tab | Starting tab |
| `value`, `onValueChange` | | Control the tab from outside |
| `orientation` | `"horizontal"` | `"vertical"` puts the tabs in a column |
| `activation` | `"auto"` | `"manual"`: arrow keys move focus, Enter or Space opens |
| `keepMounted` | `false` | Keep hidden panels in the page so their state survives |

`<TabList label variant>`: `label` is the accessible name (required). `variant` is `"line"` or `"pill"`.

`<Tab disabled>` is skipped by the arrow keys.

## Accordion options

`<Accordion>`

| Prop | Default | What it does |
|---|---|---|
| `type` | `"single"` | `"multiple"` lets any number stay open |
| `defaultValue` | none | A string for single, an array for multiple |
| `value`, `onValueChange` | | Control it from outside |
| `collapsible` | `true` | Single only: allow closing the open item |
| `headingLevel` | `3` | `2` to `6`, to fit your page's heading order |

`<AccordionItem value title disabled>`

## Keyboard

| Key | Tabs | Accordion |
|---|---|---|
| Arrow keys | Move between tabs (left and right, or up and down when vertical) | Up and down between headings |
| Home / End | First or last | First or last |
| Enter / Space | Open the focused tab (manual mode) | Open or close |

## Change the look

The variables at the top of `tabs.css`:

```css
--tabs-line     /* borders */
--tabs-accent   /* the line indicator */
--tabs-pill     /* the pill indicator */
```

## Good to know

- The indicator re-measures when the window resizes or a font loads.
- Closed accordion content is `inert`, so it can't be tabbed into or read out.
- With reduced motion turned on, nothing animates.
