<script setup lang="ts">
/** The end of the case study: decisions, measurements and what nobody has tested yet. */
withDefaults(defineProps<{ part: 'decisions' | 'results' }>(), {})
const todo = import.meta.dev ? 'Only you can see this box. Check that the role text is right. Import the token file into an empty Penpot file and tell Claude if it worked. Then run five short tests, with at least one person who uses a screen reader or only a keyboard, and replace the “Not tested yet” lines with what really happened.' : ''

// Measured on 21 December 2026 on the contact step, in Chrome, at 1440 px, for all three brands
const rows = [
  { what: 'Texts that are hard to read', bare: '4 of 9', kit: '0 of 19' },
  { what: 'Fields with a label that stays', bare: '0 of 2', kit: '2 of 2' },
  { what: 'Controls the Tab key can’t reach', bare: '2 of 4', kit: '0 of 4' },
  { what: 'Smallest thing to press', bare: '14 px', kit: '44 px' },
  { what: 'Focus ring on every stop', bare: 'No', kit: 'Yes' },
  { what: 'Errors explained in words', bare: '0 of 2', kit: '2 of 2' },
  { what: 'Keyboard traps', bare: 'None', kit: 'None' },
  { what: 'You can finish without a mouse', bare: 'No', kit: 'Yes' },
]
const known = [
  { head: 'Checked', lean: 0, items: ['The contrast maths, with 15 automatic tests', 'A fix for every one of 216 brand colours, on all three pages', 'The whole checkout, using only the keyboard'] },
  { head: 'My opinion', lean: 0.45, items: ['Changing the words on a button is kinder than changing its colour', 'Below 44 px deserves a tip, even though 24 px is allowed', 'Eight components are enough for one checkout'] },
  { head: 'Not tested yet', lean: 1, items: ['Do people understand the level without explanation?', 'Do they trust a fix they didn’t choose?', 'What does the checkout sound like in a real screen reader?'] },
]
</script>

