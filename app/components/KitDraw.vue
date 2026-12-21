<script setup lang="ts">
import { brands, fonts } from '~/utils/kit'
/** The graphic side: ideas for the health indicator, how the level is drawn, three identities and the shared foundations. */
const ideas = [
  { id: 'light', name: 'Traffic light', why: 'Everyone knows it, but it mostly speaks in colour.', out: true },
  { id: 'score', name: 'Score', why: '87 looks fine, even when nobody can read the button.', out: true },
  { id: 'face', name: 'Mood', why: 'Friendly, until it frowns at your brand.', out: true },
  { id: 'level', name: 'Spirit level', why: 'You can see it without colour, and it has one clear goal.', out: false },
]
const feel: Record<string, string> = {
  books: 'Soft paper, an old-style serif and small corners. Nothing shouts.',
  shoes: 'Heavy letters, full pills and lime on black. Everything shouts.',
  bank: 'One plain typeface, square corners and navy. It means business.',
}
const spaces = [12, 14, 17, 20]
const rounds = [0, 6, 16, 30]
</script>

<template>
  <section class="wrap" aria-labelledby="kit-draw">
    <h2 id="kit-draw" class="display">The drawing board</h2>
    <p class="lead">A design system needs drawing as much as it needs rules. These are the ideas behind the level, the three brands and the small parts they share.</p>

    <div class="block">
      <div class="head"><h3>Four ways to say “something’s off”</h3><p>Same message, four drawings. I put them next to each other to see which one works in black and white.</p></div>
      <ul class="ideas">
        <li v-for="i in ideas" :key="i.id" :class="{ won: !i.out }">
          <div class="art" aria-hidden="true">
            <svg v-if="i.id === 'light'" viewBox="0 0 160 120"><rect x="56" y="6" width="48" height="108" rx="24" /><circle class="l" cx="80" cy="28" r="13" /><circle class="l" cx="80" cy="60" r="13" /><circle class="p" cx="80" cy="92" r="13" /></svg>
            <svg v-else-if="i.id === 'score'" viewBox="0 0 160 120"><circle class="n" cx="80" cy="60" r="46" /><circle class="n q" cx="80" cy="60" r="46" pathLength="100" /><text x="80" y="73">87</text></svg>
            <svg v-else-if="i.id === 'face'" viewBox="0 0 160 120"><circle class="p" cx="80" cy="60" r="48" /><path class="n" d="M60 84q20-16 40 0M62 46v8M98 46v8" /></svg>
            <KitVial v-else class="big" :lean="0.7" />
          </div>
          <h4>{{ i.name }}</h4><p>{{ i.why }}</p><p class="tag">{{ i.out ? 'Left behind' : 'This one' }}</p>
        </li>
      </ul>
    </div>

    <div class="block split">
      <div class="head"><h3>Drawn like a control</h3><p>The level is a pill inside a pill, the same shape as a button or a switch. Two lines mark the middle, and the bubble just fits between them. When it touches a line, something’s off.</p><p>The pink is loud on purpose. It’s far from the red people expect for errors, so the kit’s own tools don’t look like a warning.</p></div>
      <figure>
        <svg class="plan" viewBox="0 0 640 300" role="img" aria-label="Construction drawing of the spirit level on a square grid, with its height, the space between the two lines and the bubble measured">
          <path class="grid" d="M0 20H640M0 60H640M0 100H640M0 140H640M0 180H640M0 220H640M0 260H640M0 300H640M20 0V300M60 0V300M100 0V300M140 0V300M180 0V300M220 0V300M260 0V300M300 0V300M340 0V300M380 0V300M420 0V300M460 0V300M500 0V300M540 0V300M580 0V300M620 0V300" />
          <rect class="body" x="60" y="60" width="520" height="160" rx="24" /><rect class="tube" x="100" y="100" width="440" height="80" rx="40" /><path class="n" d="M260 100v80M380 100v80" /><rect class="bub" x="272" y="116" width="96" height="48" rx="24" />
          <path class="m" d="M260 240h120M260 233v14M380 233v14M36 100v80M29 100h14M29 180h14" /><text x="320" y="268">3 units</text><text x="36" y="90">2</text>
        </svg>
      </figure>
    </div>

    <div class="block">
      <div class="head"><h3>Three identities, one set of parts</h3><p>I pushed the brands as far apart as I could. If the kit holds for these three, it has a fair chance with yours.</p></div>
      <div class="boards">
        <KitSurface v-for="b in brands" :key="b.id" class="board" :theme="b.theme">
          <div class="top"><p class="logo">{{ b.name }}</p><KitThing :id="b.id" class="thing" /></div>
          <div class="mid">
            <p class="aa" aria-hidden="true">Aa</p>
            <p><b>{{ fonts[b.theme.font].label }}</b></p>
            <p>{{ feel[b.id] }}</p>
            <div inert aria-hidden="true" class="bits"><KitButton>Continue</KitButton><KitChoice type="checkbox" label="Ticked" :model-value="true" /></div>
          </div>
        </KitSurface>
      </div>
    </div>

    <div class="block">
      <h3>What they all share</h3>
      <div class="found">
        <div><svg v-for="d in ['m5 12.5 4.6 4.6L19 7.4', 'M12 4 21 20H3zM12 10v5M12 17v.6', 'M12 11v7M12 6v.8', 'm6 6 12 12M18 6 6 18', 'm6 9 6 6 6-6']" :key="d" viewBox="0 0 24 24" class="icon" aria-hidden="true"><path :d="d" /></svg><p><b>Icons</b>Five signs, drawn with the same line. In the checkout, a sign always comes with words.</p></div>
        <div><i v-for="s in spaces" :key="s" class="space" :style="{ width: `${s}px`, height: `${s}px` }" /><p><b>Spacing</b>From 12 to 20 px. The gap between fields grows with the controls, so a compact kit stays compact.</p></div>
        <div><i v-for="r in rounds" :key="r" class="round" :style="{ borderTopLeftRadius: `${r}px` }" /><p><b>Roundness</b>From 0 to 30 px. A corner never gets rounder than half the control.</p></div>
        <div><span class="sizes" aria-hidden="true"><b>Title</b><b>Label</b><span>Help text</span></span><p><b>Type</b>A title, a label and help text. The font changes with the brand, the order doesn’t.</p></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.block { margin-top: clamp(3rem, 6vw, 5.5rem); }
