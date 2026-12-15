import slug from 'slug'

// The UI is English, but dates and numbers follow the visitor's regional
// conventions: a German browser gets en-DE (24-hour time, day-month order).
let cachedLocale
const locale = () => {
  if (cachedLocale) return cachedLocale
  cachedLocale = 'en'
  if (typeof navigator === 'undefined') return cachedLocale
  try {
    const { language, region } = new Intl.Locale(navigator.language).maximize()
    const candidate =
      language === 'en' ? navigator.language : region ? `en-${region}` : 'en'
    if (Intl.DateTimeFormat.supportedLocalesOf(candidate).length)
      cachedLocale = candidate
  } catch {
    // Unknown tag: keep plain English.
  }
  return cachedLocale
}

const UNITS = [
  ['year', 365 * 86400],
  ['month', 30 * 86400],
  ['week', 7 * 86400],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60]
]

export const timeAgo = (iso) => {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  const unit = UNITS.find(([, size]) => Math.abs(seconds) >= size)
  if (!unit) return 'just now'
  return new Intl.RelativeTimeFormat(locale(), { numeric: 'always' }).format(
    Math.round(seconds / unit[1]),
    unit[0]
  )
}

export const fullDate = (iso) =>
  new Intl.DateTimeFormat(locale(), {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(iso))

export const monthYear = (iso) =>
  new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(
    new Date(iso)
  )

export const formatNumber = (n) => new Intl.NumberFormat(locale()).format(n)

export const compact = (n) =>
  new Intl.NumberFormat(locale(), {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(n)

export const plural = (n, word, many = word + 's') =>
  `${formatNumber(n)} ${n === 1 ? word : many}`

export const questionHref = ({ id, title }) => `/questions/${id}-${slug(title)}`

export function excerpt(markdown, max = 220) {
  const text = markdown
    .replace(/(```|~~~)[\s\S]*?\1/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/^\s*([-*>]|\d+\.)\s+/gm, '')
    .replace(/(\*\*|__|\*|_)(\S[^*_]*?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return text
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

// Per-user totals for the users pages, built from the question list.
export function userStats(questions) {
  const stats = new Map()
  const entry = (author) => {
    if (!stats.has(author.username)) {
      stats.set(author.username, {
        questions: 0,
        answers: 0,
        score: 0,
        tags: new Map()
      })
    }
    return stats.get(author.username)
  }
  const addTags = (s, tags) =>
    tags.forEach((t) => s.tags.set(t, (s.tags.get(t) ?? 0) + 1))

  for (const q of questions) {
    const asker = entry(q.author)
    asker.questions += 1
    asker.score += q.score
    addTags(asker, q.tags)
    for (const a of q.answers) {
      const answerer = entry(a.author)
      answerer.answers += 1
      answerer.score += a.score
      addTags(answerer, q.tags)
    }
  }

  for (const s of stats.values()) {
    s.topTags = [...s.tags].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }
  return stats
}

export const parseQuestionSlug = (value) => ({
  questionId: value.split('-')[0],
  title: value
    .slice(value.indexOf('-') + 1)
    .split('-')
    .join(' ')
})