<template>
  <section v-if="part === 'decisions'" class="wrap" aria-labelledby="kit-decisions">
    <h2 id="kit-decisions" class="display">Three decisions, and what they cost</h2>
    <div class="decisions">
      <section class="decision">
        <div class="why">
          <h3 class="display">Leave the brand alone</h3>
          <p>One colour can’t always do every job. On a dark page, no colour exists that carries white words and also works as a link.</p>
          <p>So buttons, links, selected options and the focus ring each have their own token. They follow the brand until one of them fails, and then only that one moves.</p>
          <p><b>The cost:</b> four colours to look after instead of one.</p>
        </div>
        <div class="show tree" role="img" aria-label="A yellow brand colour with four tokens below it. The button is still yellow. Link, selected and focus have moved to darker yellows.">
          <span class="root">Brand</span>
          <ul><li style="--c: #ffd400; --t: #000">Button</li><li style="--c: #8c740c; --t: #fff">Link</li><li style="--c: #b09209; --t: #000">Selected</li><li style="--c: #b09209; --t: #000">Focus</li></ul>
        </div>
      </section>
      <section class="decision">
        <div class="why">
          <h3 class="display">Keep the yellow</h3>
          <p>In my first version, “Fix it” darkened a button until white words passed. It worked, and a happy yellow turned olive.</p>
          <p>Black or white always passes on any colour, at 4.5:1 or better. So now the words change first and the colour stays.</p>
          <p><b>The cost:</b> a brand that insists on white words has to ask for the darker button in the list of checks.</p>
        </div>
        <div class="show twins"><figure><span style="background: #8c740c; color: #fff">Continue</span><figcaption>First version</figcaption></figure><figure><span style="background: #ffd400; color: #000">Continue</span><figcaption>Now</figcaption></figure></div>
      </section>
      <section class="decision">
        <div class="why">
          <h3 class="display">A level, not a score</h3>
          <p>A score out of 100 invites people to stop at 90. But if the button can’t be read, the other nine checks don’t help.</p>
          <p>A spirit level is either level or it isn’t. The bubble moves, the bar tilts and a sentence says why, so nothing depends on colour.</p>
          <p><b>The cost:</b> it takes up space. On a phone, a smaller one has to follow you down the page.</p>
        </div>
        <div class="show vials" aria-hidden="true"><KitVial :lean="0" /><KitVial :lean="0.2" /><KitVial :lean="1" /></div>
      </section>
    </div>
  </section>

  <div v-else>
    <section class="wrap" aria-labelledby="kit-results">
      <h2 id="kit-results" class="display">Same shop, measured twice</h2>
      <p class="lead">I measured the contact step in both versions, for all three brands. Only the size of the controls changed from brand to brand.</p>
      <table>
        <thead><tr><th scope="col">What I measured</th><th scope="col">Without rules</th><th scope="col">With the kit</th></tr></thead>
        <tbody><tr v-for="r in rows" :key="r.what"><th scope="row">{{ r.what }}</th><td>{{ r.bare }}</td><td>{{ r.kit }}</td></tr></tbody>
      </table>
      <div class="how">
        <p><b>The surprise</b>An automatic checker called <a href="https://github.com/dequelabs/axe-core" target="_blank" rel="noopener">axe</a> found only two problems in the bad version, both about contrast. The missing labels and the unreachable button passed. I needed my own script and a keyboard to catch those.</p>
        <p><b>How I measured</b>On 21 December 2026, in Chrome on a 1440 px screen, with axe and a small script. “Hard to read” means below 4.5:1. The smallest size with the kit is the bank’s, the most compact brand. I built the bad version myself, so it shows common mistakes, not an average shop.</p>
      </div>
    </section>

    <section class="unknown">
      <div class="wrap">
        <h2 class="display">What’s still off balance</h2>
        <p class="lead">The kit is designed to meet WCAG 2.2 AA. Meeting a rule isn’t the same as working for people, and nobody outside this project has tried it yet.</p>
        <div class="known"><section v-for="k in known" :key="k.head"><KitVial :lean="k.lean" /><h3>{{ k.head }}</h3><ul><li v-for="i in k.items" :key="i">{{ i }}</li></ul></section></div>
        <p class="next"><b>What I’d do next:</b> ask five people to break the kit, fix it and finish the checkout. At least one would use a screen reader or only a keyboard every day.</p>
        <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.decisions { display: grid; gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.decision { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; padding: clamp(1.5rem, 4vw, 4.5rem); border-radius: calc(var(--radius) * 1.6); background: var(--shade); box-shadow: var(--edge); }
.decision:nth-child(3) { background: var(--k-tool); } .decision:nth-child(2) .why { order: 2; }
.why { display: grid; gap: 1.1rem; } .why h3 { font-size: clamp(2.6rem, 5vw, 5.25rem); margin-bottom: 0.75rem; } .why p { font-size: clamp(1.1rem, 1.3vw, 1.3rem); max-width: 34rem; text-wrap: pretty; }
.show { width: 100%; max-width: 38rem; justify-self: center; }
.tree { display: grid; justify-items: center; font-weight: 650; }
.root { display: grid; place-items: center; width: 52%; height: 6rem; background: #ffd400; color: #000; box-shadow: 0 0 0 1.5px var(--ink); font: 800 1.9rem/1 var(--display); font-variation-settings: 'wdth' 80; }
.tree ul { position: relative; width: 100%; display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.6rem; padding-top: 3.5rem; }
.tree ul::before { content: ''; position: absolute; top: 0; left: 50%; height: 1.75rem; border-left: 1.5px solid var(--ink); } .tree ul::after { content: ''; position: absolute; top: 1.75rem; left: 12.5%; right: 12.5%; border-top: 1.5px solid var(--ink); }
.tree li { position: relative; display: grid; place-items: center; aspect-ratio: 1; background: var(--c); color: var(--t); box-shadow: 0 0 0 1.5px var(--ink); } .tree li::before { content: ''; position: absolute; bottom: 100%; height: 1.75rem; border-left: 1.5px solid var(--ink); }
.twins { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: center; font-weight: 600; } .twins span { display: grid; place-items: center; height: clamp(4rem, 8vw, 7rem); border-radius: 0.9rem; font-size: clamp(1.25rem, 2.2vw, 2rem); box-shadow: var(--edge); } .twins figcaption { margin-top: 0.8rem; }
:root[data-wireframe] .tree, :root[data-wireframe] .twins { filter: grayscale(1); }
.vials { display: grid; gap: 1.25rem; font-size: clamp(1.5rem, 2.6vw, 2.6rem); } .vials > :last-child { rotate: -3deg; }

table { width: 100%; border-collapse: collapse; margin-top: clamp(2rem, 4vw, 3.5rem); font-size: clamp(1.05rem, 1.5vw, 1.4rem); font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 0.9rem 1rem 0.9rem 0; border-bottom: 1.5px solid var(--k-line); vertical-align: top; line-height: 1.25; } tbody th { font-weight: 500; } td { font-weight: 650; width: 24%; } td:last-child, th:last-child { background: var(--k-liquid); padding-left: 1rem; }
thead th { font: 800 clamp(1.15rem, 2.2vw, 2rem)/1 var(--display); font-variation-settings: 'wdth' 80; border-bottom: 2px solid var(--ink); }
.how { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(1.5rem, 4vw, 4rem); margin-top: 2.5rem; } .how p { font-size: 1.15rem; text-wrap: pretty; } .how b { display: block; font-weight: 650; } a { text-decoration: underline; text-underline-offset: 0.2em; }

.unknown { margin-top: var(--gap-section); background: var(--ink); color: var(--on-ink); padding-block: clamp(4rem, 9vw, 8rem); }
.known { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(1.5rem, 3vw, 3rem); margin-top: clamp(2.5rem, 5vw, 4.5rem); } .known .vial { color: var(--ink); font-size: 1.4rem; }
.known h3 { margin-top: 1.5rem; font: 800 2rem/1 var(--display); font-variation-settings: 'wdth' 80; } .known li { padding-top: 0.9rem; margin-top: 0.9rem; border-top: 1.5px solid currentColor; font-size: 1.1rem; text-wrap: pretty; }
.next { margin-top: 3rem; max-width: 46rem; font-size: 1.25rem; text-wrap: pretty; } .todo { margin-top: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed currentColor; border-radius: var(--radius); max-width: 44rem; }
@media (max-width: 900px) { .decision, .how, .known { grid-template-columns: minmax(0, 1fr); } .decision:nth-child(2) .why { order: 0; } .known { gap: 3rem; } }
@media (max-width: 480px) { .tree ul { gap: 0.35rem; } .tree li { font-size: 0.875rem; } th, td { padding-right: 0.5rem; } td { width: 27%; } td:last-child, th:last-child { padding-left: 0.6rem; } }
</style>
