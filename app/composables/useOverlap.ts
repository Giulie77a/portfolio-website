import type { InjectionKey } from 'vue'
import { addDays, cities, clock, costAt, daysBetween, fairest, localAt, moodAt, skyAt, isDark, starters, toUtc, type Mood, type Teammate } from '~/utils/overlap'

const moodWords: Record<Mood, string> = { asleep: 'Asleep', waking: 'Waking up', working: 'Working', free: 'Free time', winding: 'Winding down' }
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const listNames = (n: string[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n.at(-1)}`)
const longDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** One team, one day and one moment, shared by every part of the page. Nothing is stored or sent. */
function createOverlap() {
  const team = ref<Teammate[]>(starters.map((p) => ({ ...p })))
  // A fixed day for the pre-built page. The real one is set once the page has loaded.
  const day = ref('2027-01-13')
  const minutes = ref(960)
  const homeId = ref('noor')
  const said = ref('')

  const home = computed(() => team.value.find((p) => p.id === homeId.value) ?? team.value[0]!)
  const utc = computed(() => toUtc(day.value, minutes.value, home.value.zone))
  const dark = computed(() => isDark(minutes.value))
  const sky = computed(() => skyAt(minutes.value))

  const rooms = computed(() => team.value.map((p) => {
    const local = localAt(p.zone, utc.value)
    const mood = moodAt(p, local)
    const away = daysBetween(day.value, local.day)
    return {
      p, mood, local, word: moodWords[mood], time: clock(local.minutes),
      weekday: weekdays[local.weekday]!,
      day: away === 0 ? 'Today' : away > 0 ? 'Tomorrow' : 'Yesterday',
      cost: costAt(p, utc.value),
    }
  }))
  const asleep = computed(() => rooms.value.filter((r) => r.mood === 'asleep').map((r) => r.p.name))
  const summary = computed(() => {
    const s = asleep.value.length
    const up = team.value.length - s
    return `${clock(minutes.value)} in ${home.value.city}. ${up} ${up === 1 ? 'person' : 'people'} awake, ${s} asleep.`
  })
  /** One kind, direct sentence about the moment you picked. */
  const verdict = computed(() => {
    const s = asleep.value
    if (s.length === 1) return `${s[0]} is asleep. Is this worth a wake-up call?`
    if (s.length === team.value.length) return 'Everyone is asleep. Let them.'
    if (s.length > 1) return `${listNames(s)} are asleep. Is this worth ${s.length} wake-up calls?`
    const of = (why: string) => rooms.value.filter((r) => r.cost.why === why).map((r) => r.p.name)
    const missing = of('loses sleep')
    if (missing.length) return `It starts well, but ${listNames(missing)} should be in bed before it ends.`
    const early = of('has an early start')
    const late = of('has a late night')
    const bits = [early.length && `an early start for ${listNames(early)}`, late.length && `a late night for ${listNames(late)}`].filter(Boolean)
    if (bits.length) return `Nobody’s asleep, but it’s ${bits.join(' and ')}.`
    const free = rooms.value.filter((r) => r.cost.points > 0).map((r) => r.p.name)
    if (free.length) return `Everyone’s awake. ${listNames(free)} ${free.length === 1 ? 'gives' : 'give'} up some free time.`
    return 'Everyone is at work. Take this one before it’s gone.'
  })

  const fair = computed(() => fairest(team.value, day.value, home.value.zone))
  const isFair = computed(() => rooms.value.reduce((a, r) => a + r.cost.points, 0) === fair.value.total && Math.max(...rooms.value.map((r) => r.cost.points)) === fair.value.worst)
  const fairWhy = computed(() => {
    const paying = team.value.map((p) => ({ name: p.name, ...costAt(p, fair.value.utc) })).filter((c) => c.points > 0).sort((a, b) => b.points - a.points)
    const when = `${clock(fair.value.minutes)} in ${home.value.city}`
    if (!paying.length) return `${when} is inside everyone’s working hours, so it costs nobody anything.`
    const list = listNames(paying.map((c) => `${c.name} ${c.why}`))
    return fair.value.worst >= 8
      ? `There’s no good time on this day. Even at ${when}, the least bad one, ${list}.`
      : `${when} is the fairest: ${list}. By these rules, nothing else that day is fairer.`
  })
  const hopeless = computed(() => fair.value.worst >= 8)

  const inviteText = computed(() => [
    `Meeting on ${longDay(day.value)}, 1 hour`,
    ...rooms.value.map((r) => `${r.p.name}, ${r.p.city}: ${r.time}, ${longDay(r.local.day).replace(/ \d{4}$/, '')}`),
  ].join('\n'))
  const insteadText = computed(() => `Hi all, I looked for a time on ${longDay(day.value)} and every option wakes somebody up. Let’s do this one in writing. I’ll share my notes, and you can answer during your own working day.`)

  let glide: gsap.core.Tween | undefined
  /** Moves the sun to a time, so you see the light change on the way. */
  function goTo(to: number) {
    glide?.kill()
    if (reducedMotion()) { minutes.value = to; return }
    const at = { m: minutes.value }
    glide = gsap.to(at, {
      m: to, duration: Math.min(1.8, 0.4 + Math.abs(to - at.m) / 500), ease: 'power2.inOut',
      onUpdate: () => { minutes.value = Math.round(at.m / 15) * 15 },
      onComplete: () => { minutes.value = to },
    })
  }
  function setMinutes(m: number) {
    glide?.kill()
    minutes.value = Math.max(0, Math.min(1425, Math.round(m / 15) * 15))
  }
  function findFair() {
    goTo(fair.value.minutes)
    said.value = fairWhy.value
  }

  /** Changing whose clock the sun follows keeps the same moment in the world. */
  function follow(id: string) {
    const now = utc.value
    glide?.kill()
    homeId.value = id
    const l = localAt(home.value.zone, now)
    day.value = l.day
    minutes.value = Math.floor(l.minutes / 15) * 15
  }

  const guests = ['Robin', 'Alex', 'Kim', 'Charlie', 'Jo', 'Max']
  const guestCities = ['Lagos', 'São Paulo', 'Berlin', 'Nairobi', 'Toronto', 'Sydney']
  const hasYou = computed(() => team.value.some((p) => p.id === 'you'))
  const freeLook = () => [4, 5, 0, 1, 2, 3].find((l) => !team.value.some((p) => p.look === l)) ?? 4
  const zoneOf = (city: string) => cities.find(([c]) => c === city)![1]

  function addTeammate() {
    if (team.value.length >= 6) return
    const i = guests.findIndex((n) => !team.value.some((p) => p.name === n))
    const city = guestCities[i]!
    team.value.push({ id: guests[i]!.toLowerCase(), name: guests[i]!, city, zone: zoneOf(city), start: 540, end: 1020, look: freeLook() })
  }
  /** Reads the visitor's time zone from their own browser, only when they ask. */
  function addYou() {
    if (team.value.length >= 6 || hasYou.value) return
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    const city = cities.find(([, z]) => z === zone)?.[0] ?? zone.split('/').at(-1)!.replaceAll('_', ' ')
    team.value.push({ id: 'you', name: 'You', city, zone, start: 540, end: 1020, look: freeLook() })
  }
  function remove(id: string) {
    if (team.value.length <= 2) return
    if (home.value.id === id) follow(team.value.find((p) => p.id !== id)!.id)
    team.value = team.value.filter((p) => p.id !== id)
  }
  function moveTo(p: Teammate, city: string) {
    const zone = cities.find(([c]) => c === city)?.[1]
    if (zone) Object.assign(p, { city, zone })
  }
  function reset() {
    glide?.kill()
    team.value = starters.map((p) => ({ ...p }))
    homeId.value = 'noor'
    minutes.value = 960
    said.value = ''
  }

  /** Three people whose nights cover the whole day, so every time wakes somebody. */
  function tryHopeless() {
    glide?.kill()
    team.value = [['leo', 'Leo', 'Los Angeles', 1], ['noor', 'Noor', 'London', 0], ['mei', 'Mei', 'Taipei', 3]]
      .map(([id, name, city, look]) => ({ id, name, city, zone: zoneOf(city as string), start: 540, end: 1020, look }) as Teammate)
    homeId.value = 'noor'
    minutes.value = fair.value.minutes
    said.value = fairWhy.value
  }

  onMounted(() => {
    // The next Wednesday from today, so the first example is an ordinary working day everywhere
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    day.value = addDays(today, (3 - now.getDay() + 7) % 7 || 7)
  })
  onUnmounted(() => glide?.kill())

  return { team, day, minutes, home, homeId, dark, sky, rooms, summary, verdict, fair, isFair, fairWhy, hopeless, said, inviteText, insteadText, hasYou, goTo, setMinutes, findFair, follow, addTeammate, addYou, remove, moveTo, reset, tryHopeless }
}

export type Overlap = ReturnType<typeof createOverlap>
const key: InjectionKey<Overlap> = Symbol('overlap')
export function provideOverlap() {
  const o = createOverlap()
  provide(key, o)
  return o
}
export const useOverlap = () => inject(key)!
