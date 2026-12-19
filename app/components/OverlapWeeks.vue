<script setup lang="ts">
import { clock, sameTime, takeTurns, type Plan } from '~/utils/overlap'
/** Eight weekly meetings: who pays when the time never changes, and who pays when you take turns. */
const o = useOverlap()
const mode = ref<'same' | 'turns'>('same')
// The plan looks at every quarter of eight days, so it waits until the sun stops moving
const settled = ref(o.minutes.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(o.minutes, (m) => { clearTimeout(timer); timer = setTimeout(() => { settled.value = m }, 160) })
onUnmounted(() => clearTimeout(timer))

const same = computed(() => sameTime(o.team.value, o.day.value, settled.value, o.home.value.zone))
const turns = computed(() => takeTurns(o.team.value, o.day.value, o.home.value.zone))
const plan = computed<Plan>(() => (mode.value === 'same' ? same.value : turns.value))
const scale = computed(() => Math.max(same.value.most, turns.value.most, 1))
const shade = (c: number) => (c >= 8 ? 'var(--o-night)' : c >= 3 ? 'var(--o-dusk)' : 'var(--o-coral)')
const dates = computed(() => plan.value.weeks.map((w) => new Date(`${w.day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })))

const who = (p: Plan) => listNames(o.team.value.filter((_, i) => p.totals[i] === p.most).map((t) => t.name))
const pts = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`
const story = computed(() => {
  const s = same.value
  const t = turns.value
  const at = `${clock(settled.value)} in ${o.home.value.city}`
  if (mode.value === 'same') return s.most === 0 ? `${at} never costs anybody anything. Keep it.` : `If it’s always ${at}, ${who(s)} ${s.totals.filter((x) => x === s.most).length > 1 ? 'each pay' : 'pays'} the most: ${pts(s.most)} in eight weeks.`
  if (t.most === 0) return 'There’s a time inside everyone’s working hours, so nobody needs to take turns.'
  if (t.most < s.most) return `With turns, the most anyone pays goes from ${s.most} down to ${t.most}. ${t.sum > s.sum ? `The group pays a little more in total, ${t.sum} instead of ${s.sum}. I think that’s worth it.` : t.sum < s.sum ? `The total goes down too, from ${s.sum} to ${t.sum}.` : 'The total stays the same.'}`
  return `Turns don’t help here: the most anyone pays would be ${t.most}, and it’s ${s.most} at your time. Meeting less often would do more.`
})
</script>

<template>
  <section class="wrap weeks" aria-labelledby="weeks-title">
    <h2 id="weeks-title" class="display">Who keeps taking the late call?</h2>
    <p class="lead">One late call is a favour. The same person every week is a habit. These are the next eight weekly meetings for the team above.</p>
    <div class="modes" role="group" aria-label="How to plan the eight meetings">
      <button type="button" :aria-pressed="mode === 'same'" @click="mode = 'same'">Always the same time</button>
      <button type="button" :aria-pressed="mode === 'turns'" @click="mode = 'turns'">Take turns</button>
    </div>
    <p class="story" aria-live="polite">{{ story }}</p>

    <ul class="bars">
      <li v-for="(p, i) in o.team.value" :key="p.id">
        <svg viewBox="-44 -46 88 88" aria-hidden="true"><OverlapHead :look="p.look" :face="plan.totals[i] === 0 ? 'happy' : plan.totals[i] === plan.most ? 'yawn' : 'awake'" /></svg>
        <p><b>{{ p.name }}</b><span>{{ pts(plan.totals[i]!) }}</span></p>
        <div class="bar" aria-hidden="true"><i v-for="(w, n) in plan.weeks" :key="n" :class="{ zero: !w.points[i] }" :style="{ width: `${(w.points[i]! / scale) * 100}%`, background: shade(w.points[i]!) }" /></div>
      </li>
    </ul>

    <ul class="key"><li><i style="background: var(--o-coral)" />1 or 2 points, free time</li><li><i style="background: var(--o-dusk)" />3 or 4 points, too early or too late</li><li><i style="background: var(--o-night)" />8 points, asleep</li></ul>

    <div class="scroll" tabindex="0" role="region" aria-label="All eight weeks">
      <table>
        <caption class="sr-only">Start time and points per person for each week</caption>
        <thead><tr><th scope="col">Week of</th><th scope="col">{{ o.home.value.city }}</th><th v-for="p in o.team.value" :key="p.id" scope="col">{{ p.name }}</th></tr></thead>
        <tbody><tr v-for="(w, n) in plan.weeks" :key="w.day"><th scope="row">{{ dates[n] }}</th><td>{{ clock(w.minutes) }}</td><td v-for="(c, i) in w.points" :key="i"><span class="c" :class="{ none: !c, most: c >= 3, sleep: c >= 8 }">{{ c }}</span></td></tr></tbody>
      </table>
    </div>
    <p class="note">When countries change their clocks on different dates, the points change too, even if your meeting doesn’t move.</p>
  </section>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.modes { display: inline-flex; flex-wrap: wrap; gap: 0.35rem; margin-top: clamp(2rem, 4vw, 3.5rem); }
.modes button { min-height: 2.75rem; padding: 0 1.3rem; border-radius: 99px; font-weight: 600; box-shadow: inset 0 0 0 1.5px var(--ink); }
.modes [aria-pressed='true'] { background: var(--ink); color: var(--on-ink); }
.story { margin-top: 1.25rem; font: 800 clamp(1.7rem, 3vw, 3rem)/1.05 var(--display); font-variation-settings: 'wdth' 80; text-wrap: balance; min-height: 3.15em; max-width: 60rem; }
.bars { display: grid; gap: 0.75rem; margin-top: 1rem; }
.bars li { display: grid; grid-template-columns: 4.25rem 8rem minmax(0, 1fr); align-items: center; gap: 1rem; }
.bars svg { width: 4.25rem; background: var(--o-day); border-radius: 50%; box-shadow: var(--edge); }
.bars b { display: block; font: 800 1.35rem/1.1 var(--display); font-variation-settings: 'wdth' 82; }
.bar { display: flex; height: 3.25rem; border-radius: 0.8rem; background: var(--shade); box-shadow: var(--edge); overflow: hidden; }
.bar i { height: 100%; border-right: 2px solid var(--paper); transition: width 0.6s var(--ease); flex: none; }
.bar .zero { border: 0; }
:root[data-wireframe] .bar i:not(.zero) { background: #c4c4c4 !important; box-shadow: inset 0 0 0 1px #1b1b1b; }
.key { display: flex; flex-wrap: wrap; gap: 0.4rem 1.75rem; margin-top: 1.25rem; } .key li { display: flex; align-items: center; gap: 0.5rem; } .key i { width: 1.1rem; height: 1.1rem; border-radius: 50%; box-shadow: var(--edge); }
.scroll { overflow-x: auto; margin-top: 2.5rem; }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
th, td { text-align: center; padding: 0.3rem 0.35rem; border-bottom: 1.5px solid color-mix(in srgb, var(--ink) 22%, transparent); }
th { font-weight: 600; } th:first-child { text-align: left; white-space: nowrap; }
.c { display: inline-grid; color: var(--o-ink); place-items: center; width: 2.25rem; height: 2.25rem; border-radius: 50%; font-weight: 650; background: var(--o-coral); }
.none { background: none; color: inherit; } .most { background: var(--o-dusk); } .sleep { background: var(--o-night); color: var(--o-cream); }
.note { margin-top: 1.25rem; font-size: 1.05rem; max-width: 46rem; text-wrap: pretty; }
@media (max-width: 600px) {
  .bars li { grid-template-columns: 3.5rem minmax(0, 1fr); gap: 0.4rem 0.8rem; } .bars svg { width: 3.5rem; }
  .bars p { display: flex; justify-content: space-between; align-items: baseline; } .bar { grid-column: 1 / -1; height: 2.25rem; }
  th, td { padding-inline: 0.2rem; font-size: 0.95rem; }
}
</style>
