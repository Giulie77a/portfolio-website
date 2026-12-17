<script setup lang="ts">
/** The process as a user flow. Connectors are measured from the real cards, then drawn on scroll. */
const steps = [
  { title: 'Listen', text: 'Who is this for, and what are they trying to get done? I start there and take a lot of notes.' },
  { title: 'Sketch', text: 'Rough wireframes, and plenty of them. Cheap to draw, easy to throw away.' },
  { title: 'Design', text: 'Type, colour, spacing and states. This is where it starts to look like yours.' },
  { title: 'Test', text: 'A clickable prototype in front of real people. They always find something.' },
  { title: 'Hand over', text: 'Tidy files, reusable components and specs developers can build from.' },
]
const root = ref<HTMLElement>()
const paths = ref<string[]>([])
const dims = ref({ w: 1, h: 1 })
let ctx: gsap.Context | undefined
let observer: ResizeObserver | undefined

function measure() {
  if (!root.value) return
  const cards = [...root.value.querySelectorAll<HTMLElement>('.step')]
  dims.value = { w: root.value.offsetWidth, h: root.value.offsetHeight }
  paths.value = cards.slice(1).map((b, i) => {
    const a = cards[i]!
    const x1 = a.offsetLeft + a.offsetWidth / 2
    const y1 = a.offsetTop + a.offsetHeight
    const x2 = b.offsetLeft + b.offsetWidth / 2
    const y2 = b.offsetTop
    // Cards that overlap vertically are joined side to side, like prototype noodles
    if (y2 < y1 + 20) {
      const right = x2 > x1
      const sx = right ? a.offsetLeft + a.offsetWidth : a.offsetLeft
      const sy = a.offsetTop + a.offsetHeight * 0.28
      return `M${sx} ${sy} C ${sx + (x2 - sx) * 0.7} ${sy} ${x2} ${sy + (y2 - sy) * 0.2} ${x2} ${y2}`
    }
    const pull = (y2 - y1) * 0.6
    return `M${x1} ${y1} C ${x1} ${y1 + pull} ${x2} ${y2 - pull} ${x2} ${y2}`
  })
}

onMounted(async () => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(root.value!)
  await nextTick()
  if (reducedMotion() || !root.value) return
  ctx = gsap.context(() => {
    const cards = gsap.utils.toArray<HTMLElement>('.step')
    gsap.utils.toArray<SVGPathElement>('.draw').forEach((p, i) => {
      gsap.fromTo(p, { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: cards[i]!, start: 'center 60%', endTrigger: cards[i + 1]!, end: 'top 55%', scrub: 0.5 },
      })
    })
    cards.forEach((c) => {
      gsap.from(c.querySelector('.art'), {
        scale: 0.4, rotate: -14, duration: 0.8, ease: 'back.out(2)',
        scrollTrigger: { trigger: c, start: 'top 65%' },
      })
    })
  }, root.value)
})
onUnmounted(() => {
  observer?.disconnect()
  ctx?.revert()
})
</script>

<template>
  <div ref="root" class="flow">
    <svg class="lines" :viewBox="`0 0 ${dims.w} ${dims.h}`" aria-hidden="true">
      <g v-for="(d, i) in paths" :key="i">
        <path :d="d" class="track" />
        <path :d="d" class="draw" pathLength="1" />
      </g>
    </svg>
    <ol>
      <li v-for="(s, i) in steps" :key="s.title" class="step">
        <svg class="art" viewBox="0 0 120 96" aria-hidden="true">
          <template v-if="i === 0">
            <path class="pop" d="M14 10h62a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H34L18 64V52h-4A10 10 0 0 1 4 42V20a10 10 0 0 1 10-10z" />
            <path class="paper" d="M62 42h44a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9h-3v11L90 80H62a9 9 0 0 1-9-9V51a9 9 0 0 1 9-9z" />
            <path class="line" d="M67 56h34M67 66h22" />
          </template>
          <template v-else-if="i === 1">
            <rect class="paper" x="8" y="6" width="104" height="84" rx="8" />
            <path class="line" d="M18 18h40v34H18zM18 18l40 34M58 18 18 52M70 20h30M70 32h30M70 44h18M18 66h82M18 78h52" />
          </template>
          <template v-else-if="i === 2">
            <rect class="paper" x="8" y="6" width="104" height="84" rx="8" />
            <rect class="pop" x="18" y="16" width="42" height="38" rx="6" />
            <circle class="ink" cx="86" cy="35" r="18" />
            <path class="tint" d="M18 78 39 60l21 18z" />
            <rect class="pop" x="70" y="62" width="32" height="16" rx="8" />
          </template>
          <template v-else-if="i === 3">
            <rect class="pop" x="6" y="22" width="92" height="38" rx="19" />
            <path class="line light" d="M28 41h40" />
            <path class="paper" d="m66 42 44 22-19 5-9 18z" />
          </template>
          <template v-else>
            <path class="pop" d="m60 6 18 18-18 18-18-18zM60 54l18 18-18 18-18-18z" />
            <path class="ink" d="m36 30 18 18-18 18-18-18zM84 30l18 18-18 18-18-18z" />
          </template>
        </svg>
        <h3>{{ s.title }}</h3>
        <p>{{ s.text }}</p>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.flow { position: relative; }
.lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lines path { fill: none; stroke: var(--pop-text); stroke-width: clamp(5px, 0.75vw, 11px); stroke-linecap: round; }
.track { opacity: 0.2; }
.draw { stroke-dasharray: 1; }
ol { display: grid; grid-template-columns: repeat(12, 1fr);  position: relative; }
.step {
  position: relative; background: var(--shade); box-shadow: var(--edge); border-radius: calc(var(--radius) * 1.4);
  padding: clamp(1.25rem, 2.2vw, 2.25rem); grid-column: 1 / span 5;
}
.step + .step { margin-top: -4rem; }
.step:nth-child(2) { grid-area: 2 / 8 / auto / span 5; }
.step:nth-child(3) { grid-area: 3 / 2 / auto / span 5; }
.step:nth-child(4) { grid-area: 4 / 8 / auto / span 5; }
.step:nth-child(5) { grid-area: 5 / 1 / auto / span 5; }
.step:nth-child(even) { background: var(--tint); }
.art { width: clamp(6.5rem, 11vw, 10.5rem); margin-bottom: 1.5rem; stroke: var(--ink); stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; overflow: visible; }
.art .pop { fill: var(--pop); } .art .paper { fill: var(--paper); } .art .ink { fill: var(--ink); } .art .tint { fill: var(--tint); }
.art .line { fill: none; } .art .light { stroke: var(--on-pop); stroke-width: 5; }
h3 { font: 800 clamp(2.1rem, 4vw, 3.75rem)/0.95 var(--display); font-variation-settings: 'wdth' 80; letter-spacing: -0.02em; }
.step p { margin-top: 0.75rem; max-width: 28rem; }
@media (max-width: 720px) {
  .step + .step { margin-top: 3.5rem; }
  .step:nth-child(n) { grid-column: 1 / span 10; }
  .step:nth-child(even) { grid-column: 3 / span 10; }
}
</style>
