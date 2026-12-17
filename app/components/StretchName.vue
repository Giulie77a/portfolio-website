<script setup lang="ts">
/**
 * The name as a text box in a design tool. It always fills the line; pulling the
 * bottom handle drives the font's real width axis, so letters get tall and narrow
 * or short and wide without ever being scaled out of shape.
 */
const props = defineProps<{ text: string }>()
const NARROWEST = 50
const WIDEST = 150

const root = ref<HTMLElement>()
const box = ref<HTMLElement>()
const size = ref({ w: 0, h: 0 })
const limits = ref({ min: 0, max: 0 })
const held = ref(false)
// Box height measured at a range of font widths, shortest (widest letters) first
let table: { wdth: number; font: number; h: number }[] = []
let grab = 0
let tween: gsap.core.Tween | undefined
let observer: ResizeObserver | undefined
let lastWidth = 0

function setType(wdth: number, font: number) {
  box.value!.style.setProperty('--w', wdth.toFixed(2))
  box.value!.style.setProperty('--size', `${font.toFixed(2)}px`)
}

function measure() {
  const target = root.value!.clientWidth
  const probe = box.value!.querySelector('h1')!
  const cap = Math.max(window.innerHeight * 0.5, 150)
  table = []
  probe.style.width = 'max-content'
  for (let wdth = WIDEST; wdth >= NARROWEST; wdth -= 5) {
    setType(wdth, 100)
    const font = (100 * (target - 4)) / probe.getBoundingClientRect().width
    setType(wdth, font)
    const h = box.value!.getBoundingClientRect().height
    if (table.length > 2 && h > cap) break
    table.push({ wdth, font, h })
  }
  probe.style.width = ''
  limits.value = { min: Math.round(table[0]!.h), max: Math.round(table.at(-1)!.h) }
}

function apply(height: number) {
  const h = Math.min(table.at(-1)!.h, Math.max(table[0]!.h, height))
  const i = Math.max(1, table.findIndex((r) => r.h >= h))
  const a = table[i - 1]!
  const b = table[i]!
  const t = (h - a.h) / (b.h - a.h)
  setType(a.wdth + (b.wdth - a.wdth) * t, a.font + (b.font - a.font) * t)
  size.value = { w: root.value!.clientWidth, h: Math.round(h) }
}

function animateTo(height: number, duration = 0.5, ease = 'power3.out', delay = 0) {
  tween?.kill()
  if (reducedMotion()) return apply(height)
  const state = { h: size.value.h }
  tween = gsap.to(state, { h: height, duration, ease, delay, onUpdate: () => apply(state.h) })
}

function down(e: PointerEvent) {
  tween?.kill()
  held.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  grab = e.clientY - box.value!.getBoundingClientRect().bottom
}
function move(e: PointerEvent) {
  if (held.value) apply(e.clientY - grab - box.value!.getBoundingClientRect().top)
}
function key(e: KeyboardEvent) {
  const step = { ArrowDown: 12, ArrowRight: 12, ArrowUp: -12, ArrowLeft: -12 }[e.key]
  if (step) {
    tween?.kill()
    apply(size.value.h + step)
  } else if (e.key === 'Home') animateTo(limits.value.min)
  else if (e.key === 'End') animateTo(limits.value.max)
  else return
  e.preventDefault()
}

onMounted(async () => {
  await document.fonts?.load("900 100px 'Anybody Variable'").catch(() => {})
  if (!root.value) return
  measure()
  lastWidth = root.value.clientWidth
  if (reducedMotion()) apply(limits.value.max)
  else {
    apply(limits.value.min)
    animateTo(limits.value.max, 1.6, 'elastic.out(1, 0.6)', 0.3)
  }
  observer = new ResizeObserver(() => {
    // Height changes are ours; only a new width needs measuring again
    if (!root.value || root.value.clientWidth === lastWidth) return
    lastWidth = root.value.clientWidth
    tween?.kill()
    measure()
    apply(limits.value.max)
  })
  observer.observe(root.value)
})
onUnmounted(() => {
  tween?.kill()
  observer?.disconnect()
})
</script>

<template>
  <div ref="root" class="stretch">
    <div ref="box" class="box" :class="{ held }">
      <h1>{{ props.text }}</h1>
      <i class="corner tl" /><i class="corner tr" /><i class="corner bl" /><i class="corner br" />
      <button
        class="handle" type="button" role="slider" aria-label="Stretch the name" aria-orientation="vertical"
        :aria-valuemin="limits.min" :aria-valuemax="limits.max" :aria-valuenow="size.h"
        @pointerdown="down" @pointermove="move" @pointerup="held = false" @pointercancel="held = false"
        @keydown="key"
      ><span /></button>
      <output v-show="size.w" class="size" aria-hidden="true">{{ size.w }} × {{ size.h }}</output>
    </div>
  </div>
</template>

<style scoped>
.stretch { width: 100%; }
.box { --w: 75; --size: 22vw; position: relative; width: 100%; border: 2px solid var(--pop-text); }
h1 {
  font-family: var(--display); font-weight: 900; font-size: var(--size); line-height: 0.72;
  font-variation-settings: 'wdth' var(--w); text-transform: uppercase; white-space: nowrap;
  padding: 0.12em 0.04em 0; color: var(--pop-text); user-select: none;
}
:root[data-wireframe] h1 {
  color: #fff; -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill;
}
.corner { position: absolute; width: 11px; height: 11px; background: var(--paper); border: 2px solid var(--pop-text); }
.tl { top: -6px; left: -6px; } .tr { top: -6px; right: -6px; }
.bl { bottom: -6px; left: -6px; } .br { bottom: -6px; right: -6px; }
.handle {
  position: absolute; left: 50%; bottom: -23px; translate: -50%; width: min(50%, 14rem); height: 44px;
  display: grid; place-items: center; cursor: ns-resize; touch-action: none;
}
.handle span {
  width: 72px; height: 16px; border-radius: 99px; background: var(--paper);
  border: 2px solid var(--pop-text); transition: scale 0.3s var(--ease), background 0.2s;
}
.handle:hover span, .held .handle span { scale: 1.2; background: var(--pop); }
.size {
  position: absolute; top: calc(100% + 12px); right: 0;
  background: var(--pop); color: var(--on-pop); box-shadow: var(--edge);
  font-size: 0.85rem; font-weight: 550; padding: 0.1rem 0.5rem; border-radius: 4px;
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
</style>
