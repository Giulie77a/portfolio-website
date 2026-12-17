<script setup lang="ts">
/** Text running along a curve that still shows its pen-tool handles. */
const el = ref<SVGSVGElement>()
const path = 'M-60 250 C 260 250 330 70 720 90 S 1180 330 1500 150'
const phrase = 'Nice to look at  •  Easy to use  •  '
const run = phrase.repeat(10)
let ctx: gsap.Context | undefined

onMounted(() => {
  if (reducedMotion()) return
  ctx = gsap.context(() => {
    const text = el.value!.querySelector('text')!
    const unit = text.getComputedTextLength() / 10
    const state = { x: 0 }
    const tp = el.value!.querySelector('textPath')!
    const loop = gsap.to(state, {
      x: -unit, duration: 9, ease: 'none', repeat: -1,
      onUpdate: () => tp.setAttribute('startOffset', String(state.x)),
    })
    ScrollTrigger.create({
      trigger: el.value!, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
    })
  }, el.value)
})
onUnmounted(() => ctx?.revert())
</script>

<template>
  <div class="marquee">
    <p class="sr-only">Nice to look at, easy to use.</p>
    <svg ref="el" viewBox="0 0 1440 340" aria-hidden="true">
      <path :d="`${path} V -20 H -60 Z`" class="above" />
      <path :d="path" class="band" />
      <path id="pen-curve" :d="path" fill="none" />
      <text dy="22"><textPath href="#pen-curve">{{ run }}</textPath></text>
      <g class="pen">
        <path d="M333 11 1113 51" />
        <rect x="714" y="22" width="18" height="18" />
        <circle cx="333" cy="11" r="9" /><circle cx="1113" cy="51" r="9" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.marquee { background: var(--paper); overflow-x: clip; }
svg { width: 100%; min-width: 900px; margin-left: 50%; translate: -50%; overflow: visible; }
.above { fill: var(--tint); transition: fill 0.4s; }
.band { fill: none; stroke: var(--pop); stroke-width: 118; }
text { font-family: var(--display); font-weight: 800; font-variation-settings: 'wdth' 90; font-size: 62px; fill: var(--on-pop); white-space: pre; }
.pen { fill: var(--paper); stroke: var(--ink); stroke-width: 2.5; }
</style>
