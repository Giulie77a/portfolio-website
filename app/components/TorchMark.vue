<script setup lang="ts">
/** The torch from the app's logo, pointing up. The rays only show when it's on. */
withDefaults(defineProps<{ on?: boolean }>(), { on: true })
</script>

<template>
  <svg class="torch" :class="{ on }" viewBox="0 0 474 700" aria-hidden="true">
    <g transform="translate(0 700) rotate(-90)">
      <path class="ray" d="M650 42a24 24 0 0 0-34-34L512 111a24 24 0 0 0 34 34z" />
      <path class="ray" d="M650 464a24 24 0 0 0 0-34L547 326a24 24 0 0 0-34 34l103 104a24 24 0 0 0 34 0z" />
      <path class="ray" d="M700 236a24 24 0 0 0-24-24H529a24 24 0 0 0 0 48h147a24 24 0 0 0 24-24z" />
      <path fill="currentColor" d="M450 439a12 12 0 0 0 7-11V44a12 12 0 0 0-19-10L258 170H12A12 12 0 0 0 0 183v105a12 12 0 0 0 12 13h246l180 137a12 12 0 0 0 12 1z" />
      <rect class="button" x="205" y="214" width="60" height="43" rx="21" />
    </g>
  </svg>
</template>

<style scoped>
.torch { width: auto; overflow: visible; }
.ray { fill: var(--ray, var(--t-light)); scale: 0; opacity: 0; transform-origin: 440px 236px; transition: scale 0.45s var(--ease), opacity 0.2s; }
.button { fill: var(--ray, var(--t-light)); opacity: 0.35; transition: opacity 0.2s; }
.on .ray { scale: 1; opacity: 1; }
.on .button { opacity: 1; }
</style>
