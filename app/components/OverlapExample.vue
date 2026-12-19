<script setup lang="ts">
import { clock, costAt, localAt, moodAt, starters, toUtc } from '~/utils/overlap'
/** One invitation, four rooms. A fixed winter day, so it never changes with the sun above. */
const utc = toUtc('2027-01-13', 780, 'Europe/Amsterdam')
const notes: Record<string, string> = {
  leo: 'The alarm goes off early, only for this.',
  noor: 'Lunch is over. An easy yes.',
  asha: 'Work is done, but the laptop stays open.',
  mei: 'There goes a piece of the evening.',
}
const rooms = starters.map((p) => {
  const local = localAt(p.zone, utc)
  return { p, local, mood: moodAt(p, local), points: costAt(p, utc).points, note: notes[p.id]! }
})
</script>

<template>
  <section class="wrap" aria-labelledby="example-title">
    <h2 id="example-title" class="sr-only">The same meeting, seen from four rooms</h2>
    <WordFill text="The invitation says 13:00. It never says for whom." />
    <ul>
      <li v-for="r in rooms" :key="r.p.id">
        <div class="scene"><OverlapRoom class="resting" :look="r.p.look" :mood="r.mood" :minutes="r.local.minutes" /></div>
        <p class="time">{{ clock(r.local.minutes) }}</p>
        <p><b>{{ r.p.name }}, {{ r.p.city }}</b>{{ r.note }}</p>
      </li>
    </ul>
    <p class="lead">A time zone table gets all four hours right, and you still have to work out what they mean for people. That’s the part I wanted to design.</p>
  </section>
</template>

<style scoped>
ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2rem 1rem; margin-top: clamp(3rem, 6vw, 5.5rem); }
.scene { aspect-ratio: 360 / 218; border-radius: var(--radius); overflow: hidden; box-shadow: var(--edge); }
.time { font: 800 clamp(2.2rem, 3.6vw, 3.5rem)/1 var(--display); font-variation-settings: 'wdth' 80; margin-top: 1rem; }
li p:last-child { margin-top: 0.4rem; font-size: 1.1rem; text-wrap: pretty; } li b { display: block; font-weight: 650; }
.lead { margin-top: clamp(2.5rem, 5vw, 4rem); font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
@media (max-width: 900px) { ul { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { li p:last-child { font-size: 1.0625rem; } ul { gap: 2rem 0.75rem; } }
</style>
