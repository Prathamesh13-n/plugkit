// Small, dependency-free search. Every word of the query must match.
// Scores: prefix > start of a word > anywhere > letters in order (fuzzy).

const BOUNDARY = /[\s\-_/.:]/

function matchText(text, token, allowFuzzy) {
  const lower = text.toLowerCase()

  const index = lower.indexOf(token)
  if (index !== -1) {
    const atWordStart = index === 0 || BOUNDARY.test(lower[index - 1])
    const score = index === 0 ? 100 : atWordStart ? 80 : 60 - Math.min(index, 20) / 2
    return { score, ranges: [[index, index + token.length]] }
  }

  if (!allowFuzzy || token.length < 2) return null

  // Letters appear in order, with gaps: "gtp" finds "Go to projects".
  const hits = []
  let from = 0
  for (const letter of token) {
    const found = lower.indexOf(letter, from)
    if (found === -1) return null
    hits.push(found)
    from = found + 1
  }

  let score = 30
  hits.forEach((hit, position) => {
    if (position > 0 && hit === hits[position - 1] + 1) score += 3
    if (hit === 0 || BOUNDARY.test(lower[hit - 1])) score += 4
    if (position > 0) score -= Math.min(hit - hits[position - 1] - 1, 5) * 0.5
  })
  return { score, ranges: hits.map((hit) => [hit, hit + 1]) }
}

function mergeRanges(ranges) {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  return merged
}

/** Returns [{ command, score, ranges }], best first. `ranges` mark the title. */
export function rank(commands, query) {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return commands.map((command) => ({ command, score: 0, ranges: [] }))

  const results = []
  for (const command of commands) {
    let total = 0
    let ranges = []
    let matchedAll = true

    for (const token of tokens) {
      const title = matchText(command.title, token, true)
      let score = title ? title.score + 10 : 0

      // Subtitle, keywords and section only match as plain text, and always
      // rank below a title match. The title keeps its highlight either way.
      for (const field of [command.subtitle, command.section, ...(command.keywords ?? [])]) {
        const match = field && matchText(field, token, false)
        if (match) score = Math.max(score, match.score * 0.7)
      }

      if (score === 0) {
        matchedAll = false
        break
      }
      total += score
      if (title) ranges = ranges.concat(title.ranges)
    }

    if (matchedAll) results.push({ command, score: total, ranges: mergeRanges(ranges) })
  }

  // Array.sort is stable, so ties keep the order you wrote the commands in.
  return results.sort((a, b) => b.score - a.score)
}

/** Splits `text` into [{ text, match }] using ranges from `rank`. */
export function split(text, ranges) {
  const parts = []
  let cursor = 0
  for (const [start, end] of ranges) {
    if (start > cursor) parts.push({ text: text.slice(cursor, start), match: false })
    parts.push({ text: text.slice(start, end), match: true })
    cursor = end
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false })
  return parts
}
