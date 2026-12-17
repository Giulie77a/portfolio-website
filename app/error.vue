<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)
</script>

<template>
  <div class="error">
    <p>{{ error.statusCode }}</p>
    <h1 class="display">{{ missing ? 'This frame is empty' : 'Something broke' }}</h1>
    <p>{{ missing ? 'The page you want moved or never existed.' : 'Try again in a moment.' }}</p>
    <PillLink to="/" @click.prevent="clearError({ redirect: '/' })">Back to the homepage</PillLink>
  </div>
</template>

<style scoped>
.error {
  min-height: 100svh; display: grid; place-content: center; justify-items: center;
  gap: 1.25rem; text-align: center; background: var(--tint); padding: var(--gutter);
}
</style>
