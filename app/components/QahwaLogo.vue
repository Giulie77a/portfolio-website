<script setup lang="ts">
defineProps<{ light?: boolean }>()
</script>

<template>
  <span class="logo" :class="{ light }"><QahwaMark :light="light" /><QahwaWordmark /></span>
</template>

<style scoped>
/* Size it with font-size: the symbol is 1em tall */
.logo { display: inline-flex; align-items: center; gap: 0.22em; color: var(--q-dark); }
.light { color: var(--q-cream); }
.logo :deep(svg) { height: 1em; width: auto; flex: none; }
.logo :deep(svg + svg) { height: 0.62em; }
</style>
