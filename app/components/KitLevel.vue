<script setup lang="ts">
/** The kit's health, shown the way a builder checks a shelf. */
const kit = useKit()
const now = computed(() => kit.problems.value[0] ?? kit.advice.value[0])
const head = computed(() => {
  const n = kit.problems.value.length
  if (n) return n === 1 ? 'One thing is off' : `${n} things are off`
  return kit.advice.value.length ? 'Level, with a tip' : 'Everything’s level'
})
const note = computed(() => now.value?.note ?? (kit.said.value || `All ${kit.checks.value.length} checks pass.`))

// Screen readers hear the result once you stop dragging, not at every step on the way
const spoken = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
watch([head, note, kit.said], () => {
  clearTimeout(timer)
  timer = setTimeout(() => { spoken.value = [kit.said.value, `${head.value}.`, now.value?.note].filter(Boolean).join(' ') }, 600)
})
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="level" :style="{ '--lean': kit.lean.value }">
    <KitVial class="tube" :lean="kit.lean.value" />
    <div class="say"><p class="head">{{ head }}</p><p class="note">{{ note }}</p></div>
    <div class="do">
      <button v-if="now" type="button" class="dark" @click="kit.fix(now.id)">Fix it</button>
      <button v-else type="button" class="dark" @click="kit.breakIt">Break something</button>
      <button v-if="kit.problems.value.length > 1" type="button" @click="kit.fixAll">Fix all {{ kit.problems.value.length }}</button>
    </div>
    <p class="sr-only" role="status">{{ spoken }}</p>
  </div>
</template>

<style scoped>
.level { display: grid; grid-template-columns: 11.5rem minmax(0, 1fr) auto; align-items: center; gap: 1.25rem; min-height: 5.5rem; padding: 0.7rem 1.1rem; background: var(--k-tool); color: var(--ink); border-radius: 0.9rem; box-shadow: var(--edge); transform-origin: 0 100%; rotate: calc(var(--lean) * -1.3deg); transition: rotate 0.6s cubic-bezier(0.3, 1.5, 0.5, 1); }
.tube { font-size: 1.15rem; }
.head { font: 800 1.6rem/1.05 var(--display); font-variation-settings: 'wdth' 80; }
.note { margin-top: 0.2rem; font-weight: 500; line-height: 1.3; text-wrap: pretty; }
.do { display: flex; gap: 0.4rem; }
.do button { min-height: 2.75rem; padding: 0 1.15rem; border-radius: 99px; font-weight: 600; box-shadow: inset 0 0 0 1.5px var(--ink); white-space: nowrap; }
.do .dark { background: var(--ink); color: var(--on-ink); }
.level :focus-visible { outline-color: var(--ink); }
@media (max-width: 1180px) and (min-width: 901px) { .level { grid-template-columns: 8rem minmax(0, 1fr) auto; } .tube { font-size: 0.9rem; } .do { flex-direction: column; } }
@media (max-width: 700px) {
  .level { grid-template-columns: 7rem minmax(0, 1fr); gap: 0.75rem 1rem; align-content: start; min-height: 11.5rem; }
  .tube { font-size: 0.85rem; } .head { font-size: 1.4rem; } .say { display: contents; } .note { grid-column: 1 / -1; min-height: 2.6em; margin: 0; } .do { grid-column: 1 / -1; } .do button { flex: 1; }
}
</style>
