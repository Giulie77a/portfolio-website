<script setup lang="ts">
defineProps<{ tone?: 'ink' | 'paper' }>()
const { hasCv } = useRuntimeConfig().public
</script>

<template>
  <PillLink v-if="hasCv" :to="site.cv.url" :tone="tone" class="cv" external :download="site.cv.filename">Download my CV</PillLink>
</template>

<style scoped>
/* Point the arrow down, and nudge it on hover instead of turning it */
.cv :deep(i) { rotate: 135deg; }
.cv:hover :deep(i) { rotate: 135deg; translate: 0 3px; }
.cv :deep(i) { transition: translate 0.4s var(--ease); }
</style>
