# Skeleton

Loading placeholders for React. The skeleton is one component, a few presets
and one stylesheet. No animation library, and no CSS framework needed.

- **Shimmer, pulse or still** animation
- **In step:** every skeleton shares one clock, so they sweep together even
  when they mount at different times
- **Presets:** text, avatar, card, list and table, plus a primitive for
  anything else
- **Boundary:** shows the skeleton while loading, then fades the content in
- **Accessible:** shapes are hidden from screen readers; the boundary
  announces a label and sets `aria-busy`
- Respects `prefers-reduced-motion`

## Run the demo

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

## Use it in your app

Copy `src/skeleton/` into your project.

```jsx
import { SkeletonBoundary, SkeletonCard } from './skeleton'

function Projects() {
  const { data, isLoading } = useProjects() // your data hook

  return (
    <SkeletonBoundary
      loading={isLoading}
      label="Loading projects"
      fallback={<SkeletonCard />}
    >
      {data.map((project) => <ProjectCard key={project.id} {...project} />)}
    </SkeletonBoundary>
  )
}
```

Give each part of the page its own boundary, so sections appear as soon as
their data arrives. Do not skeleton text that is already known, such as
headings.

## Components

| Component | Props |
|-----------|-------|
| `Skeleton` | `width`, `height` (number = px), `shape` (`rect`, `circle`, `pill`, `text`), `animation` |
| `SkeletonText` | `lines` (3), `lastLineWidth` ('62%'), `lineHeight` (12), `gap` (10) |
| `SkeletonAvatar` | `size` (44) |
| `SkeletonCard` | `image` (true), `lines` (2) |
| `SkeletonList` | `count` (4), `avatar` (true) |
| `SkeletonTable` | `rows` (5), `columns` (4) |
| `SkeletonBoundary` | `loading`, `fallback`, `label` ('Loading'), `animation`, `className` |

Build your own layout from `Skeleton`:

```jsx
<div className="flex items-center gap-4">
  <Skeleton shape="circle" width={56} height={56} />
  <Skeleton shape="text" height={16} width={180} />
</div>
```

## Avoid layout jumps

Match the skeleton to the loaded content: same width, same row heights. The
presets use fixed row heights (card title 22 px, text lines 20 px, list rows
64 px, table rows 52 px), so give your loaded content the same heights, or
build a custom skeleton with `Skeleton`.

## Styling

Set these on any ancestor:

```css
.my-section {
  --skeleton-base: rgb(255 255 255 / 0.06);
  --skeleton-highlight: rgb(120 200 255 / 0.2);
  --skeleton-border: rgb(255 255 255 / 0.1);
  --skeleton-radius: 10px;
  --skeleton-duration: 1800ms;
}
```

Inside an element with `data-theme="light"`, light colours apply.
`--skeleton-duration` only changes the sweep speed, so keep it at 1800ms to
stay in step with the sync logic, or change `DURATION` in `Skeleton.jsx` to
match.

## Choosing an animation

Set `animation="pulse"` or `"none"` on a boundary to affect everything in it,
or on a single `Skeleton`.
