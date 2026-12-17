<script setup lang="ts">
import type { Mood } from '~/utils/overlap'
/** The small icon that always sits next to the word, so colour is never the only clue. */
defineProps<{ mood: Mood }>()
const icons: Record<Mood, string> = {
  asleep: 'M12.5 9.5A5.5 5.5 0 1 1 6.5 3.5 4.5 4.5 0 0 0 12.5 9.5Z',
  waking: 'M2 13h12M4.5 10.5a3.5 3.5 0 0 1 7 0M8 2.5v2M3 5l1.2 1.2M13 5l-1.2 1.200',
  working: 'M3.5 4h9v6.5h-9zM1.5 12.8h13',
  free: 'M8 13.2S2.5 10 2.5 6.3A2.8 2.8 0 0 1 8 5.2 2.8 2.8 0 0 1 13.5 6.3C13.5 10 8 13.2 8 13.2Z',
  winding: 'M8 4.5Q5 2.8 2 3.8v8.4q3-1 6 .7 3-1.7 6-.7V3.8Q11 2.8 8 4.5v8.400',
}
</script>

<template>
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[mood]" /></svg>
</template>

<style scoped>svg { width: 1.15em; height: 1.15em; flex: none; }</style>
