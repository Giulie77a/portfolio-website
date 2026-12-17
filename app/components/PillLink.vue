<script setup lang="ts">
defineProps<{ to: string; tone?: 'ink' | 'paper' }>()
</script>

<template>
  <NuxtLink :to="to" class="pill" :class="tone ?? 'ink'">
    <span><slot /></span>
    <i><IconArrow /></i>
  </NuxtLink>
</template>

<style scoped>
.pill {
  display: inline-flex; align-items: center; gap: 0.8rem; width: fit-content;
  min-height: 2.75rem; padding: 0.3rem 0.3rem 0.3rem 1.15rem; border-radius: 99px;
  font-weight: 550; font-size: 0.975rem; white-space: nowrap;
}
.ink { background: var(--ink); color: var(--on-ink); }
.paper { background: var(--paper); color: var(--ink); box-shadow: var(--edge); }
i {
  display: grid; place-items: center; width: 2.15rem; height: 2.15rem; border-radius: 50%;
  background: var(--pop); color: var(--on-pop); transition: rotate 0.4s var(--ease);
}
.pill:hover i { rotate: 45deg; }
</style>
