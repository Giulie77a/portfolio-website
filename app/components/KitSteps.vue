<script setup lang="ts">
defineProps<{ steps: string[]; at: number }>()
</script>

<template>
  <ol class="steps" aria-label="Checkout steps">
    <li v-for="(s, i) in steps" :key="s" :class="{ done: i < at, now: i === at }" :aria-current="i === at ? 'step' : undefined">
      <i aria-hidden="true"><svg v-if="i < at" viewBox="0 0 12 12"><path d="m2 6.4 2.8 2.8L10 3.4" /></svg><template v-else>{{ i + 1 }}</template></i>
      <span>{{ s }}<span v-if="i < at" class="sr-only">, done</span></span>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; gap: 0.5rem; }
li { flex: 1; display: flex; align-items: center; gap: 0.5rem; padding-top: 0.6rem; border-top: 4px solid var(--kt-border); color: var(--kt-soft); transition: border-color 0.25s; min-width: 0; }
.now, .done { border-color: var(--kt-selected); color: var(--kt-ink); } .now { font-weight: 700; }
i { display: grid; place-items: center; flex: none; width: 1.5rem; height: 1.5rem; border-radius: min(var(--kt-round), 50%); box-shadow: inset 0 0 0 1.5px currentColor; font: 600 0.9rem/1 var(--kt-text); }
.now i, .done i { background: var(--kt-selected); color: var(--kt-on-selected); box-shadow: none; }
svg { width: 0.8rem; fill: none; stroke: currentColor; stroke-width: 2; }
</style>
