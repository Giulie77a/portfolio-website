<script setup lang="ts">
/** One small set of line icons, so no state in the tool depends on colour alone. */
const paths = {
  check: 'M3 8.5 6.5 12 13 4.5',
  eye: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 6.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6Z',
  question: 'M5.2 5.8a2.8 2.8 0 1 1 4.3 2.4C8.5 8.8 8 9.3 8 10.300M8 13v.1',
  warn: 'M8 2 14.5 13.500h-13ZM8 6.500v3M8 11.500v.1',
  person: 'M8 2.500a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.400ZM2.8 13.800c.6-2.7 2.6-4 5.2-4s4.6 1.3 5.2 4',
  undo: 'M6 3 2.5 6.5 6 10M2.8 6.500H10a3.5 3.5 0 0 1 0 7H7',
  pen: 'M3 13l.7-3L10.5 3.200l2.3 2.300L6 12.300Z',
  receipt: 'M3.5 1.800h9v12.400h-9ZM6 5h4M6 8h4M6 11h2',
  back: 'M13 8H3M7 4 3 8l4 4',
  pause: 'M5.5 3.500v9M10.5 3.500v9',
} as const
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg class="d-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[name]" /></svg>
</template>

<style scoped>
.d-icon { width: 1.1em; height: 1.1em; flex: none; display: inline-block; vertical-align: -0.18em; }
</style>
