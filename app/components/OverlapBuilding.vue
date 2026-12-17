<script setup lang="ts">
import { cities, clock, mod } from '~/utils/overlap'
/** The front of the building, one room per person. With "editable" you can also change who lives there. */
const props = defineProps<{ editable?: boolean }>()
const o = useOverlap()
const el = ref<HTMLElement>()
const resting = ref(true)
const open = ref('')
let seen: IntersectionObserver | undefined
let visible = false
const check = () => { resting.value = !visible || document.hidden }

const hours = Array.from({ length: 48 }, (_, i) => i * 30)
/** Between 2 and 12 hours after the start, so there is always room to sleep. */
const ends = (start: number) => Array.from({ length: 21 }, (_, i) => mod(start + 120 + i * 30))
function setStart(p: (typeof o.team.value)[number], v: number) {
  const length = mod(p.end - p.start)
  p.start = v
  p.end = mod(v + length)
}
async function drop(id: string) {
  open.value = ''
  o.remove(id)
  o.said.value = `${o.team.value.length} people left in the building.`
  await nextTick()
  el.value?.querySelector<HTMLElement>('.change')?.focus()
}

onMounted(() => {
  seen = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; check() })
  seen.observe(el.value!)
  document.addEventListener('visibilitychange', check)
})
onUnmounted(() => { seen?.disconnect(); document.removeEventListener('visibilitychange', check) })
</script>

<template>
  <div ref="el" class="building" :class="[`n${o.team.value.length}`, { dark: o.dark.value, editable: props.editable }]">
    <ul>
      <li v-for="r in o.rooms.value" :key="r.p.id">
        <div class="scene"><OverlapRoom :look="r.p.look" :mood="r.mood" :minutes="r.local.minutes" :class="{ resting }" /><p class="mood"><OverlapMood :mood="r.mood" />{{ r.word }}</p></div>
        <div class="plate">
          <p class="who"><b>{{ r.p.name }}</b><span>{{ r.p.city }}</span></p>
          <p class="time">{{ r.time }}<small>{{ r.day }}<i v-if="editable">, {{ r.weekday }}</i></small></p>
          <template v-if="editable">
            <p class="cost"><b>{{ r.cost.points }} {{ r.cost.points === 1 ? 'point' : 'points' }}</b><span>{{ r.cost.why.replace(/^(is|has) /, '') }}</span></p>
            <button type="button" class="change" :aria-expanded="open === r.p.id" :aria-label="`Change ${r.p.name}`" @click="open = open === r.p.id ? '' : r.p.id">{{ open === r.p.id ? 'Done' : 'Change' }}</button>
            <div v-if="open === r.p.id" class="fields">
              <label>Name<input v-model="r.p.name" type="text" maxlength="14" autocomplete="off" @blur="r.p.name = r.p.name.trim() || 'Someone'"></label>
              <label>City<select :value="r.p.city" @change="o.moveTo(r.p, ($event.target as HTMLSelectElement).value)">
                <option v-if="!cities.some(([c]) => c === r.p.city)">{{ r.p.city }}</option>
                <option v-for="[c] in cities" :key="c">{{ c }}</option>
              </select></label>
              <label>Works from<select :value="r.p.start" @change="setStart(r.p, Number(($event.target as HTMLSelectElement).value))"><option v-for="h in hours" :key="h" :value="h">{{ clock(h) }}</option></select></label>
              <label>Until<select v-model.number="r.p.end"><option v-for="h in ends(r.p.start)" :key="h" :value="h">{{ clock(h) }}</option></select></label>
              <button type="button" class="remove" :disabled="o.team.value.length <= 2" @click="drop(r.p.id)">{{ o.team.value.length <= 2 ? 'Two is the minimum' : `Remove ${r.p.name}` }}</button>
            </div>
          </template>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.building { --face: var(--o-cream); --face-ink: var(--o-ink); background: var(--face); color: var(--face-ink); border-radius: calc(var(--radius) * 1.2) calc(var(--radius) * 1.2) 0 0; padding: clamp(0.6rem, 1vw, 0.9rem); box-shadow: var(--edge); transition: background 0.5s, color 0.5s; position: relative; }
