/** The kit's logic, with no Vue in it: colour maths, checks, fixes and the token file. */

// ---------- Contrast, exactly as WCAG 2.2 defines it ----------
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
export const isHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s)
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

export function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map(linear) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
/** Rounded down, so 4.49 never shows as 4.5. */
export const ratioText = (n: number) => `${(Math.floor(n * 10 + 1e-9) / 10).toFixed(1)}:1`

// ---------- OKLCH, used to measure how different two colours look ----------
// https://bottosson.github.io/posts/oklab/
type Lab = [number, number, number]
export function toLab(hex: string): Lab {
  const [r, g, b] = rgb(hex).map(linear) as Lab
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
/** Red, green and blue as amounts of light, before they become a colour code. */
function toLight(L: number, A: number, B: number): Lab {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
const toHex = (light: Lab) => `#${light.map((c) => {
  const x = Math.min(1, Math.max(0, c))
  const v = x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055
  return Math.round(v * 255).toString(16).padStart(2, '0')
}).join('')}`
const canShow = (light: Lab) => light.every((c) => c >= -0.001 && c <= 1.001)
export const difference = (a: string, b: string) => {
  const [x, y] = [toLab(a), toLab(b)]
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}

/**
 * "Fix it": the closest colour of the same hue that reaches `need` against `other`.
 * It tries every lightness with less and less colour, and keeps the one that looks most like the original.
 */
export function closestPassing(hex: string, other: string, need: number): string {
  if (contrast(hex, other) >= need) return hex.toLowerCase()
  const [L, A, B] = toLab(hex)
  const colour = Math.hypot(A, B)
  const target = luminance(other)
  // Black or white, whichever is stronger, is the safety net
  let best = strongest(other)
  let gap = difference(hex, best)
  // Start at the original lightness and walk outwards, so the search can stop as soon as nothing nearer is left
  for (let i = 0; i / 500 < gap; i++) {
    for (const light of i ? [L - i / 500, L + i / 500] : [L]) {
      if (light < 0 || light > 1) continue
      for (let k = 40; k >= 0; k--) {
        const d = Math.hypot(light - L, colour * (1 - k / 40))
        if (d >= gap) break
        const c = toLight(light, (A * k) / 40, (B * k) / 40)
        const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
        // A quick estimate first. The real check below uses the exact colour code people will see.
        if ((Math.max(y, target) + 0.05) / (Math.min(y, target) + 0.05) < need * 0.98 || !canShow(c)) continue
        const code = toHex(c)
        if (contrast(code, other) >= need) { best = code; gap = d; break }
      }
    }
  }
  return best
}
/** Black or white, whichever reads better. One of them always reaches at least 4.58:1. */
export const strongest = (on: string) => (contrast('#ffffff', on) >= contrast('#000000', on) ? '#ffffff' : '#000000')

// ---------- The theme: what a visitor can change ----------
export type Page = 'white' | 'warm' | 'dark'
export type Font = 'story' | 'loud' | 'plain'
export type ColourToken = 'button' | 'link' | 'selected' | 'focus'
export interface Theme {
  brand: string
  /** The colour of the words on buttons */
  onButton: 'white' | 'black'
  page: Page
  font: Font
  /** Corner radius in px */
  round: number
  /** Height of every control in px */
  size: number
  /** Colours the kit moved away from the brand, one token at a time */
  fixed: Partial<Record<ColourToken, string>>
}

export const pages: Record<Page, { label: string; page: string; raised: string; ink: string; soft: string; border: string; error: string }> = {
  white: { label: 'White', page: '#ffffff', raised: '#f3f3f5', ink: '#17161a', soft: '#5a5961', border: '#7b7a83', error: '#b3141d' },
  warm: { label: 'Cream', page: '#fbf5e6', raised: '#f2e9d3', ink: '#2a2117', soft: '#665a49', border: '#84765f', error: '#a81c14' },
  dark: { label: 'Dark', page: '#141416', raised: '#232327', ink: '#f7f7f5', soft: '#b4b3ba', border: '#85848d', error: '#ff9d92' },
}
export const fonts: Record<Font, { label: string; head: string; text: string; weight: number; scale: number }> = {
  story: { label: 'Young Serif + Karla', head: 'Young Serif', text: 'Karla Variable', weight: 400, scale: 1 },
  loud: { label: 'Dela Gothic + Outfit', head: 'Dela Gothic One', text: 'Outfit Variable', weight: 400, scale: 0.92 },
  plain: { label: 'IBM Plex Sans', head: 'IBM Plex Sans Variable', text: 'IBM Plex Sans Variable', weight: 600, scale: 1 },
}

export interface Tokens {
  brand: string; onBrand: string
  button: string; onButton: string
  link: string; selected: string; onSelected: string; focus: string
  page: string; raised: string; ink: string; soft: string; border: string; error: string
  round: number; size: number; gap: number
  head: string; text: string
}
/** Theme in, named values out. Components only ever read these. */
export function tokensOf(t: Theme): Tokens {
  const p = pages[t.page]
  const f = fonts[t.font]
  const pick = (k: ColourToken) => t.fixed[k] ?? t.brand
  return {
    brand: t.brand, onBrand: strongest(t.brand),
    button: pick('button'), onButton: t.onButton === 'white' ? '#ffffff' : '#000000',
    link: pick('link'), selected: pick('selected'), onSelected: strongest(pick('selected')), focus: pick('focus'),
    page: p.page, raised: p.raised, ink: p.ink, soft: p.soft, border: p.border, error: p.error,
    round: t.round, size: t.size, gap: Math.round(8 + t.size * 0.2),
    head: f.head, text: f.text,
  }
}

// ---------- The checks ----------
export const SMALLEST = 24 // WCAG 2.2, 2.5.8 Target Size (Minimum), level AA
export const COMFY = 44 // WCAG 2.2, 2.5.5 Target Size (Enhanced), level AAA
export interface Check {
  id: string
  name: string
  /** pass, advice (allowed, but could be kinder) or fail */
  state: 'pass' | 'advice' | 'fail'
  value: string
  need: string
  note: string
  token?: ColourToken | 'size'
}

const hues: [number, string][] = [[20, 'pink'], [45, 'red'], [75, 'orange'], [118, 'yellow'], [170, 'green'], [215, 'teal'], [275, 'blue'], [320, 'purple'], [360, 'pink']]
/** A plain name, so a note can say "this yellow" instead of a code. */
export function colourName(hex: string) {
  const [L, A, B] = toLab(hex)
  if (L < 0.12) return 'black'
  if (L > 0.985) return 'white'
  if (Math.hypot(A, B) < 0.025) return 'grey'
  const h = ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360
  return hues.find(([end]) => h < end)![1]
}
const onPage: Record<Page, string> = { white: 'a white page', warm: 'a cream page', dark: 'a dark page' }

/** `smallest` is the smallest control measured on screen. Before the page loads, the size token stands in for it. */
export function runChecks(theme: Theme, smallest = theme.size): Check[] {
  const t = tokensOf(theme)
  const where = onPage[theme.page]
  const colour = (id: string, name: string, a: string, b: string, need: number, bad: string, token?: ColourToken): Check => {
    const r = contrast(a, b)
    const ok = r >= need
    const figures = `${ratioText(r)}, needs ${need}:1`
    return { id, name, token, state: ok ? 'pass' : 'fail', value: ratioText(r), need: `${need}:1`, note: ok ? `${name}: ${figures}` : `${bad} (${figures}).` }
  }
  const words = theme.onButton === 'white' ? 'White' : 'Black'
  const px = Math.round(smallest)
  const size: Check = {
    id: 'size', name: 'Smallest control', token: 'size', value: `${px} px`, need: `${SMALLEST} px`,
    state: px < SMALLEST ? 'fail' : px < COMFY ? 'advice' : 'pass',
    note: px < SMALLEST
      ? `The smallest control is too small to hit easily (${px} px, needs ${SMALLEST} px).`
      : px < COMFY ? `Controls of ${px} px are allowed, but thumbs prefer ${COMFY} px.` : `Smallest control: ${px} px, needs ${SMALLEST} px`,
  }
  return [
    colour('button', 'Words on buttons', t.onButton, t.button, 4.5, `${words} text on this ${colourName(t.button)} is hard to read`, 'button'),
    colour('link', 'Links', t.link, t.page, 4.5, `Links in this ${colourName(t.link)} are hard to read on ${where}`, 'link'),
    colour('selected', 'Ticks and selected options', t.selected, t.page, 3, `Selected options in this ${colourName(t.selected)} are hard to spot on ${where}`, 'selected'),
    colour('focus', 'Keyboard focus ring', t.focus, t.page, 3, `Keyboard users can lose the ${colourName(t.focus)} focus ring on ${where}`, 'focus'),
    size,
    colour('ink', 'Main text', t.ink, t.page, 4.5, 'Main text is hard to read'),
    colour('soft', 'Help text', t.soft, t.raised, 4.5, 'Help text is hard to read'),
    colour('error', 'Error messages', t.error, t.page, 4.5, 'Error messages are hard to read'),
    colour('border', 'Field outlines', t.border, t.page, 3, 'Field outlines are hard to see'),
    colour('header', 'Shop name', t.onBrand, t.brand, 4.5, 'The shop name is hard to read'),
  ]
}

/**
 * What a fix would do, without doing it.
 * For a button the words change first, so the brand colour can stay. Black or white always works (see `strongest`).
 * `keepWords` moves the button colour instead, for brands that insist on their text colour.
 */
export function fixFor(theme: Theme, id: string, keepWords = false): { patch: Partial<Theme>; said: string; from?: string; to?: string } | null {
  const t = tokensOf(theme)
  if (id === 'size') return { patch: { size: COMFY }, said: `Controls are now ${COMFY} px high.` }
  if (id === 'button' && !keepWords) {
    const to = strongest(t.button)
    const word = to === '#ffffff' ? 'white' : 'black'
    return { patch: { onButton: word }, said: `Button text is now ${word}, and the colour stays. Now ${ratioText(contrast(to, t.button))}.`, from: t.onButton, to }
  }
  const jobs: Record<string, [ColourToken, string, number, string]> = {
    button: ['button', t.onButton, 4.5, 'Button colour'],
    link: ['link', t.page, 4.5, 'Link colour'],
    selected: ['selected', t.page, 3, 'Selected colour'],
    focus: ['focus', t.page, 3, 'Focus ring'],
  }
  const job = jobs[id]
  if (!job) return null
  const [token, other, need, name] = job
  const from = t[token]
  const to = closestPassing(from, other, need)
  return { patch: { fixed: { ...theme.fixed, [token]: to } }, said: `${name} moved from ${from} to ${to}. Now ${ratioText(contrast(to, other))}.`, from, to }
}

// ---------- The token file ----------
/** W3C design tokens format. In Penpot, the first level becomes the name of the token set. */
export function tokenFile(theme: Theme, name: string) {
  const t = tokensOf(theme)
  const col = (v: string, d: string) => ({ $value: v, $type: 'color', $description: d })
  // A semantic colour points at the brand until a fix gives it its own value
  const own = (k: ColourToken, d: string) => col(theme.fixed[k] && theme.fixed[k] !== theme.brand ? theme.fixed[k]! : '{colour.brand}', d)
  return {
    [name]: {
      colour: {
        brand: col(t.brand, 'The brand colour, as chosen'),
        'on-brand': col(t.onBrand, 'Text on the brand colour'),
        button: own('button', 'Main button'),
        'on-button': col(t.onButton, 'Words on the main button'),
        link: own('link', 'Links'),
        selected: own('selected', 'Ticks and selected options'),
        'on-selected': col(t.onSelected, 'The tick itself'),
        focus: own('focus', 'Keyboard focus ring'),
        page: col(t.page, 'Page background'),
        raised: col(t.raised, 'Order summary background'),
        text: col(t.ink, 'Main text'),
        'text-soft': col(t.soft, 'Help text'),
        outline: col(t.border, 'Field outlines'),
        error: col(t.error, 'Error text and outlines'),
      },
      radius: { control: { $value: `${t.round}px`, $type: 'borderRadius', $description: 'Buttons and fields' } },
      size: { control: { $value: `${t.size}px`, $type: 'sizing', $description: 'Height of every control' } },
      space: { gap: { $value: `${t.gap}px`, $type: 'spacing', $description: 'Space between fields' } },
      font: {
        heading: { $value: [t.head.replace(' Variable', '')], $type: 'fontFamilies', $description: 'Headings and buttons' },
        body: { $value: [t.text.replace(' Variable', '')], $type: 'fontFamilies', $description: 'Everything else' },
      },
    },
  }
}

// ---------- Three brands that share nothing except the kit ----------
export interface Brand { id: string; name: string; kind: string; theme: Theme; item: string; detail: string; price: number; swatch: string }
export const brands: Brand[] = [
  { id: 'books', name: 'Slow Shelf', kind: 'Calm bookshop', item: 'The Long Way Home', detail: 'Paperback', price: 18, swatch: '#2f5d4a',
    theme: { brand: '#2f5d4a', onButton: 'white', page: 'warm', font: 'story', round: 6, size: 48, fixed: {} } },
  { id: 'shoes', name: 'Stompbox', kind: 'Loud sneakers', item: 'Stomp 90 High', detail: 'Size 41, lime', price: 129, swatch: '#c4f000',
    theme: { brand: '#c4f000', onButton: 'black', page: 'dark', font: 'loud', round: 30, size: 56, fixed: {} } },
  { id: 'bank', name: 'Norrbank', kind: 'Serious bank', item: 'Metal debit card', detail: 'Replacement card', price: 25, swatch: '#173a7a',
    theme: { brand: '#173a7a', onButton: 'white', page: 'white', font: 'plain', round: 0, size: 44, fixed: {} } },
]
