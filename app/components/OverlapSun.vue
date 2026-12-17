<script setup lang="ts">
import { clock } from '~/utils/overlap'
/** The sun is the control. Pointer: drag it or tap the arc. Keyboard and screen readers: a real range input underneath. */
const o = useOverlap()
const track = ref<HTMLElement>()
const held = ref(false)
const used = ref(false)
const focused = ref(false)

const x = computed(() => (o.minutes.value / 1440) * 100)
// Rounded, so the pre-built page and the browser agree to the last digit
const height = (share: number) => Math.round((100 - Math.sin(share * Math.PI) * 100) * 100) / 100
const y = computed(() => height(x.value / 100))
const path = `M${Array.from({ length: 41 }, (_, i) => `${i * 2.5} ${height(i / 40)}`).join('L')}`

function toPointer(e: PointerEvent) {
  const b = track.value!.getBoundingClientRect()
  o.setMinutes(((e.clientX - b.left) / b.width) * 1440)
}
function grab(e: PointerEvent) {
  if (e.button) return
  held.value = true
  used.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function drag(e: PointerEvent) { if (held.value) toPointer(e) }
function tap(e: MouseEvent) {
  used.value = true
  const b = track.value!.getBoundingClientRect()
  o.goTo(Math.max(0, Math.min(1425, Math.round(((e.clientX - b.left) / b.width) * 96) * 15)))
}
function nudge(n: number) { used.value = true; o.setMinutes(o.minutes.value + n) }
</script>

<template>
  <div class="sun-control" :class="{ dark: o.dark.value, held }">
    <div class="sky-box" @click="tap">
      <div ref="track" class="track">
        <div class="rings" :style="{ left: `${x}%`, top: `${y}%` }" aria-hidden="true"><i class="ring r2" /><i class="ring r1" /></div>
        <svg class="arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path :d="path" vector-effect="non-scaling-stroke" /></svg>
        <span v-for="h in [6, 12, 18]" :key="h" class="hour" :style="{ left: `${h / 0.24}%`, top: `${height(h / 24)}%` }" aria-hidden="true">{{ clock(h * 60) }}</span>
        <div
          class="sun" :class="{ focused }" :style="{ left: `${x}%`, top: `${y}%` }"
          @pointerdown="grab" @pointermove="drag" @pointerup="held = false" @pointercancel="held = false" @click.stop
        >
          <svg viewBox="-50 -50 100 100" aria-hidden="true">
            <circle class="disc" r="46" />
            <path class="crescent" d="M16-43A46 46 0 1 0 16 43A46 46 0 0 1 16-43Z" />
            <path class="grip" d="M-13-11-24 0-13 11M13-11 24 0 13 11" />
          </svg>
          <span v-if="!used" class="hint" aria-hidden="true">Drag me</span>
        </div>
      </div>
    </div>
    <div class="dial">
      <button type="button" aria-label="15 minutes earlier" :disabled="o.minutes.value === 0" @click="nudge(-15)">−</button>
      <p aria-hidden="true"><b>{{ clock(o.minutes.value) }}</b><span>in {{ o.home.value.city }}</span></p>
      <button type="button" aria-label="15 minutes later" :disabled="o.minutes.value === 1425" @click="nudge(15)">+</button>
      <input
        class="range" type="range" min="0" max="1425" step="15" aria-label="Meeting time, moves the sun" :value="o.minutes.value" :aria-valuetext="o.summary.value"
        @input="used = true; o.setMinutes(Number(($event.target as HTMLInputElement).value))" @focus="focused = ($event.target as HTMLElement).matches(':focus-visible')" @blur="focused = false"
      >
    </div>
  </div>
</template>

<style scoped>
.sun-control { --size: clamp(4rem, 6vw, 5.75rem); position: relative; }
.sky-box { position: relative; padding: calc(var(--size) / 2 + 0.25rem) calc(var(--size) / 2) 0; cursor: pointer; }
.track { position: relative; height: var(--arc, 8.5rem); }
.arc { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.arc path { fill: none; stroke: currentColor; stroke-width: 2; stroke-dasharray: 2 9; stroke-linecap: round; }
.hour { position: absolute; translate: -50% 0.9rem; font-size: 0.9rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.sun { position: absolute; width: var(--size); height: var(--size); translate: -50% -50%; touch-action: none; cursor: grab; transition: left 0.12s linear, top 0.12s linear; z-index: 2; user-select: none; -webkit-user-select: none; }
.held .sun { cursor: grabbing; }
.sun svg { position: relative; width: 100%; height: 100%; overflow: visible; transition: scale 0.35s var(--ease); }
.sun:hover svg, .held .sun svg { scale: 1.08; }
.rings { position: absolute; z-index: -1; width: var(--size); height: var(--size); translate: -50% -50%; pointer-events: none; transition: left 0.12s linear, top 0.12s linear; }
.ring { position: absolute; left: 50%; top: 50%; translate: -50% -50%; border-radius: 50%; background: #fff; pointer-events: none; transition: opacity 0.4s; }
.r1 { width: 230%; height: 230%; opacity: 0.3; } .r2 { width: 420%; height: 420%; opacity: 0.2; }
.dark .r1 { opacity: 0.07; } .dark .r2 { opacity: 0.05; }
.disc { fill: var(--o-sun); stroke: var(--o-ink); stroke-width: 2.5; transition: fill 0.4s; }
.dark .disc { fill: #8f7bd0; stroke: var(--o-moon); }
.crescent { fill: var(--o-moon); opacity: 0; transition: opacity 0.4s; }
.dark .crescent { opacity: 1; }
.grip { fill: none; stroke: var(--o-ink); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.sun.focused { outline: 3px solid currentColor; outline-offset: 4px; border-radius: 50%; }
.hint { position: absolute; left: 50%; bottom: calc(100% + 0.35rem); translate: -50%; white-space: nowrap; padding: 0.25rem 0.8rem; border-radius: 99px; background: var(--o-ink); color: var(--o-cream); font-weight: 600; font-size: 0.9rem; pointer-events: none; }
.dark .hint { background: var(--o-cream); color: var(--o-ink); }

.dial { position: relative; display: flex; justify-content: center; align-items: center; gap: 0.9rem; width: fit-content; margin: calc(var(--arc, 8.5rem) * -0.5) auto 0; padding-bottom: 1rem; }
.dial p { text-align: center; line-height: 1.1; min-width: 8.5rem; }
.dial b { display: block; font: 800 clamp(2.2rem, 3.4vw, 3.2rem)/0.95 var(--display); font-variation-settings: 'wdth' 80; font-variant-numeric: tabular-nums; }
.dial span { font-weight: 600; font-size: 0.975rem; }
.dial button { width: 2.75rem; height: 2.75rem; border-radius: 50%; box-shadow: inset 0 0 0 1.5px currentColor; font-size: 1.4rem; line-height: 1; font-weight: 600; flex: none; background: var(--sky); }
.dial button:hover:not(:disabled) { background: var(--o-sun); color: var(--o-ink); }
.dial button:disabled { opacity: 0.45; cursor: not-allowed; }
.range { position: absolute; inset: auto 0 0; width: 100%; height: 1px; opacity: 0; pointer-events: none; }
:root[data-wireframe] .ring { background: none; box-shadow: inset 0 0 0 1px #1b1b1b; opacity: 0.25; }
:root[data-wireframe] .dark .disc { fill: #c4c4c4; stroke: #1b1b1b; }
:root[data-wireframe] .crescent { stroke: #1b1b1b; stroke-width: 2; }
@media (max-width: 520px) { .hour { display: none; } }
</style>
