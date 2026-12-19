<script setup lang="ts">
import { skyAt, type Mood } from '~/utils/overlap'
/** The case study below the tool: three decisions, the small design system, and what isn't known yet. */
const o = useOverlap()
const todo = import.meta.dev ? 'Only you can see this box. Run five short tests with people who work in different countries, then replace the “Not tested yet” lines with what really happened.' : ''

async function showHopeless() {
  o.tryHopeless()
  await nextTick()
  const title = document.querySelector<HTMLElement>('#planner-title')
  title?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
  title?.focus({ preventScroll: true })
}
// Asleep from 23:00 to 07:00 local time, in January, on a London clock
const nights = [{ name: 'Los Angeles', from: 7 }, { name: 'Taipei', from: 15 }, { name: 'London', from: 23 }]
const hours = [['Mexico City', '06:00'], ['Amsterdam', '13:00'], ['Bengaluru', '17:30'], ['Taipei', '20:00']]
const sky = Array.from({ length: 48 }, (_, i) => skyAt(i * 30))
const moods: { mood: Mood; at: number; name: string }[] = [
  { mood: 'asleep', at: 120, name: 'Asleep' }, { mood: 'waking', at: 435, name: 'Waking up' }, { mood: 'working', at: 690, name: 'Working' },
  { mood: 'free', at: 1110, name: 'Free time' }, { mood: 'winding', at: 1320, name: 'Winding down' },
]
const windows = [
  { head: 'Light on', sub: 'Checked', lit: true, items: ['Clock changes, half-hour zones and night shifts, with 16 automatic tests', 'The sun works with a pointer and with the arrow keys', 'Text on the sky has at least 7:1 contrast at every hour'] },
  { head: 'Light on, curtains closed', sub: 'My opinion', items: ['Waking someone costs 8 points and a late evening costs 3', 'Protecting the person worst off matters more than the total', 'Six people is enough for one building'] },
  { head: 'Still dark', sub: 'Not tested yet', dark: true, items: ['Can people find a time for their own team without help?', 'Would they choose the same prices?', 'Do the rooms help them decide, or are they only nice to look at?'] },
]
</script>

