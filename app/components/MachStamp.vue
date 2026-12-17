<script setup lang="ts">
defineProps<{ pass: boolean }>()
</script>

<template>
  <span class="stamp" :class="{ pass }"><slot>{{ pass ? 'Passed' : 'Failed' }}</slot></span>
</template>

<style scoped>
.stamp {
  display: inline-block; width: max-content; rotate: -5deg; padding: 0.22em 0.5em 0.28em; border-radius: 0.22em;
  font: 850 1.9rem/1 var(--display); font-variation-settings: 'wdth' 84;
  background: var(--m-fail); color: var(--m-white); transition: background 0.2s;
}
.pass { background: var(--m-green); color: var(--m-ink); rotate: 3deg; }
:root[data-wireframe] .stamp:not(.pass) { color: #fff; }
</style>