.building.dark { --face: #3a2a78; --face-ink: var(--o-cream); }
ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(0.6rem, 1vw, 0.9rem); }
.n5 ul, .n6 ul { grid-template-columns: repeat(3, minmax(0, 1fr)); }
li { min-width: 0; }
.scene { position: relative; aspect-ratio: 360 / 218; border-radius: calc(var(--radius) * 0.7); overflow: hidden; }
.plate { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.1rem 0.75rem; padding: 0.6rem 0.35rem 0.25rem; line-height: 1.25; align-items: start; }
.who b { display: block; font: 800 1.35rem/1.1 var(--display); font-variation-settings: 'wdth' 82; overflow-wrap: anywhere; }
.who span { font-size: 0.975rem; }
.time { font: 800 1.35rem/1.1 var(--display); font-variation-settings: 'wdth' 82; font-variant-numeric: tabular-nums; text-align: right; }
.time small { display: block; font: 450 0.975rem/1.25 var(--body); }
.time i { font-style: normal; }
.mood { position: absolute; top: 0.5rem; left: 0.5rem; display: flex; align-items: center; gap: 0.4rem; padding: 0.2rem 0.75rem 0.2rem 0.6rem; border-radius: 99px; background: var(--o-cream); color: var(--o-ink); font-weight: 600; font-size: 0.975rem; box-shadow: var(--edge); }

.editable ul { grid-template-columns: repeat(var(--cols, 4), minmax(0, 1fr)); }
.editable.n2 { --cols: 2; } .editable.n3, .editable.n5, .editable.n6 { --cols: 3; }
.editable.n2 .scene { aspect-ratio: 360 / 170; }
.cost { grid-column: 1 / -1; margin-top: 0.5rem; padding-top: 0.6rem; border-top: 1.5px solid currentColor; line-height: 1.25; }
.cost b { display: block; font: 800 1.7rem/1.05 var(--display); font-variation-settings: 'wdth' 80; }
.cost span { display: block; } .cost span::first-letter { text-transform: uppercase; }
.change { grid-column: 1 / -1; justify-self: start; min-height: 2.75rem; padding: 0 1.1rem; border-radius: 99px; box-shadow: inset 0 0 0 1.5px currentColor; font-weight: 600; margin-top: 0.35rem; }
.change:hover, .change[aria-expanded='true'] { background: var(--o-sun); color: var(--o-ink); }
.fields { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-top: 0.75rem; }
.fields label { display: grid; gap: 0.25rem; font-weight: 600; font-size: 0.95rem; min-width: 0; }
.fields label:nth-child(-n + 2) { grid-column: 1 / -1; }
.fields :is(input, select) { font: 500 1rem/1.2 var(--body); color: var(--o-ink); background: #fff; border: 1.5px solid var(--o-ink); border-radius: 0.7rem; min-height: 2.75rem; padding: 0 0.7rem; width: 100%; min-width: 0; }
.remove { grid-column: 1 / -1; min-height: 2.75rem; text-decoration: underline; text-underline-offset: 0.25em; font-weight: 600; }
.remove:disabled { text-decoration: none; opacity: 0.75; cursor: not-allowed; }
.dark :focus-visible { outline-color: var(--o-sun); }
:root[data-wireframe] .building.dark { --face: #fff; --face-ink: #1b1b1b; }
:root[data-wireframe] .scene { box-shadow: 0 0 0 1.5px #1b1b1b; }

@media (max-width: 900px) {
  .editable { --cols: 2 !important; }
}
@media (max-width: 520px) {
  .building:not(.editable) :is(.who b, .time) { font-size: 1.2rem; }
  .plate { padding-inline: 0.15rem; column-gap: 0.4rem; }
  .who span, .time small, .mood { font-size: 0.925rem; }
  .n5:not(.editable) ul, .n6:not(.editable) ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .editable li:has(.fields) { grid-column: 1 / -1; }
  /* Small rooms: the word moves out of the picture */
  li { display: grid; align-content: start; } .scene { overflow: visible; aspect-ratio: auto; } .scene :deep(.room) { height: auto; aspect-ratio: 360 / 218; border-radius: calc(var(--radius) * 0.7); }
  .mood { position: static; background: none; color: inherit; box-shadow: none; padding: 0.4rem 0.15rem 0; }
  .plate { padding-top: 0.2rem; }
  .cost { min-height: 4.6rem; } .time i { display: none; }
}
</style>
