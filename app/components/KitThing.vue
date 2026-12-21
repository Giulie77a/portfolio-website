<script setup lang="ts">
/** What each shop sells, drawn with the shop's own colours. */
defineProps<{ id: string }>()
</script>

<template>
  <svg viewBox="0 0 60 60" aria-hidden="true">
    <template v-if="id === 'books'"><path d="M13 6h34v48H13z" /><path class="a" d="M13 6h7v48h-7zM26 14h15v3H26zM26 20h10v3H26z" /></template>
    <template v-else-if="id === 'shoes'"><path d="M8 8h17l5 17 20 9c5 2 6 5 6 9H8z" /><path class="b" d="M5 43h52v9H5z" /><path class="a" d="m29 22-7 4 1 3 8-4zM34 28l-6 5 2 3 8-6z" /></template>
    <template v-else><path d="M4 13h52v35H4z" /><path class="a" d="M10 24h10v8H10zM10 39h22v3H10z" /></template>
  </svg>
</template>

<style scoped>
svg { fill: var(--kt-brand); overflow: visible; } .a { fill: var(--kt-on-brand); } .b { fill: var(--kt-ink); }
</style>
