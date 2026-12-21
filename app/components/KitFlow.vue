<script setup lang="ts">
/** Tokens, then components, then the checkout: pick a value and see who reads it. */
const kit = useKit()
type Key = 'button' | 'selected' | 'round' | 'size'
const pick = ref<Key>('button')
const list: { id: Key; name: string; parts: string[]; where: string }[] = [
  { id: 'button', name: 'Button colour', parts: ['button'], where: 'Continue, Place demo order and Start again' },
  { id: 'selected', name: 'Selected colour', parts: ['steps', 'radio', 'check'], where: 'The current step, your delivery choice and the news tick' },
  { id: 'round', name: 'Roundness', parts: ['button', 'steps', 'radio', 'check', 'field'], where: 'Every corner except the shop’s own frame' },
  { id: 'size', name: 'Control height', parts: ['button', 'radio', 'check', 'field'], where: 'Everything you can press or type in, plus the space between them' },
]
const now = computed(() => list.find((l) => l.id === pick.value)!)
const value = (id: Key) => { const v = kit.tokens.value[id]; return typeof v === 'number' ? `${v} px` : v.toUpperCase() }
const on = (part: string) => ({ lit: now.value.parts.includes(part) })
</script>

<template>
  <section class="wrap" aria-labelledby="kit-flow">
    <h2 id="kit-flow" class="display">Change it once</h2>
    <p class="lead">Components don’t know what colour they are. They read a small set of named values, called design tokens. Pick one to see who’s listening.</p>
    <div class="flow">
      <div>
        <h3>1. Tokens</h3>
        <div class="list" role="group" aria-label="Pick a token"><button v-for="l in list" :key="l.id" type="button" :aria-pressed="pick === l.id" @click="pick = l.id"><b>{{ l.name }}</b><span><i v-if="l.id === 'button' || l.id === 'selected'" :style="{ background: kit.tokens.value[l.id] }" />{{ value(l.id) }}</span></button></div>
      </div>
      <div>
        <h3>2. Components</h3>
        <KitSurface class="parts" inert aria-hidden="true">
          <div :class="on('steps')"><KitSteps :steps="['One', 'Two', 'Three']" :at="1" /></div>
          <div :class="on('field')"><KitField id="flow-field" label="Label" model-value="Something typed" /></div>
          <div :class="on('radio')"><KitChoice type="radio" name="flow" label="Chosen" value="a" model-value="a" /></div>
          <div :class="on('check')"><KitChoice type="checkbox" label="Ticked" :model-value="true" /></div>
          <div :class="on('button')"><KitButton>Button</KitButton></div>
        </KitSurface>
      </div>
      <div>
        <h3>3. The checkout</h3>
        <p class="where" aria-live="polite">{{ now.where }}.</p>
        <p>Nobody opens the checkout to restyle it. That’s how a bookshop and a bank can share one.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.flow { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.25fr) minmax(0, 0.9fr); gap: clamp(1.5rem, 3vw, 3rem); margin-top: clamp(2.5rem, 5vw, 4.5rem); }
h3 { font: 800 1.7rem/1 var(--display); font-variation-settings: 'wdth' 80; margin-bottom: 1rem; }
.list { display: grid; gap: 0.5rem; }
.list button { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 1rem; min-height: 3.75rem; padding: 0.5rem 1.1rem; border-radius: 0.9rem; background: var(--shade); box-shadow: var(--edge); text-align: left; }
.list span { display: flex; align-items: center; gap: 0.5rem; font-variant-numeric: tabular-nums; } .list i { width: 1.3rem; height: 1.3rem; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--ink), 0 0 0 1.5px var(--paper); }
:root[data-wireframe] .list i { filter: grayscale(1); }
.list [aria-pressed='true'] { background: var(--pop); color: var(--on-pop); }
.parts { display: grid; gap: 1rem; padding: 1.5rem; border-radius: var(--radius); box-shadow: 0 0 0 1.5px var(--ink); }
.parts > div { padding: 0.5rem; border-radius: 0.6rem; transition: box-shadow 0.25s; } .parts .lit { box-shadow: 0 0 0 4px var(--k-tool); }
:root[data-wireframe] .parts .lit { box-shadow: 0 0 0 4px #1b1b1b; }
.where { font-size: clamp(1.4rem, 2vw, 2rem); line-height: 1.2; font-weight: 600; min-height: 4.8em; margin-bottom: 1rem; text-wrap: pretty; } .where + p { font-size: 1.1rem; text-wrap: pretty; }
@media (max-width: 900px) { .flow { grid-template-columns: minmax(0, 1fr); } .where { min-height: 3.6em; } }
</style>
