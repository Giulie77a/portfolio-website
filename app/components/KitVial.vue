<script setup lang="ts">
/** The glass tube of a spirit level. In the middle means every check passes. */
defineProps<{ lean: number }>()
</script>

<template>
  <span class="vial" aria-hidden="true"><i :style="{ left: `calc(50% + ${lean} * (50% - 1.65em))` }" /></span>
</template>

<style scoped>
.vial { position: relative; display: block; height: 2.6em; border-radius: 99px; background: var(--k-liquid); box-shadow: inset 0 0 0 0.16em var(--ink), inset 0 0.5em 0 0.16em #fff9; overflow: hidden; }
.vial::before { content: ''; position: absolute; inset-block: 0; left: 50%; width: 3.3em; translate: -50%; border-inline: 0.16em solid var(--ink); }
i { position: absolute; top: 50%; width: 2.7em; height: 1.5em; translate: -50% -50%; border-radius: 99px; background: var(--k-sheet); box-shadow: 0 0 0 0.16em var(--ink); transition: left 0.7s cubic-bezier(0.3, 1.5, 0.5, 1); }
</style>
