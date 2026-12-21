<script setup lang="ts">
withDefaults(defineProps<{ quiet?: boolean; disabled?: boolean; type?: 'button' | 'submit'; show?: 'hover' | 'focus' }>(), { type: 'button' })
</script>

<template><button :type="type" class="kt-btn" :class="[{ quiet }, show]" :disabled="disabled" data-target><slot /></button></template>

<style scoped>
.kt-btn { min-height: var(--kt-size); padding: 0 calc(var(--kt-size) * 0.55); border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); background: var(--kt-button); color: var(--kt-on-button); font: var(--kt-weight) calc(min(1.0625rem, var(--kt-size) * 0.6) * var(--kt-scale))/1.1 var(--kt-head); transition: background 0.25s, color 0.25s, border-radius 0.25s, box-shadow 0.15s; }
.kt-btn:focus-visible, .kt-btn.focus { outline: 3px solid var(--kt-focus); outline-offset: 3px; border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); }
.kt-btn:not(:disabled):hover, .kt-btn.hover { box-shadow: inset 0 0 0 3px var(--kt-on-button); }
.quiet { background: transparent; color: var(--kt-ink); box-shadow: inset 0 0 0 1.5px var(--kt-border); }
.quiet:not(:disabled):hover, .quiet.hover { box-shadow: inset 0 0 0 3px var(--kt-ink); }
.kt-btn:disabled { background: var(--kt-raised); color: var(--kt-soft); box-shadow: none; outline: 1.5px dashed var(--kt-border); outline-offset: -1.5px; cursor: not-allowed; }
</style>
