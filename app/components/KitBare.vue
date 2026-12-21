<script setup lang="ts">
/**
 * The same checkout, badly built ON PURPOSE. Every fault here is a common one:
 * no labels, a red line as the only error, tiny boxes, no focus ring, and "buttons" the keyboard can't reach.
 * It is only added to the page when a visitor asks for it. Never copy from this file.
 */
const kit = useKit()
const step = ref(0)
const v = reactive({ email: '', name: '', address: '', city: '' })
const tried = ref(false)
const news = ref(false)
const speed = ref(0)
const bad = (k: keyof typeof v) => tried.value && !v[k]
function next() {
  tried.value = true
  if (step.value === 0 ? v.email && v.name : v.address && v.city) { step.value++; tried.value = false }
}
</script>

<template>
  <KitSurface class="shop">
    <div class="brand">{{ kit.brand.value.name }}</div>
    <div class="body">
      <div class="steps"><span v-for="(s, i) in ['Contact', 'Delivery', 'Done']" :key="s" :class="{ now: i === step }">{{ s }}</span></div>
      <template v-if="step === 0">
        <div class="title">How can we reach you?</div>
        <input v-model="v.email" placeholder="Email" :class="{ bad: bad('email') }">
        <input v-model="v.name" placeholder="Full name" :class="{ bad: bad('name') }">
        <div class="tick" @click="news = !news"><i :class="{ on: news }" />Email me when there’s something new</div>
      </template>
      <template v-else-if="step === 1">
        <div class="title">Where should it go?</div>
        <input v-model="v.address" placeholder="Street and number" :class="{ bad: bad('address') }">
        <input v-model="v.city" placeholder="Town or city" :class="{ bad: bad('city') }">
        <div v-for="(s, i) in ['Standard, free', 'Express, €9']" :key="s" class="tick" @click="speed = i"><i class="dot" :class="{ on: speed === i }" />{{ s }}</div>
      </template>
      <div v-else class="title">That’s it, you’re done</div>
      <div v-if="step < 2" class="btn" @click="next">Continue</div>
      <div v-else class="btn" @click="step = 0">Start again</div>
    </div>
  </KitSurface>
</template>

<style scoped>
.shop { border-radius: var(--radius); overflow: clip; }
.brand { padding: 0.85rem 1.75rem; background: var(--kt-brand); color: var(--kt-on-brand); font: var(--kt-weight) calc(1.5rem * var(--kt-scale))/1.1 var(--kt-head); }
.body { display: flex; flex-direction: column; gap: 1rem; padding: 1.25rem 1.75rem 1.75rem; }
.steps { display: flex; gap: 1.25rem; font-size: 0.8rem; color: color-mix(in srgb, var(--kt-ink) 35%, var(--kt-page)); } .now { color: var(--kt-brand); }
.title { font: var(--kt-weight) calc(1.9rem * var(--kt-scale))/1.15 var(--kt-head); }
input { height: var(--kt-size); padding: 0 1rem; border: 1px solid color-mix(in srgb, var(--kt-ink) 15%, var(--kt-page)); border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); background: var(--kt-page); color: var(--kt-ink); font: 400 1rem/1 var(--kt-text); }
input::placeholder { color: color-mix(in srgb, var(--kt-ink) 35%, var(--kt-page)); opacity: 1; }
.shop input:focus { outline: none; } .bad { border-color: #e5484d; }
.tick { display: flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; line-height: 14px; cursor: pointer; }
.tick i { width: 12px; height: 12px; border: 1px solid color-mix(in srgb, var(--kt-ink) 30%, var(--kt-page)); } .dot { border-radius: 50%; } .tick .on { background: var(--kt-brand); }
.btn { display: grid; place-items: center; height: var(--kt-size); border-radius: min(var(--kt-round), calc(var(--kt-size) / 2)); background: var(--kt-button); color: var(--kt-on-button); font: var(--kt-weight) calc(1.0625rem * var(--kt-scale))/1 var(--kt-head); cursor: pointer; }
</style>
