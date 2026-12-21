<script setup lang="ts">
import type { ColourToken } from '~/utils/kit'
/** The colour chart and the full list of checks, for whatever the visitor made. */
const kit = useKit()
const chips = computed(() => {
  const t = kit.tokens.value
  const own = (k: ColourToken) => (t[k] === t.brand ? 'Follows the brand' : 'Moved by the kit')
  return [
    { name: 'Brand', hex: t.brand, use: 'Your choice' },
    { name: 'Button', hex: t.button, use: own('button') },
    { name: 'Link', hex: t.link, use: own('link') },
    { name: 'Selected', hex: t.selected, use: own('selected') },
    { name: 'Focus', hex: t.focus, use: own('focus') },
    { name: 'Text', hex: t.ink, use: 'Comes with the page' },
    { name: 'Page', hex: t.page, use: 'Your choice' },
  ]
})
const states = { pass: 'Passes', advice: 'Tip', fail: 'Off' }
</script>

<template>
  <section class="wrap" aria-labelledby="kit-chart">
    <div class="top">
      <h2 id="kit-chart" class="display">Your colour chart</h2>
      <p class="lead">These are your tokens right now. If one fails, the kit moves only that one, and your brand colour stays yours.</p>
    </div>
    <ul class="chips"><li v-for="c in chips" :key="c.name"><i :style="{ background: c.hex }" /><b>{{ c.name }}</b><span>{{ c.hex.toUpperCase() }}</span><span :class="{ moved: c.use.startsWith('Moved') }">{{ c.use }}</span></li></ul>
    <h3>What the kit just checked</h3>
    <ul class="checks">
      <li v-for="c in kit.checks.value" :key="c.id" :class="c.state">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path v-if="c.state === 'pass'" d="m7 12.5 3.4 3.4L17 9" /><path v-else-if="c.state === 'advice'" d="M12 11v6M12 7v1.2" /><path v-else d="m8 8 8 8M16 8l-8 8" /></svg>
        <p><b>{{ c.name }}</b><span>{{ states[c.state] }}: {{ c.value }}, needs {{ c.need }}</span></p>
        <div v-if="c.state !== 'pass'">
          <button v-if="c.id === 'button'" type="button" @click="kit.fix('button', true)">Keep {{ kit.theme.value.onButton }} text</button>
          <button type="button" class="main" @click="kit.fix(c.id)">Fix it<span class="sr-only">: {{ c.name }}</span></button>
        </div>
      </li>
    </ul>
    <div class="take">
      <button type="button" class="get" @click="kit.download">Download the tokens</button>
      <p>A JSON file in the open <a href="https://www.designtokens.org/" target="_blank" rel="noopener">design tokens</a> format. In Penpot, a free design tool, open the Tokens tab, then Tools, then Import. <a href="https://help.penpot.app/user-guide/design-systems/design-tokens/" target="_blank" rel="noopener">Penpot’s guide</a> says an import replaces the tokens already in the file, so start with an empty one.</p>
    </div>
    <p class="source">The limits come from the <a href="https://www.w3.org/WAI/WCAG22/quickref/" target="_blank" rel="noopener">Web Content Accessibility Guidelines (WCAG) 2.2</a>: 4.5:1 for text, 3:1 for parts of controls, and 24 px for things you press.</p>
  </section>
</template>

<style scoped>
.top { display: grid; gap: 1.5rem; }
.lead { font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.chips { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.6rem; margin-top: clamp(2rem, 4vw, 3.5rem); }
.chips li { display: grid; align-content: start; padding: 0 0 0.8rem; background: var(--k-sheet); box-shadow: 0 0 0 1.5px var(--ink); }
.chips i { height: clamp(6rem, 11vw, 11rem); border-bottom: 1.5px solid var(--ink); margin-bottom: 0.7rem; transition: background 0.25s; }
:root[data-wireframe] .chips i { filter: grayscale(1); }
.chips b, .chips span { padding-inline: 0.75rem; line-height: 1.35; } .chips b { font: 800 1.45rem/1.15 var(--display); font-variation-settings: 'wdth' 80; } .moved { font-weight: 650; }
h3 { margin-top: clamp(2.5rem, 5vw, 4.5rem); font: 800 clamp(1.8rem, 3vw, 2.75rem)/1 var(--display); font-variation-settings: 'wdth' 80; }
.checks { display: grid; grid-template-columns: 1fr 1fr; gap: 0 clamp(1.5rem, 4vw, 4rem); margin-top: 1.25rem; }
.checks li { display: flex; align-items: center; gap: 0.9rem; min-height: 4.5rem; padding-block: 0.6rem; border-bottom: 1.5px solid var(--k-line); }
.checks svg { width: 1.9rem; flex: none; fill: none; stroke: var(--ink); stroke-width: 2; } .fail circle { fill: var(--k-tool); } .advice circle { fill: var(--k-liquid); }
.checks p { flex: 1; line-height: 1.35; } .checks b, .checks span:not(.sr-only) { display: block; } .checks p span { font-variant-numeric: tabular-nums; }
.checks li > div { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.4rem; } .checks button { min-height: 2.75rem; padding: 0 1rem; border-radius: 99px; font-weight: 600; box-shadow: inset 0 0 0 1.5px var(--ink); }
.checks .main { background: var(--ink); color: var(--on-ink); }
.take { display: grid; grid-template-columns: auto minmax(0, 46rem); align-items: center; gap: 1.25rem 2rem; margin-top: 2.5rem; }
.get { justify-self: start; min-height: 3.25rem; padding: 0 1.6rem; border-radius: 99px; background: var(--pop); color: var(--on-pop); font-weight: 650; box-shadow: var(--edge); }
a { text-decoration: underline; text-underline-offset: 0.2em; } .source { margin-top: 1.5rem; font-size: 0.95rem; }
@media (max-width: 900px) { .checks, .take { grid-template-columns: minmax(0, 1fr); } .chips { grid-template-columns: repeat(2, minmax(0, 1fr)); } .chips li:first-child { grid-column: 1 / -1; } .get { justify-self: start; } }
</style>
