<script setup lang="ts">
/** Test 1: take both versions of the symbol down to icon size. */
const size = ref(64)
// The letters inside the first symbol are 6% as tall as the gear
const letters = computed(() => size.value * 0.06)
const readable = computed(() => letters.value >= 7)
</script>

<template>
  <div class="bench">
    <div class="pair">
      <figure>
        <div class="dish"><MachGear lettered :style="{ height: `${size}px` }" /></div>
        <figcaption><b>First version</b> The name sits inside the gear. <MachStamp :pass="readable" /></figcaption>
      </figure>
      <figure>
        <div class="dish"><MachGear :style="{ height: `${size}px` }" /></div>
        <figcaption><b>After the test</b> The gear works alone. <MachStamp pass /></figcaption>
      </figure>
    </div>
    <div class="control">
      <label for="shrink">Symbol height: {{ size }} px</label>
      <input id="shrink" v-model.number="size" type="range" min="16" max="200" :aria-valuetext="`${size} pixels, letters ${letters.toFixed(1)} pixels tall`">
      <output for="shrink">The letters are now {{ letters.toFixed(1) }} px tall.</output>
    </div>
  </div>
</template>

<style scoped>
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.dish { height: 17rem; display: grid; place-items: center; background: var(--m-white); border-radius: var(--radius); box-shadow: var(--edge); }
.dish svg { max-width: 92%; }
figcaption { display: grid; justify-items: start; gap: 0.2rem; margin-top: 1rem; }
figcaption .stamp { margin-top: 0.6rem; }
@media (max-width: 600px) { .dish { height: 14rem; } }
</style>
