<script setup lang="ts">
/** The full tool: the same building and sun as the hero, now with people you can change. */
const o = useOverlap()
const copied = ref('')
const manual = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
async function copy(what: 'times' | 'note') {
  const text = what === 'times' ? o.inviteText.value : o.insteadText.value
  clearTimeout(timer)
  try {
    await navigator.clipboard.writeText(text)
    copied.value = what
    manual.value = ''
    timer = setTimeout(() => { copied.value = '' }, 2500)
  } catch { manual.value = text }
}
const total = computed(() => o.rooms.value.reduce((a, r) => a + r.cost.points, 0))
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <section class="planner" :class="{ dark: o.dark.value }" :style="{ '--sky': o.sky.value }" aria-labelledby="planner-title">
    <div class="wrap">
      <div class="top">
        <h2 id="planner-title" class="display" tabindex="-1">Now put your team in</h2>
        <p class="lead">Change the cities and hours, or add yourself. Every room shows what a one-hour meeting costs that person.</p>
      </div>

      <div class="settings">
        <label>Day<input type="date" :value="o.day.value" min="2020-01-01" max="2035-12-31" @change="($event.target as HTMLInputElement).value && (o.day.value = ($event.target as HTMLInputElement).value)"></label>
        <label>The sun follows<select :value="o.home.value.id" @change="o.follow(($event.target as HTMLSelectElement).value)"><option v-for="p in o.team.value" :key="p.id" :value="p.id">{{ p.name }}, {{ p.city }}</option></select></label>
        <button type="button" :disabled="o.hasYou.value || o.team.value.length >= 6" @click="o.addYou">Add yourself</button>
        <button type="button" :disabled="o.team.value.length >= 6" @click="o.addTeammate">Add a teammate</button>
        <button type="button" class="plain" @click="o.reset">Start again</button>
      </div>

      <div class="stage">
        <OverlapSun class="control" />
        <OverlapBuilding editable />
      </div>

      <div class="result">
        <div class="say">
          <p class="big">{{ o.verdict.value }}</p>
          <p class="sum"><b>{{ total }} {{ total === 1 ? 'point' : 'points' }}</b> for the whole group. {{ o.isFair.value ? 'It doesn’t get fairer than this on this day.' : '' }}</p>
        </div>
        <div class="do">
          <button type="button" class="main" @click="o.findFair">Find a fair time</button>
          <button type="button" @click="copy('times')">{{ copied === 'times' ? 'Copied' : 'Copy everyone’s local time' }}</button>
          <p aria-live="polite" class="why">{{ o.said.value }}</p>
          <div v-if="o.hopeless.value" class="instead">
            <p><b>Maybe don’t have this meeting.</b> Every time on this day costs somebody sleep. You could write it down instead, or take turns, as shown below.</p>
            <button type="button" @click="copy('note')">{{ copied === 'note' ? 'Copied' : 'Copy a kind “let’s write” message' }}</button>
          </div>
          <label v-if="manual" class="manual">Your browser blocked copying. Select the text here instead:<textarea readonly rows="6" :value="manual" @focus="($event.target as HTMLTextAreaElement).select()" /></label>
          <p class="sr-only" aria-live="polite">{{ copied ? 'Copied to the clipboard' : '' }}</p>
        </div>
      </div>

      <details class="rules">
        <summary>How the points work</summary>
        <div>
          <p>This is my opinion as a designer, not science. A meeting lasts one hour, and the worst quarter of that hour counts.</p>
          <ul>
            <li><b>0</b>At work anyway</li><li><b>1</b>Free time</li><li><b>2</b>A day off</li><li><b>3</b>Waking up or winding down</li><li><b>8</b>Asleep</li>
          </ul>
          <p>A fair time first makes the worst deal as small as possible, and only then looks at the total. I assume eight hours of sleep, placed opposite the working day, and weekends on Saturday and Sunday (one extra point for waking up or winding down). Daylight is simplified: here the sun rises at 06:00 everywhere.</p>
        </div>
      </details>
    </div>
  </section>
</template>

