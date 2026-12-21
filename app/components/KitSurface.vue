<script setup lang="ts">
/** Everything inside this box reads the theme. It is the only place where tokens become CSS. */
const { vars } = useKit()
</script>

<template><div class="kt" :style="vars"><slot /></div></template>

<style scoped>
.kt { background: var(--kt-page); color: var(--kt-ink); font-family: var(--kt-text); font-size: 1rem; line-height: 1.4; box-shadow: var(--edge); transition: background 0.25s, color 0.25s; }
.kt :deep(:focus-visible) { outline: 3px solid var(--kt-focus); outline-offset: 3px; border-radius: min(var(--kt-round), 8px); }
</style>
