<script setup lang="ts">
/** The whole identity on one board. Tiles drop in one by one, and can be replayed. */
const root = ref<HTMLElement>()
const colours = [
  { name: 'Dark green', hex: '#2B3922', v: 'dark' },
  { name: 'Leaf green', hex: '#467A30', v: 'leaf' },
  { name: 'Cherry red', hex: '#CC2718', v: 'red' },
  { name: 'Cream', hex: '#FFFAF0', v: 'cream' },
]
let ctx: gsap.Context | undefined
let play: gsap.core.Timeline | undefined

onMounted(() => {
  if (reducedMotion()) return
  ctx = gsap.context(() => {
    play = gsap.timeline({ scrollTrigger: { trigger: root.value!, start: 'top 70%' } })
    play.from('.tile', { scale: 0.55, y: 60, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.5)', stagger: 0.17 })
  }, root.value)
})
onUnmounted(() => ctx?.revert())
</script>

<template>
  <div ref="root">
    <div class="board">
      <div class="tile logo-tile" role="img" aria-label="The full logo, symbol and name side by side"><QahwaLogo /></div>
      <div v-for="c in colours" :key="c.v" class="tile swatch" :class="c.v"><b>{{ c.name }}</b><span>{{ c.hex }}</span></div>
      <div class="tile photo-tile photo"><img src="/work/qahwa/branch.jpg" alt="Ripening coffee cherries on the branch" width="1400" height="934" loading="lazy"></div>
      <div class="tile mark-tile" role="img" aria-label="The symbol on its own, on dark green"><QahwaMark light /></div>
      <div class="tile line-tile"><p>From the coffee belt to your best blend</p></div>
      <div class="tile cards-tile" role="img" aria-label="Two business cards"><span class="mini one"><QahwaLogo light /></span><span class="mini two"><QahwaMark /><i /><i /></span></div>
      <div class="tile pattern-tile" role="img" aria-label="A pattern made of cherries and leaves from the symbol">
        <svg width="100%" height="100%" aria-hidden="true">
          <defs>
            <pattern id="qahwa-pattern" width="112" height="112" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
              <g>
                <circle cx="28" cy="28" r="17" fill="var(--q-red)" /><path d="M33 17c-9 5-1 16-10 23" class="cut" />
                <path d="M66 14c-5 18 10 34 35 37C99 26 84 10 66 14Z" fill="var(--q-dark)" /><path d="M71 19q9 12 20 21" class="cut" />
                <circle cx="84" cy="84" r="17" fill="var(--q-cream)" /><path d="M89 73c-9 5-1 16-10 23" class="cut dark" />
                <path d="M10 70c-5 18 10 34 35 37C43 82 28 66 10 70Z" fill="var(--q-leaf-light)" /><path d="M15 75q9 12 20 21" class="cut" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#qahwa-pattern)" />
        </svg>
      </div>
    </div>
    <button class="again" type="button" @click="play?.restart()">Play it again</button>
  </div>
</template>

<style scoped>
.board {
  display: grid; gap: 0.75rem; grid-template-columns: repeat(6, 1fr); grid-auto-rows: clamp(8.5rem, 14vw, 14rem);
  grid-template-areas: 'l l l a b p' 'l l l c d p' 'm t t t g g' 'm k k k g g';
}
.tile { border-radius: var(--radius); overflow: hidden; display: grid; place-items: center; position: relative; box-shadow: var(--edge); }
.logo-tile { grid-area: l; background: var(--tint); } .logo-tile .logo { font-size: clamp(5rem, 11vw, 11rem); }
.swatch { place-content: end start; place-items: start; padding: 1rem; color: var(--q-cream); font-size: 0.95rem; line-height: 1.3; }
.dark { grid-area: a; background: var(--q-dark); } .leaf { grid-area: b; background: var(--q-leaf); } .red { grid-area: c; background: var(--q-red); }
.cream { grid-area: d; background: var(--q-cream); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
:root[data-wireframe] :is(.leaf, .red) { color: var(--ink); }
.photo-tile { grid-area: p; } .photo-tile img { width: 100%; height: 100%; object-fit: cover; }
.mark-tile { grid-area: m; background: var(--q-dark); } .mark-tile .mark { width: 72%; }
.line-tile { grid-area: t; background: var(--q-red); color: var(--q-cream); padding: 1.25rem 1.75rem; place-items: center start; }
.line-tile p { font: 800 clamp(1.9rem, 3.7vw, 3.7rem)/0.95 var(--display); font-variation-settings: 'wdth' 80; text-wrap: balance; }
:root[data-wireframe] .line-tile { color: var(--ink); }
.cards-tile { grid-area: g; background: var(--shade); }
.mini { position: absolute; width: 58%; aspect-ratio: 1.6; border-radius: 0.6rem; display: grid; place-items: center; box-shadow: 0 1rem 1.8rem rgb(43 57 34 / 0.22); }
.one { background: var(--q-dark); rotate: -9deg; top: 16%; left: 9%; } .one .logo { font-size: clamp(2rem, 4.4vw, 4.2rem); }
.two { background: var(--q-cream); rotate: 6deg; bottom: 15%; right: 8%; place-content: center start; place-items: start; gap: 0.4rem; padding: 9%; }
.two .mark { width: clamp(2rem, 4vw, 3.6rem); } .two i { width: 5rem; height: 0.3rem; border-radius: 9px; background: var(--q-dark); opacity: 0.25; } .two i + i { width: 3.2rem; }
.pattern-tile { grid-area: k; background: var(--q-leaf); }
.pattern-tile svg { position: absolute; inset: 0; }
.cut { fill: none; stroke: var(--q-leaf); stroke-width: 3; stroke-linecap: round; }
.cut.dark { stroke: var(--q-red); }
.again { margin-top: 1.25rem; min-height: 2.75rem; padding: 0 1.25rem; border-radius: 99px; background: var(--ink); color: var(--on-ink); font-weight: 550; }
.again:active { scale: 0.96; }
@media (prefers-reduced-motion: reduce) { .again { display: none; } }
@media (max-width: 800px) {
  .board { gap: 0.5rem; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 6.5rem; grid-template-areas: 'l l l l' 'l l l l' 'a a b b' 'c c d d' 'p p m m' 'p p m m' 't t t t' 'g g g g' 'g g g g' 'g g g g' 'k k k k'; }
}
</style>
