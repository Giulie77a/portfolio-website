<script setup lang="ts">
/** The same shop with and without the rules. The bad version only exists while it is switched on. */
const bare = ref(false)
const stage = ref<HTMLElement>()
const said = ref('')
function flip(on: boolean) {
  bare.value = on
  said.value = on ? 'Showing the checkout without rules. It is badly built on purpose.' : 'Showing the checkout built with the kit.'
}
const pairs = [
  { q: 'What goes in this field?', without: 'The hint disappears when you type.', with: 'The label stays.' },
  { q: 'What went wrong?', without: 'A thin red line, and no words.', with: 'A message that tells you what to do.' },
  { q: 'Where am I?', without: 'No focus ring, so Tab feels lost.', with: 'A clear ring around the active control.' },
  { q: 'Can I press it?', without: 'A 12 px box, and a button Tab never reaches.', with: 'Real buttons, and a whole line to press.' },
]
</script>

<template>
  <section class="wrap compare" aria-labelledby="kit-compare">
    <div class="words">
      <h2 id="kit-compare" class="display">Take the rules away</h2>
      <p class="lead">Same shop, same brand. Put your mouse aside, press Tab, and try to get past Contact.</p>
      <div class="seg" role="group" aria-label="Which version">
        <button type="button" :aria-pressed="!bare" @click="flip(false)">With the kit</button>
        <button type="button" :aria-pressed="bare" @click="flip(true)">Without rules</button>
      </div>
      <p class="sr-only" role="status">{{ said }}</p>
      <dl><div v-for="p in pairs" :key="p.q"><dt>{{ p.q }}</dt><dd>{{ bare ? p.without : p.with }}</dd></div></dl>
    </div>
    <div ref="stage" class="stage">
      <KitBare v-if="bare" /><KitCheckout v-else />
      <p class="tag">{{ bare ? 'Badly built on purpose. To leave, choose “With the kit”.' : 'Built with the kit. Try pressing Continue without filling anything in.' }}</p>
    </div>
  </section>
</template>

<style scoped>
.compare { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 34rem); gap: clamp(2rem, 6vw, 7rem); align-items: start; }
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; }
.seg { display: inline-flex; margin-top: 2rem; padding: 4px; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.seg button { min-height: 2.75rem; padding: 0 1.4rem; border-radius: 99px; font-weight: 600; } .seg [aria-pressed='true'] { background: var(--ink); color: var(--on-ink); }
dl { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem 2rem; margin-top: 2.5rem; }
dl div { border-top: 2px solid var(--ink); padding-top: 0.8rem; min-height: 6.5rem; } dt { font-weight: 650; font-size: 1.1rem; } dd { margin-top: 0.2rem; font-size: 1.1rem; text-wrap: pretty; }
.stage { min-height: 43rem; padding: clamp(0.6rem, 1.4vw, 1.1rem); border-radius: calc(var(--radius) * 1.6); background: var(--k-bench); box-shadow: var(--edge); }
.tag { padding: 0.9rem 0.5rem 0.2rem; font-weight: 550; text-wrap: balance; }
@media (max-width: 900px) { .compare { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 480px) { dl { gap: 1.25rem 1rem; } .seg { display: flex; } .seg button { flex: 1; padding: 0 0.5rem; } dl div { min-height: 8.5rem; } }
</style>