<style scoped>
.planner { --fg: var(--o-ink); background: var(--sky); color: var(--fg); padding-block: clamp(4rem, 8vw, 7.5rem) clamp(3rem, 6vw, 5.5rem); position: relative; isolation: isolate; overflow: clip; transition: background 0.35s, color 0.35s; }
.planner.dark { --fg: var(--o-cream); }
.dark :focus-visible { outline-color: var(--o-sun); }
.top { display: grid; gap: 1.5rem; }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; max-width: 52rem; }
.settings { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; margin-top: 2rem; }
.settings label { display: grid; gap: 0.25rem; font-weight: 600; font-size: 0.95rem; }
.settings :is(input, select) { font: 500 1rem/1.2 var(--body); color: var(--o-ink); background: #fff; border: 1.5px solid var(--o-ink); border-radius: 99px; min-height: 2.75rem; padding: 0 1rem; max-width: 100%; }
button { min-height: 2.75rem; padding: 0 1.2rem; border-radius: 99px; font-weight: 600; box-shadow: inset 0 0 0 1.5px currentColor; }
button:hover:not(:disabled) { background: var(--o-cream); color: var(--o-ink); }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.plain { box-shadow: none; text-decoration: underline; text-underline-offset: 0.25em; padding-inline: 0.5rem; }
.stage { margin-top: 2.5rem; }
.stage :deep(.sun-control) { --arc: clamp(9rem, 17vw, 15rem); max-width: 100%; }
.stage :deep(.building) { border-radius: calc(var(--radius) * 1.4); }

.result { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 2rem clamp(2rem, 5vw, 5rem); margin-top: clamp(2rem, 4vw, 3.5rem); }
.big { font: 800 clamp(2.1rem, 4.2vw, 4.25rem)/0.98 var(--display); font-variation-settings: 'wdth' 78; letter-spacing: -0.015em; text-wrap: balance; min-height: 2.94em; }
.sum { margin-top: 1rem; font-size: 1.15rem; min-height: 1.5em; }
.do { display: flex; flex-wrap: wrap; gap: 0.6rem; align-content: start; }
.do .main { background: var(--o-sun); color: var(--o-ink); box-shadow: inset 0 0 0 1.5px var(--o-ink); padding-inline: 1.6rem; }
.why { flex-basis: 100%; font-size: 1.15rem; font-weight: 500; margin-top: 0.6rem; text-wrap: pretty; min-height: 3em; }
.instead { flex-basis: 100%; display: grid; gap: 0.9rem; justify-items: start; padding: 1.25rem 1.4rem; border-radius: var(--radius); background: var(--o-cream); color: var(--o-ink); box-shadow: var(--edge); }
.instead button:hover { background: var(--o-sun); }
.manual { flex-basis: 100%; display: grid; gap: 0.4rem; } .manual textarea { font: inherit; color: var(--o-ink); background: #fff; border-radius: var(--radius); padding: 0.8rem; width: 100%; }
.rules { margin-top: 2rem; border-top: 1.5px solid currentColor; }
summary { cursor: pointer; min-height: 2.75rem; padding-top: 0.8rem; font-weight: 600; font-size: 1.15rem; }
.rules > div { display: grid; gap: 1rem; padding-block: 0.75rem 0.5rem; } .rules p { max-width: 62rem; font-size: 1.1rem; text-wrap: pretty; }
.rules ul { display: flex; flex-wrap: wrap; gap: 0.5rem 2rem; } .rules li { display: flex; align-items: baseline; gap: 0.5rem; } .rules li b { font: 800 1.8rem/1 var(--display); font-variation-settings: 'wdth' 80; }
:root[data-wireframe] .planner { --sky: #fff !important; --fg: #1b1b1b; }

@media (max-width: 900px) {
  .result { grid-template-columns: minmax(0, 1fr); }
  /* The sun moves under the rooms and stays by your thumb */
  .stage { display: flex; flex-direction: column; margin-inline: calc(var(--gutter) * -1); }
  .stage :deep(.building) { border-radius: 0; padding-inline: var(--gutter); }
  .stage .control { order: 1; position: sticky; bottom: 0; z-index: 6; background: var(--sky); border-top: 1.5px solid currentColor; transition: background 0.35s; overflow: clip; --arc: 5.5rem; --size: 3.75rem; }
  .stage .control :deep(.dial) { margin-top: -2.4rem; padding-bottom: 0.6rem; } .stage .control :deep(.hint), .stage .control :deep(.hour) { display: none; }
  .settings label { flex: 1 1 9rem; min-width: 0; } .settings :is(input, select) { width: 100%; }
  .big { min-height: 0; }
}
</style>
