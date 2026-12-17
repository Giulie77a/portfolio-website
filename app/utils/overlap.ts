/** Overlap: all the time and fairness rules, with no interface code, so they can be tested on their own. */
export type Mood = 'asleep' | 'waking' | 'working' | 'free' | 'winding'
export interface Teammate {
  id: string
  name: string
  city: string
  zone: string
  /** Working hours in minutes after midnight, local time. An end before the start means a night shift. */
  start: number
  end: number
  look: number
}
export interface Local { minutes: number; day: string; weekday: number }
export interface Cost { points: number; why: string; mood: Mood }

export const DAY = 1440
export const STEP = 15
export const MEETING = 60
const SLEEP = 8 * 60
const EDGE = 90 // minutes spent waking up, and winding down

/** The price list. A design opinion, not science. */
export const prices = { working: 0, free: 1, dayOff: 2, edge: 3, edgeDayOff: 4, asleep: 8 } as const

export const mod = (n: number, m = DAY) => ((n % m) + m) % m
export const clock = (min: number) => `${String(Math.floor(mod(min) / 60)).padStart(2, '0')}:${String(mod(min) % 60).padStart(2, '0')}`

const formats = new Map<string, Intl.DateTimeFormat>()
const offsets = new Map<string, number>()

/** Minutes ahead of UTC in a zone at one exact moment, from the browser's own time zone data. */
export function offsetAt(zone: string, utc: number) {
  const quarter = Math.floor(utc / 900_000)
  const key = `${zone}|${quarter}`
  const known = offsets.get(key)
  if (known !== undefined) return known
  let f = formats.get(zone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    formats.set(zone, f)
  }
  const at = quarter * 900_000
  const p: Record<string, number> = {}
  for (const part of f.formatToParts(at)) p[part.type] = Number(part.value)
  const offset = (Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!) - at) / 60_000
  if (offsets.size > 40_000) offsets.clear()
  offsets.set(key, offset)
  return offset
}

/** Clock time in a zone, turned into one exact moment. Times skipped by the spring clock change move forward. */
export function toUtc(day: string, minutes: number, zone: string) {
  const wall = Date.parse(`${day}T00:00:00Z`) + minutes * 60_000
  const first = wall - offsetAt(zone, wall) * 60_000
  return wall - offsetAt(zone, first) * 60_000
}

export function localAt(zone: string, utc: number): Local {
  const d = new Date(utc + offsetAt(zone, utc) * 60_000)
  return { minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), day: d.toISOString().slice(0, 10), weekday: d.getUTCDay() }
}

export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

/** Eight hours of sleep, placed opposite the middle of the working day, so night shifts work too. */
export function sleepOf(p: Pick<Teammate, 'start' | 'end'>) {
  const bed = mod(p.start + mod(p.end - p.start) / 2 + 10 * 60)
  return { bed, wake: mod(bed + SLEEP) }
}

export function moodAt(p: Pick<Teammate, 'start' | 'end'>, { minutes, weekday }: Pick<Local, 'minutes' | 'weekday'>): Mood {
  const { bed, wake } = sleepOf(p)
  // A night shift belongs to the day it started on
  const overnight = p.end < p.start && minutes < p.end
  const workday = overnight ? mod(weekday - 1, 7) : weekday
  if (workday !== 0 && workday !== 6 && mod(minutes - p.start) < mod(p.end - p.start)) return 'working'
  if (mod(minutes - bed) < SLEEP) return 'asleep'
  if (mod(minutes - wake) < EDGE) return 'waking'
  if (mod(bed - minutes) <= EDGE) return 'winding'
  return 'free'
}

/** What a one-hour meeting costs one person. The worst quarter of the hour counts. */
export function costAt(p: Teammate, utc: number): Cost {
  const first = moodAt(p, localAt(p.zone, utc))
  let worst: Cost = { points: -1, why: '', mood: first }
  for (let m = 0; m < MEETING; m += STEP) {
    const local = localAt(p.zone, utc + m * 60_000)
    const mood = moodAt(p, local)
    const off = local.weekday === 0 || local.weekday === 6
    const [points, why]: [number, string] =
      mood === 'asleep' ? [prices.asleep, first === 'asleep' ? 'gets woken up' : 'loses sleep']
      : mood === 'working' ? [prices.working, 'is at work anyway']
      : mood === 'free' ? (off ? [prices.dayOff, 'gives up part of a day off'] : [prices.free, first === 'working' ? 'finishes work late' : 'gives up free time'])
      : [off ? prices.edgeDayOff : prices.edge, mood === 'waking' ? 'has an early start' : 'has a late night']
    if (points > worst.points) worst = { points, why, mood: first }
  }
  return worst
}

export interface Slot { minutes: number; utc: number; points: number[]; worst: number; total: number }

/** Every start time of one day, every 15 minutes, with what it costs each person. */
export function slotsFor(team: Teammate[], day: string, zone: string): Slot[] {
  return Array.from({ length: DAY / STEP }, (_, i) => {
    const utc = toUtc(day, i * STEP, zone)
    const points = team.map((p) => costAt(p, utc).points)
    return { minutes: i * STEP, utc, points, worst: Math.max(...points), total: points.reduce((a, b) => a + b, 0) }
  })
}

/** Fair means: first make the worst deal as small as possible, then the total. Ties go to the middle of the first run. */
export function fairest(team: Teammate[], day: string, zone: string): Slot {
  const slots = slotsFor(team, day, zone)
  const worst = Math.min(...slots.map((s) => s.worst))
  const total = Math.min(...slots.filter((s) => s.worst === worst).map((s) => s.total))
  const good = slots.map((s) => s.worst === worst && s.total === total)
  const from = good.indexOf(true)
  let to = from
  while (good[to + 1]) to++
  return slots[Math.floor((from + to) / 2)]!
}

