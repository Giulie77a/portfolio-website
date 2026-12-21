<script setup lang="ts">
/** A checkbox or a radio button. The whole line can be pressed, not just the box. */
defineProps<{ type: 'checkbox' | 'radio'; label: string; note?: string; name?: string; value?: string; disabled?: boolean; show?: 'hover' | 'focus' }>()
const model = defineModel<boolean | string>()
</script>

<template>
  <label class="choice" :class="[type, show, { off: disabled }]" data-target>
    <input v-if="type === 'checkbox'" v-model="model" type="checkbox" :disabled="disabled">
    <input v-else v-model="model" type="radio" :name="name" :value="value" :disabled="disabled">
    <span>{{ label }}</span><span v-if="note" class="note">{{ note }}</span>
  </label>
</template>

<style scoped>
.choice { --box: clamp(14px, calc(var(--kt-size) * 0.5), 26px); display: flex; align-items: center; gap: 0.7rem; min-height: var(--kt-size); line-height: 1.2; cursor: pointer; }
.radio { padding-inline: calc(0.6rem + min(var(--kt-round), 20px) * 0.3); border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); box-shadow: inset 0 0 0 1.5px var(--kt-border); transition: border-radius 0.25s; }
.radio:has(:checked) { box-shadow: inset 0 0 0 3px var(--kt-selected); font-weight: 600; }
.note { margin-left: auto; text-align: right; font-weight: 400; }
input { appearance: none; flex: none; display: grid; place-items: center; width: var(--box); height: var(--box); margin: 0; border: 1.5px solid var(--kt-border); background: var(--kt-page); cursor: inherit; transition: background 0.2s, border-color 0.2s; }
.checkbox input { border-radius: min(var(--kt-round) * 0.4, 8px); } .radio input, .radio input:focus-visible { border-radius: 50% !important; }
.choice:hover:not(.off) input, .hover input { border-color: var(--kt-ink); border-width: 2.5px; }
input:checked { background: var(--kt-selected); border-color: var(--kt-selected) !important; }
input:checked::after { content: ''; background: var(--kt-on-selected); }
.checkbox input:checked::after { width: 60%; height: 60%; clip-path: polygon(8% 48%, 0 60%, 38% 94%, 100% 20%, 88% 8%, 36% 70%); }
.radio input:checked::after { width: 40%; height: 40%; border-radius: 50%; }
.focus input { outline: 3px solid var(--kt-focus); outline-offset: 3px; }
.off { color: var(--kt-soft); cursor: not-allowed; } .off input { border-style: dashed; background: var(--kt-raised); }
@media (forced-colors: active) { input { appearance: auto; } input:checked::after { display: none; } }
</style>