<template>
  <div>
    <section class="wrap part">
      <h2 class="display">Three decisions, and what they cost</h2>
      <div class="decisions">
        <section class="decision one">
          <div class="why">
            <h3 class="display">Rooms, not rows</h3>
            <p><a href="https://www.worldtimebuddy.com/" target="_blank" rel="noopener">World Time Buddy</a>, <a href="https://www.timeanddate.com/worldclock/meeting.html" target="_blank" rel="noopener">timeanddate</a> and <a href="https://everytimezone.com/" target="_blank" rel="noopener">Every Time Zone</a> are all good at comparing hours, with rows, colours or one sliding line.</p>
            <p>Here you see the person instead. A yawn needs no legend.</p>
            <p><b>The cost:</b> rooms need space, so the building stops at six people.</p>
          </div>
          <div class="show swap">
            <dl><div v-for="[c, t] in hours" :key="c"><dt>{{ c }}</dt><dd>{{ t }}</dd></div></dl>
            <div class="scene"><OverlapRoom class="resting" :look="1" mood="waking" :minutes="360" /></div>
          </div>
        </section>

        <section class="decision two">
          <div class="why">
            <h3 class="display">The sun is the handle</h3>
            <p>Time zones exist because of the sun, so moving it felt like the most natural way to change the time.</p>
            <p>On a phone it sits under the rooms, close to your thumb, so you can see people while you drag.</p>
            <p><b>The cost:</b> a sun is less exact than a text field. That’s why it moves in quarters of an hour and has a plus and a minus next to it.</p>
          </div>
          <div class="show day" role="img" aria-label="The sky through one day, from night to pink dawn, blue midday, violet dusk and night again">
            <i v-for="(c, i) in sky" :key="i" :style="{ background: c }" />
            <svg viewBox="0 0 100 60" aria-hidden="true"><circle v-for="n in 7" :key="n" :class="{ moon: n === 1 || n === 7 }" :cx="n * 13 - 2" :cy="Math.round(52 - Math.sin(((n * 13 - 2) / 100) * Math.PI) * 38)" r="5" /></svg>
          </div>
        </section>

        <section class="decision three">
          <div class="why">
            <h3 class="display">Allowed to say no</h3>
            <p>Put Los Angeles, London and Taipei in one team, all working 9 to 5. In winter their three nights cover the whole day, so every time wakes somebody up.</p>
            <p>The tool says so, and offers a kind message you can send instead of an invitation.</p>
            <p><b>The cost:</b> sometimes you came for a time and leave without one.</p>
            <button type="button" @click="showHopeless">Try this team</button>
          </div>
          <div class="show nights" role="img" aria-label="A 24 hour bar on London time. Los Angeles sleeps from 7 to 15, Taipei from 15 to 23 and London from 23 to 7, so no hour is left.">
            <div v-for="n in nights" :key="n.name"><span>{{ n.name }}</span><p><i :style="{ left: `${(n.from / 24) * 100}%`, width: `${(Math.min(8, 24 - n.from) / 24) * 100}%` }" /><i v-if="n.from > 16" :style="{ left: 0, width: `${((n.from - 16) / 24) * 100}%` }" /></p></div>
            <small><span>00:00</span><span>12:00</span><span>24:00</span></small>
          </div>
        </section>
      </div>
    </section>

    <section class="wrap part">
      <h2 class="display">One set of parts</h2>
      <p class="lead">Every room has the same bed, window, desk and lamp. The wall, the hobby and the cat do the rest.</p>
      <div class="kit">
        <ul class="cell moods"><li v-for="m in moods" :key="m.mood"><div class="scene"><OverlapRoom class="resting" :look="0" :mood="m.mood" :minutes="m.at" /></div><span><OverlapMood :mood="m.mood" />{{ m.name }}</span></li></ul>
        <div class="cell people"><div role="img" aria-label="Six people with different hair, skin and ages"><svg v-for="n in 6" :key="n" viewBox="-44 -46 88 88" aria-hidden="true"><OverlapHead :look="n - 1" /></svg></div><p><b>Six people, a few shapes</b>No flags and no costumes. You get to know them by what they do after work.</p></div>
        <div class="cell light"><div class="twins"><div v-for="t in [780, 1290]" :key="t" class="scene"><OverlapRoom class="resting" :look="3" mood="free" :minutes="t" /></div></div><p><b>One layer of light</b>A single see-through colour over the drawing turns noon into night. The lamp does the rest.</p></div>
      </div>
    </section>

    <section class="part unknown">
      <div class="wrap">
        <h2 class="display">Some windows are still dark</h2>
        <p class="lead">Overlap is a concept. This is what I checked, what’s only my opinion, and what I’d ask five people in different countries.</p>
        <div class="windows"><section v-for="w in windows" :key="w.sub" :class="{ lit: w.lit, dark: w.dark }"><h3>{{ w.sub }}</h3><p>{{ w.head }}</p><ul><li v-for="i in w.items" :key="i">{{ i }}</li></ul></section></div>
        <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
      </div>
    </section>

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="Before you ask what time works, ask who’s paying for it." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">Overlap is a self-initiated concept. The people in it are invented.</p>
    </section>
  </div>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.scene { aspect-ratio: 360 / 218; border-radius: var(--radius); overflow: hidden; box-shadow: var(--edge); }