export interface Week { day: string; minutes: number; utc: number; points: number[] }
export interface Plan { weeks: Week[]; totals: number[]; most: number; sum: number }

function tally(weeks: Week[], people: number): Plan {
  const totals = Array.from({ length: people }, (_, i) => weeks.reduce((a, w) => a + w.points[i]!, 0))
  return { weeks, totals, most: Math.max(...totals), sum: totals.reduce((a, b) => a + b, 0) }
}

export function sameTime(team: Teammate[], day: string, minutes: number, zone: string, count = 8): Plan {
  return tally(Array.from({ length: count }, (_, w) => {
    const d = addDays(day, w * 7)
    const utc = toUtc(d, minutes, zone)
    return { day: d, minutes, utc, points: team.map((p) => costAt(p, utc).points) }
  }), team.length)
}

/** Each week protects whoever has paid the most so far. Nobody is woken up if that can be avoided. */
export function takeTurns(team: Teammate[], day: string, zone: string, count = 8): Plan {
  const paid = team.map(() => 0)
  const weeks: Week[] = []
  for (let w = 0; w < count; w++) {
    const d = addDays(day, w * 7)
    const all = slotsFor(team, d, zone)
    const kind = all.filter((s) => s.worst < prices.asleep)
    let best: Slot | undefined
    let bestScore = Infinity
    for (const s of kind.length ? kind : all) {
      // Squaring makes one person paying a lot worse than several people paying a little
      const score = s.points.reduce((a, c, i) => a + (paid[i]! + c) ** 2, 0) + s.total / 1000
      if (score < bestScore) { best = s; bestScore = score }
    }
    best!.points.forEach((c, i) => { paid[i]! += c })
    weeks.push({ day: d, minutes: best!.minutes, utc: best!.utc, points: best!.points })
  }
  return tally(weeks, team.length)
}

/* The sky. It jumps from light to dark in one step, so text on top never sits on a half-tone. */
const sky: [number, string][] = [
  [0, '#1b1445'], [300, '#2a1c63'], [345, '#4a2a7c'],
  [360, '#f7a9bd'], [420, '#ffc4d2'], [465, '#ecc9ee'], [525, '#bfd9f8'], [600, '#9ad8f6'], [720, '#82d2f6'], [960, '#93d6f3'], [1065, '#f5bdd6'], [1140, '#d3aef0'], [1170, '#bd98ec'],
  [1185, '#52307c'], [1260, '#33206c'], [1440, '#1b1445'],
]
export const isDark = (min: number) => mod(min) < 360 || mod(min) >= 1185
export function skyAt(min: number) {
  const m = mod(min)
  const i = sky.findIndex(([t]) => t > m)
  const [t0, a] = sky[i - 1]!
  const [t1, b] = sky[i]!
  const k = (m - t0) / (t1 - t0)
  const at = (hex: string, n: number) => parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16)
  return `#${[0, 1, 2].map((n) => Math.round(at(a, n) + (at(b, n) - at(a, n)) * k).toString(16).padStart(2, '0')).join('')}`
}

export const cities: [string, string][] = [
  ['Adelaide', 'Australia/Adelaide'], ['Amsterdam', 'Europe/Amsterdam'], ['Auckland', 'Pacific/Auckland'], ['Bangkok', 'Asia/Bangkok'],
  ['Bengaluru', 'Asia/Kolkata'], ['Berlin', 'Europe/Berlin'], ['Bogotá', 'America/Bogota'], ['Buenos Aires', 'America/Argentina/Buenos_Aires'],
  ['Cairo', 'Africa/Cairo'], ['Cape Town', 'Africa/Johannesburg'], ['Chicago', 'America/Chicago'], ['Denver', 'America/Denver'],
  ['Dubai', 'Asia/Dubai'], ['Honolulu', 'Pacific/Honolulu'], ['Istanbul', 'Europe/Istanbul'], ['Jakarta', 'Asia/Jakarta'],
  ['Kathmandu', 'Asia/Kathmandu'], ['Lagos', 'Africa/Lagos'], ['Lisbon', 'Europe/Lisbon'], ['London', 'Europe/London'],
  ['Los Angeles', 'America/Los_Angeles'], ['Madrid', 'Europe/Madrid'], ['Manila', 'Asia/Manila'], ['Mexico City', 'America/Mexico_City'],
  ['Nairobi', 'Africa/Nairobi'], ['New York', 'America/New_York'], ['Paris', 'Europe/Paris'], ['Rome', 'Europe/Rome'],
  ['San Francisco', 'America/Los_Angeles'], ['São Paulo', 'America/Sao_Paulo'], ['Seoul', 'Asia/Seoul'], ['Singapore', 'Asia/Singapore'],
  ['St. John’s', 'America/St_Johns'], ['Sydney', 'Australia/Sydney'], ['Taipei', 'Asia/Taipei'], ['Tokyo', 'Asia/Tokyo'],
  ['Toronto', 'America/Toronto'], ['Vancouver', 'America/Vancouver'], ['Warsaw', 'Europe/Warsaw'],
]

export const starters: Teammate[] = [
  { id: 'leo', name: 'Leo', city: 'Mexico City', zone: 'America/Mexico_City', start: 480, end: 960, look: 1 },
  { id: 'noor', name: 'Noor', city: 'Amsterdam', zone: 'Europe/Amsterdam', start: 570, end: 1050, look: 0 },
  { id: 'asha', name: 'Asha', city: 'Bengaluru', zone: 'Asia/Kolkata', start: 480, end: 960, look: 2 },
  { id: 'mei', name: 'Mei', city: 'Taipei', zone: 'Asia/Taipei', start: 540, end: 1020, look: 3 },
]
