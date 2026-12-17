<script setup lang="ts">
useSeoMeta({ title: 'Work', description: `Design projects by ${fullName}.` })
</script>

<template>
  <section class="wrap work">
    <h1 class="display">Work</h1>
    <WorkGrid />
  </section>
</template>

<style scoped>
.work { padding-top: 8rem; }
.work h1 { margin-bottom: clamp(2rem, 4vw, 3.5rem); }
</style>
