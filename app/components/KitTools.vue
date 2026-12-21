<script setup lang="ts">
import { brands, fonts, pages, type Font, type Page } from '~/utils/kit'
/** The controls. On a phone they fold into a small bar at the bottom of the checkout. */
const kit = useKit()
const t = kit.theme
const open = ref(false)
const quick = [['#e4002b', 'Red'], ['#ff8a00', 'Orange'], ['#ffd400', 'Yellow'], ['#00a57a', 'Green'], ['#2f6bff', 'Blue'], ['#8b3fd9', 'Purple']] as const
const typed = ref(t.value.brand)
const wrong = ref(false)
watch(() => t.value.brand, (v) => { typed.value = v; wrong.value = false })
const type = () => { wrong.value = !kit.setHex(typed.value) }
const words = computed(() => (kit.problems.value.length ? `${kit.problems.value.length} to fix` : 'All level'))
</script>

<template>
  <section class="tools" :class="{ open }" aria-label="Restyle the kit">
    <div class="bar">
      <KitVial class="mini" :lean="kit.lean.value" />
      <span>{{ words }}</span>
      <button v-if="kit.problems.value.length" type="button" @click="kit.fixAll">Fix</button>
      <button type="button" class="dark" :aria-expanded="open" aria-controls="kit-panel" @click="open = !open">{{ open ? 'Close' : 'Restyle' }}</button>
    </div>
    <div id="kit-panel" class="panel" data-lenis-prevent>
      <div role="group" aria-labelledby="kit-start">
        <p id="kit-start" class="name">Start with a brand</p>
        <div class="brands">
          <button v-for="b in brands" :key="b.id" type="button" :aria-pressed="kit.brandId.value === b.id" @click="kit.setBrand(b.id)"><i :style="{ background: b.swatch }" /><span>{{ b.kind }}</span></button>
        </div>
      </div>
      <div role="group" aria-labelledby="kit-colour">
        <p id="kit-colour" class="name">Brand colour</p>
        <div class="colour">
          <input type="color" aria-label="Pick a brand colour" :value="t.brand" @input="kit.set({ brand: ($event.target as HTMLInputElement).value })">
          <input v-model="typed" type="text" aria-label="Colour code" spellcheck="false" autocomplete="off" maxlength="7" :aria-invalid="wrong || undefined" :aria-describedby="wrong ? 'kit-hex' : undefined" @change="type">
        </div>
        <p v-if="wrong" id="kit-hex" class="wrong" role="alert">Use a # and six characters, like #2f6bff</p>
        <div class="quick"><button v-for="[c, n] in quick" :key="c" type="button" :aria-label="n" :aria-pressed="t.brand === c" @click="kit.set({ brand: c })"><i :style="{ background: c }" /></button></div>
      </div>
      <fieldset>
        <legend class="name">Words on buttons</legend>
        <div class="seg"><label v-for="w in (['white', 'black'] as const)" :key="w"><input type="radio" name="kit-words" :checked="t.onButton === w" @change="kit.set({ onButton: w })"><span>{{ w === 'white' ? 'White' : 'Black' }}</span></label></div>
      </fieldset>
      <fieldset>
        <legend class="name">Page</legend>
        <div class="seg"><label v-for="(p, k) in pages" :key="k"><input type="radio" name="kit-page" :checked="t.page === k" @change="kit.set({ page: k as Page })"><span>{{ p.label }}</span></label></div>
      </fieldset>
      <div>
        <label class="name" for="kit-font">Fonts</label>
        <select id="kit-font" :value="t.font" @change="kit.set({ font: ($event.target as HTMLSelectElement).value as Font })"><option v-for="(f, k) in fonts" :key="k" :value="k">{{ f.label }}</option></select>
      </div>
      <div class="slide">
        <label class="name" for="kit-round">Roundness</label><output for="kit-round">{{ t.round }} px</output>
        <input id="kit-round" type="range" min="0" max="30" :value="t.round" :aria-valuetext="`${t.round} pixels`" @input="kit.set({ round: +($event.target as HTMLInputElement).value })">
      </div>
      <div class="slide">
        <label class="name" for="kit-size">Density</label><output for="kit-size">{{ t.size }} px controls</output>
        <input id="kit-size" type="range" min="18" max="60" :value="t.size" :aria-valuetext="`Controls ${t.size} pixels high`" @input="kit.set({ size: +($event.target as HTMLInputElement).value })">
      </div>
    </div>
  </section>
