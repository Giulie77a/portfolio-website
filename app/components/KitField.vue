<script setup lang="ts">
/** A text field or a select. The label is always visible, and an error says how to solve it. */
const props = defineProps<{ id: string; label: string; hint?: string; error?: string; type?: string; autocomplete?: string; options?: string[]; optional?: boolean; disabled?: boolean; show?: 'hover' | 'focus' }>()
const model = defineModel<string>({ default: '' })
const about = computed(() => [props.hint && `${props.id}-hint`, props.error && `${props.id}-error`].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="field" :class="{ bad: error }">
    <label :for="id">{{ label }}<span v-if="optional"> (optional)</span></label>
    <p v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="error"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5 19 18H1z" /><path class="mark" d="M10 7.2v5M10 14.6v1" /></svg>{{ error }}</p>
    <span v-if="options" class="select">
      <select :id="id" v-model="model" :class="show" :autocomplete="autocomplete" :disabled="disabled" :aria-invalid="!!error || undefined" :aria-describedby="about" :required="!optional" data-target>
        <option value="">Choose one</option>
        <option v-for="o in options" :key="o">{{ o }}</option>
      </select>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1.5 1.5 4.5 4.5 4.5-4.5" /></svg>
    </span>
    <input v-else :id="id" v-model="model" :class="show" :type="type ?? 'text'" :autocomplete="autocomplete" :disabled="disabled" :aria-invalid="!!error || undefined" :aria-describedby="about" :required="!optional" data-target>
  </div>
</template>

<style scoped>
.field { display: grid; gap: 0.3rem; align-content: end; min-width: 0; }
label { font-weight: 600; } label span { font-weight: 400; }
.hint { color: var(--kt-soft); font-size: 0.95rem; line-height: 1.3; }
.error { display: flex; gap: 0.4rem; color: var(--kt-error); font-weight: 600; line-height: 1.3; }
.error svg { width: 1.15rem; flex: none; height: 1.3em; fill: var(--kt-error); } .mark { stroke: var(--kt-page); stroke-width: 2; }
input, select { width: 100%; height: var(--kt-size); padding: 0 calc(0.5rem + min(var(--kt-round), 20px) * 0.4); border: 1.5px solid var(--kt-border); border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); background: var(--kt-page); color: var(--kt-ink); font: 400 min(1rem, var(--kt-size) * 0.6)/1 var(--kt-text); transition: background 0.25s, border-color 0.25s, border-radius 0.25s; appearance: none; }
:is(input, select):is(:hover, .hover):not(:disabled) { border-color: var(--kt-ink); }
:is(input, select):is(:focus-visible, .focus) { outline: 3px solid var(--kt-focus); outline-offset: 2px; border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); }
.bad :is(input, select) { border: 3px solid var(--kt-error); }
:is(input, select):disabled { background: var(--kt-raised); border-style: dashed; color: var(--kt-soft); cursor: not-allowed; opacity: 1; }
.select { position: relative; display: block; } .select svg { position: absolute; right: 1rem; top: 50%; width: 0.75rem; translate: 0 -50%; fill: none; stroke: var(--kt-ink); stroke-width: 2; pointer-events: none; }
</style>
