<script setup lang="ts">
import { varsOf } from '~/composables/useKit'
import type { Theme } from '~/utils/kit'
/** Everything inside this box reads the visitor's theme, or a fixed one if you pass it. */
const props = defineProps<{ theme?: Theme }>()
const kit = useKit()
const { wireframe } = useLook()
const vars = computed(() => (props.theme ? varsOf(props.theme, wireframe.value) : kit.vars.value))
</script>

<template><div class="kt" :style="vars"><slot /></div></template>

<style scoped>
.kt { background: var(--kt-page); color: var(--kt-ink); font-family: var(--kt-text); font-size: 1rem; line-height: 1.4; box-shadow: var(--edge); transition: background 0.25s, color 0.25s; }
.kt :deep(:focus-visible) { outline: 3px solid var(--kt-focus); outline-offset: 3px; border-radius: min(var(--kt-round), 8px); }
</style>