h3 { font: 800 clamp(1.8rem, 3vw, 2.75rem)/1 var(--display); font-variation-settings: 'wdth' 80; text-wrap: balance; }
.head { display: grid; gap: 0.9rem; align-content: center; } .head p { font-size: clamp(1.1rem, 1.3vw, 1.3rem); max-width: 44rem; text-wrap: pretty; }
.ideas { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-top: 1.75rem; }
.ideas li { padding: 1.25rem; border-radius: var(--radius); background: var(--shade); box-shadow: var(--edge); display: flex; flex-direction: column; gap: 0.35rem; }
.ideas .won { background: var(--k-tool); }
.art { height: 11rem; display: grid; place-items: center; } .art svg { height: 8.5rem; } .big { width: 88%; font-size: 1.35rem; rotate: -4deg; }
.art rect, .art circle, .n { fill: none; stroke: var(--ink); stroke-width: 5; stroke-linecap: round; } .art .l { fill: var(--k-sheet); } .art .p { fill: var(--k-tool); } .art .n { fill: none; } .art circle.n:not(.q) { stroke: var(--k-line); stroke-width: 9; } .art .q { stroke-width: 9; stroke-dasharray: 87 100; transform: rotate(-90deg); transform-origin: 80px 60px; }
.art text { font: 800 40px/1 var(--display); text-anchor: middle; fill: var(--ink); }
h4 { font: 800 1.6rem/1.05 var(--display); font-variation-settings: 'wdth' 80; } .ideas p { text-wrap: pretty; } .tag { margin-top: auto; padding-top: 0.6rem; font-weight: 650; }
.split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; }
.plan { width: 100%; background: var(--k-sheet); box-shadow: 0 0 0 1.5px var(--ink); } .grid { stroke: var(--k-bench); stroke-width: 1.5; fill: none; } :root[data-wireframe] .grid { stroke: #c4c4c4; }
.body { fill: var(--k-tool); } .tube { fill: var(--k-liquid); } .bub { fill: var(--k-sheet); } .tube, .bub { stroke: var(--ink); stroke-width: 6; } :root[data-wireframe] .body { stroke: #1b1b1b; stroke-width: 2; } .m { stroke: var(--ink); stroke-width: 2; fill: none; } .plan text { font: 600 18px/1 var(--body); text-anchor: middle; fill: var(--ink); } .plan .n { stroke-width: 6; }
.boards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-top: 1.75rem; }
.board { display: grid; grid-template-rows: auto 1fr; border-radius: var(--radius); overflow: hidden; box-shadow: 0 0 0 1.5px var(--ink); }
.top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; min-height: 11rem; padding: 1.5rem; background: var(--kt-brand); color: var(--kt-on-brand); --kt-ink: var(--kt-on-brand); }
.logo { font: var(--kt-weight) calc(clamp(1.8rem, 2.9vw, 3rem) * var(--kt-scale))/1 var(--kt-head); } .thing { width: 5.5rem; flex: none; }
.top .thing { padding: 0.8rem; background: var(--kt-page); border-radius: min(var(--kt-round), 20px); --kt-ink: var(--kt-border); }
.mid { display: flex; flex-direction: column; gap: 0.5rem; padding: 1.5rem; } .aa { font: var(--kt-weight) 6.5rem/1 var(--kt-head); } .mid p { text-wrap: pretty; } .bits { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; margin-top: auto; padding-top: 1rem; }
.found { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem clamp(1.5rem, 3vw, 3rem); margin-top: 1.5rem; }
.found > div { display: flex; flex-wrap: wrap; align-items: flex-end; align-content: space-between; gap: 0.6rem; min-height: 11rem; padding-top: 1.25rem; border-top: 2px solid var(--ink); } .found p { width: 100%; text-wrap: pretty; } .found p b { display: block; font-weight: 650; }
.icon { width: 2.1rem; fill: none; stroke: var(--ink); stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; }
.space { background: var(--k-tool); box-shadow: var(--edge); } .round { width: 3rem; height: 3rem; border: solid var(--ink); border-width: 4px 0 0 4px; }
.sizes { display: grid; line-height: 1.2; } .sizes b:first-child { font: 800 2.2rem/1 var(--display); font-variation-settings: 'wdth' 80; } .sizes span { font-size: 0.95rem; }
@media (max-width: 1100px) { .ideas, .found { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 900px) { .split, .boards { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 520px) { .ideas, .found { grid-template-columns: minmax(0, 1fr); } .found > div { min-height: 9rem; } .art { height: 9.5rem; } }
</style>