</template>

<style scoped>
.tools { font-size: 1rem; min-width: 0; }
.bar { display: none; }
.panel { display: grid; gap: 0.72rem; }
.name { display: block; font-weight: 600; margin-bottom: 0.3rem; padding: 0; line-height: 1.2; }
fieldset { border: 0; padding: 0; min-width: 0; }
.brands { display: grid; gap: 0.3rem; }
.brands button { display: flex; align-items: center; gap: 0.65rem; min-height: 2.75rem; padding: 0 0.8rem 0 0.55rem; border-radius: 0.7rem; background: var(--k-sheet); font-weight: 550; text-align: left; box-shadow: var(--edge); }
.brands i { width: 1.75rem; height: 1.75rem; border-radius: 0.4rem; box-shadow: inset 0 0 0 1.5px var(--ink); }
.brands [aria-pressed='true'] { background: var(--ink); color: var(--on-ink); } .brands [aria-pressed='true'] i { box-shadow: 0 0 0 1.5px var(--on-ink); }
.colour { display: grid; grid-template-columns: 4rem 1fr; gap: 0.4rem; }
input[type='color'], input[type='text'], select { width: 100%; height: 2.75rem; border: 1.5px solid var(--ink); border-radius: 0.7rem; background: var(--k-sheet); color: var(--ink); font: 550 1rem/1 var(--body); padding: 0 0.7rem; }
input[type='color'] { padding: 0.25rem; cursor: pointer; }
.wrong { margin-top: 0.35rem; font-weight: 600; line-height: 1.3; color: var(--pop-text); }
.quick { display: grid; grid-template-columns: repeat(6, 1fr); margin-top: 0.15rem; }
.quick button { display: grid; place-items: center; min-height: 2.75rem; min-width: 0; }
.quick i { width: 1.9rem; height: 1.9rem; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--ink); } .quick [aria-pressed='true'] i { box-shadow: inset 0 0 0 1.5px var(--ink), 0 0 0 2.5px var(--k-bench), 0 0 0 5px var(--ink); scale: 0.85; }
:root[data-wireframe] .tools i { filter: grayscale(1); } :root[data-wireframe] input[type='color'] { filter: grayscale(1); }
.seg { display: flex; border-radius: 0.7rem; background: var(--k-sheet); box-shadow: inset 0 0 0 1.5px var(--ink); padding: 3px; }
.seg label { position: relative; flex: 1; } .seg input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.seg span { display: grid; place-items: center; min-height: calc(2.75rem - 6px); border-radius: 0.55rem; font-weight: 550; }
.seg :checked + span { background: var(--ink); color: var(--on-ink); } .seg :focus-visible + span { outline: 3px solid var(--pop-text); outline-offset: 3px; }
.slide { display: grid; grid-template-columns: 1fr auto; } .slide .name { margin: 0; } output { font-variant-numeric: tabular-nums; line-height: 1.2; }
.slide input { grid-column: 1 / -1; width: 100%; height: 2.75rem; margin: 0; accent-color: var(--ink); cursor: grab; }
@media (max-width: 900px) {
  .tools { position: sticky; bottom: 0.6rem; z-index: 6; background: var(--k-bench); border-radius: 1.2rem; box-shadow: 0 0 0 1.5px var(--ink), 0 0.5rem 1.5rem #0003; padding: 0.5rem; display: flex; flex-direction: column-reverse; }
  .bar { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr) auto auto; align-items: center; gap: 0.5rem; font-weight: 600; } .mini { font-size: 0.75rem; }
  .bar button { min-height: 2.75rem; padding: 0 1.05rem; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--ink); } .bar .dark { background: var(--ink); color: var(--on-ink); }
  .panel { display: none; } .open .panel { display: grid; gap: 1.05rem; max-height: 46svh; overflow-y: auto; overscroll-behavior: contain; padding: 0.5rem 0.4rem 1rem; }
  .brands { grid-template-columns: repeat(3, 1fr); } .brands button { flex-direction: column; justify-content: center; gap: 0.3rem; padding: 0.5rem 0.25rem; text-align: center; line-height: 1.1; font-size: 0.95rem; }
}
</style>
