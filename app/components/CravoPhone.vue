<script setup lang="ts">
import '@fontsource/gloock/latin.css'
defineProps<{ time?: string; night?: boolean }>()
</script>

<template>
  <div class="cp" :class="{ 'cp-dark': night }">
    <div class="cp-glass">
      <div class="cp-bar" aria-hidden="true"><span>{{ time ?? '17:05' }}</span><CravoSymbol /></div>
      <div class="cp-view"><slot /></div>
    </div>
  </div>
</template>

<!-- Not scoped on purpose: CravoScreen and CravoEvening share these pieces. Sizes are in em, so the phone scales with its font-size. -->
<style>
.cp { width: 21em; height: 42em; padding: 0.6em; border-radius: 3.3em; background: var(--c-night); color: var(--c-night); box-shadow: 0 0 0 1.5px rgb(255 246 236 / 0.3), 0 2.4em 4em -1.6em rgb(28 43 27 / 0.5); line-height: 1.3; text-align: left; flex: none; }
.cp-glass { height: 100%; display: flex; flex-direction: column; border-radius: 2.75em; overflow: hidden; background: var(--c-cream); }
.cp-bar { display: flex; justify-content: space-between; align-items: center; padding: 1.1em 1.6em 0.4em; font-weight: 650; }
.cp-bar svg { width: 1.7em; }
.cp-view { flex: 1; min-height: 0; overflow: auto; display: flex; }
.cp-page { flex: 1; min-width: 0; min-height: 100%; height: fit-content; display: flex; flex-direction: column; gap: 0.85em; padding: 1em 1.25em 1.4em; }
.cp .cp-title { font: 400 2.2em/1.02 'Gloock', Georgia, serif; letter-spacing: -0.01em; text-wrap: balance; outline: none; }
.cp .cp-name { font: 400 1.35em/1.1 'Gloock', Georgia, serif; }
.cp-small { font-size: 0.93em; text-wrap: pretty; }
.cp-push { margin-top: auto; }
.cp-btn { display: grid; place-items: center; width: 100%; min-height: 3.1em; padding: 0.5em 1em; border-radius: 99px; background: var(--c-night); color: var(--c-cream); font-weight: 600; text-align: center; }
.cp-btn.line { background: none; color: inherit; box-shadow: inset 0 0 0 1.5px currentColor; }
.cp-btn.hot { background: var(--c-orange); color: var(--c-night); box-shadow: var(--edge); }
.cp-chips { display: flex; gap: 0.4em; }
.cp-chip { flex: 1; display: grid; place-items: center; min-height: 2.9em; border-radius: 0.9em; background: var(--c-sand); font-weight: 600; box-shadow: var(--edge); }
.cp-chip.on, .cp-chip[aria-pressed='true'] { background: var(--c-night); color: var(--c-cream); }
.cp-note { padding: 0.9em 1.1em; border-radius: 1.2em; background: var(--c-sand); font-size: 0.97em; box-shadow: var(--edge); text-wrap: pretty; }
.cp-note b { display: block; }
.cp-dark .cp-glass { background: var(--c-night); color: var(--c-cream); }
.cp-dark .cp-sheet { margin-top: auto; padding: 1.5em 1.3em; border-radius: 2em; background: var(--c-cream); color: var(--c-night); display: grid; gap: 0.75em; }
.cp button:focus-visible { outline-color: var(--c-burnt); outline-offset: 2px; }
</style>
