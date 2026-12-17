// Run with: node --test tests/overlap.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, clock, costAt, daysBetween, fairest, isDark, localAt, moodAt, sameTime, skyAt, sleepOf, slotsFor, starters, takeTurns, toUtc, cities, type Teammate } from '../app/utils/overlap.ts'

const AMS = 'Europe/Amsterdam'
const at = (day: string, time: string, from: string, to: string) => {
  const [h, m] = time.split(':').map(Number) as [number, number]
  const l = localAt(to, toUtc(day, h * 60 + m, from))
  return `${clock(l.minutes)} ${l.day}`
}
const person = (zone: string, start = 540, end = 1020): Teammate => ({ id: zone, name: zone, city: zone, zone, start, end, look: 0 })

test('winter and summer time', () => {
  assert.equal(at('2027-01-13', '16:00', AMS, 'America/New_York'), '10:00 2027-01-13')
  assert.equal(at('2027-07-14', '16:00', AMS, 'America/New_York'), '10:00 2027-07-14')
  assert.equal(at('2027-07-14', '16:00', AMS, 'Asia/Taipei'), '22:00 2027-07-14')
})
test('US changes its clocks two weeks before Europe: 5 hours apart instead of 6', () => {
  // US: 14 March 2027. Europe: 28 March 2027.
  assert.equal(at('2027-03-10', '16:00', AMS, 'America/New_York'), '10:00 2027-03-10')
  assert.equal(at('2027-03-17', '16:00', AMS, 'America/New_York'), '11:00 2027-03-17')
  assert.equal(at('2027-03-31', '16:00', AMS, 'America/New_York'), '10:00 2027-03-31')
})
test('autumn: Europe goes back a week before the US', () => {
  // Europe: 31 October 2027. US: 7 November 2027.
  assert.equal(at('2027-11-03', '16:00', AMS, 'America/New_York'), '11:00 2027-11-03')
  assert.equal(at('2027-11-10', '16:00', AMS, 'America/New_York'), '10:00 2027-11-10')
})
test('a weekly meeting across the clock change keeps its time here and moves there', () => {
  const plan = sameTime([person(AMS), person('America/New_York', 600, 1080)], '2027-03-10', 15 * 60, AMS, 4)
  const there = plan.weeks.map((w) => clock(localAt('America/New_York', w.utc).minutes))
  assert.deepEqual(there, ['09:00', '10:00', '10:00', '09:00'])
  assert.deepEqual(plan.weeks.map((w) => w.points[1]), [3, 0, 0, 3])
})
test('a time skipped by the clock change moves forward, not to nowhere', () => {
  assert.equal(at('2027-03-28', '02:30', AMS, AMS), '03:30 2027-03-28')
})
test('half-hour and 45-minute zones', () => {
  assert.equal(at('2027-01-13', '16:00', AMS, 'Asia/Kolkata'), '20:30 2027-01-13')
  assert.equal(at('2027-01-13', '16:00', AMS, 'Asia/Kathmandu'), '20:45 2027-01-13')
  assert.equal(at('2027-01-13', '16:00', AMS, 'America/St_Johns'), '11:30 2027-01-13')
})
test('different dates, also across a new year', () => {
  assert.equal(at('2026-12-31', '16:00', AMS, 'Pacific/Auckland'), '04:00 2027-01-01')
  assert.equal(at('2027-01-01', '02:00', AMS, 'America/Mexico_City'), '19:00 2026-12-31')
  assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1)
  assert.equal(addDays('2026-12-30', 7), '2027-01-06')
})
test('every city in the list is a real zone', () => {
  for (const [, zone] of cities) assert.ok(localAt(zone, Date.UTC(2027, 0, 13)).day)
})
test('moods through a 9 to 5 day', () => {
  const p = { start: 540, end: 1020 }
  const mood = (h: number, weekday = 3) => moodAt(p, { minutes: h * 60, weekday })
  assert.deepEqual(sleepOf(p), { bed: 23 * 60, wake: 7 * 60 })
  assert.deepEqual([3, 7, 8.75, 9, 16.75, 17, 21.5, 23].map((h) => mood(h)), ['asleep', 'waking', 'free', 'working', 'working', 'free', 'winding', 'asleep'])
  assert.equal(mood(11, 6), 'free')
})
test('night shifts: asleep in the day, and Friday night runs into Saturday', () => {
  const p = { start: 22 * 60, end: 6 * 60 }
  assert.equal(moodAt(p, { minutes: 120, weekday: 3 }), 'working')
  assert.equal(moodAt(p, { minutes: 13 * 60, weekday: 3 }), 'asleep')
  assert.equal(moodAt(p, { minutes: 120, weekday: 6 }), 'working')
  assert.notEqual(moodAt(p, { minutes: 120, weekday: 1 }), 'working')
})
test('the worst part of the hour counts', () => {
  const p = person(AMS)
  assert.equal(costAt(p, toUtc('2027-01-13', 16 * 60, AMS)).points, 0)
  assert.equal(costAt(p, toUtc('2027-01-13', 16 * 60 + 15, AMS)).points, 1)
  assert.equal(costAt(p, toUtc('2027-01-13', 22 * 60 + 15, AMS)).points, 8)
  assert.equal(costAt(p, toUtc('2027-01-16', 12 * 60, AMS)).points, 2)
})
test('a fair time never has a worse worst deal than any other time', () => {
  for (const day of ['2027-01-13', '2027-03-17', '2027-07-14']) {
    const f = fairest(starters, day, AMS)
    for (const s of slotsFor(starters, day, AMS)) assert.ok(f.worst < s.worst || (f.worst === s.worst && f.total <= s.total))
  }
})
test('neighbours get a time inside work for everyone', () => {
  assert.equal(fairest([person(AMS), person('Africa/Lagos')], '2027-01-13', AMS).total, 0)
})
test('no good time is reported honestly', () => {
  // Their three nights cover all 24 hours
  const team = [person('America/Los_Angeles'), person('Europe/London'), person('Asia/Taipei')]
  assert.equal(fairest(team, '2027-01-13', AMS).worst, 8)
})
test('taking turns never leaves one person paying more than the same fair time every week', () => {
  for (const day of ['2027-01-13', '2027-03-10', '2027-07-14', '2027-10-20']) {
    const same = sameTime(starters, day, fairest(starters, day, AMS).minutes, AMS)
    const turns = takeTurns(starters, day, AMS)
    assert.ok(turns.most <= same.most, `${day}: ${turns.totals} vs ${same.totals}`)
    assert.ok(turns.weeks.every((w) => Math.max(...w.points) < 8))
  }
})
test('text on the sky has at least 4.5:1 contrast at every step of the day', () => {
  const lum = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i]!, 0)
  let low = 99
  for (let m = 0; m < 1440; m += 15) {
    const a = lum(skyAt(m)), b = lum(isDark(m) ? '#fff6ef' : '#1f1546')
    low = Math.min(low, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05))
  }
  console.log('lowest sky contrast', low.toFixed(2))
  assert.ok(low >= 4.5)
})