.decisions { display: grid; gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.decision { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; padding: clamp(1.5rem, 4vw, 4.5rem); border-radius: calc(var(--radius) * 1.6); box-shadow: var(--edge); color: var(--o-ink); }
.one { background: var(--o-dawn); } .two { background: var(--o-day); } .three { background: var(--o-dusk); }
:root[data-wireframe] .decision { background: #fff; }
.two .why { order: 2; }
.why { display: grid; gap: 1.1rem; justify-items: start; }
.why h3 { font-size: clamp(2.6rem, 5vw, 5.25rem); margin-bottom: 0.75rem; }
.why p { font-size: clamp(1.1rem, 1.3vw, 1.3rem); max-width: 34rem; text-wrap: pretty; }
.why a { text-decoration: underline; text-underline-offset: 0.2em; }
.why button { min-height: 2.75rem; padding: 0 1.4rem; border-radius: 99px; background: var(--o-ink); color: var(--o-cream); font-weight: 600; }
.swap { position: relative; display: grid; }
.swap dl { justify-self: start; width: min(70%, 20rem); background: var(--o-cream); border-radius: var(--radius); box-shadow: var(--edge); padding: 1rem 1.25rem 4.5rem; }
.swap dl div { display: flex; justify-content: space-between; padding-block: 0.4rem; border-bottom: 1.5px solid #1f154633; font-variant-numeric: tabular-nums; }
.swap dd { font-weight: 600; }
.swap .scene { width: 82%; justify-self: end; margin-top: -3.5rem; position: relative; }
.day { position: relative; display: flex; aspect-ratio: 100 / 60; border-radius: var(--radius); overflow: hidden; box-shadow: var(--edge); }
.day i { flex: 1; margin-right: -0.5px; } .day svg { position: absolute; inset: 0; width: 100%; }
.day circle { fill: var(--o-sun); stroke: var(--o-ink); stroke-width: 0.4; } .day .moon { fill: var(--o-moon); }
:root[data-wireframe] .day i { background: #fff !important; }
.nights { display: grid; gap: 0.9rem; font-weight: 600; }
.nights p { position: relative; height: 3.25rem; margin-top: 0.25rem; border-radius: 0.8rem; background: var(--o-cream); overflow: hidden; box-shadow: var(--edge); }
.nights i { position: absolute; inset-block: 0; background: var(--o-night); }
.nights small { display: flex; justify-content: space-between; font-size: 0.95rem; }

.kit { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.cell { padding: clamp(1.25rem, 2.5vw, 2.25rem); border-radius: calc(var(--radius) * 1.4); background: var(--shade); box-shadow: var(--edge); display: flex; flex-direction: column; justify-content: space-between; gap: 2rem; }
.cell p { font-size: 1.1rem; max-width: 32rem; text-wrap: pretty; } .cell b { display: block; font-weight: 650; }
.moods { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1rem; }
.moods span { display: flex; align-items: center; gap: 0.45rem; margin-top: 0.75rem; font-weight: 600; }
.people > div { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; } .people svg { width: 100%;} .people svg { background: var(--o-day); border-radius: 50%; box-shadow: var(--edge); }
.twins { display: grid; gap: 0.75rem; }

.unknown { background: var(--o-night); color: var(--o-cream); padding-block: clamp(4rem, 9vw, 8rem); }
.windows { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.windows section { background: var(--o-dusk); color: var(--o-ink); border-radius: calc(var(--radius) * 1.4); padding: clamp(1.5rem, 2.5vw, 2.25rem); }
.windows .lit { background: var(--o-sun); } .windows .dark { background: none; color: var(--o-cream); box-shadow: inset 0 0 0 2px var(--o-cream); }
.windows h3 { font: 800 2rem/1 var(--display); font-variation-settings: 'wdth' 80; } .windows section > p { margin-top: 0.35rem; }
.windows li { padding-top: 0.9rem; margin-top: 0.9rem; border-top: 1.5px solid currentColor; font-size: 1.1rem; font-weight: 550; text-wrap: pretty; }
.todo { margin-top: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed currentColor; border-radius: var(--radius); max-width: 44rem; }
.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; } .lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.credits { font-size: 0.95rem; }
@media (max-width: 900px) {
  .decision, .kit, .windows { grid-template-columns: minmax(0, 1fr); } .two .why { order: 0; }
  .moods { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
