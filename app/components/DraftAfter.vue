<script setup lang="ts">
import type { DraftState } from '~/composables/useDraft'
/** What happened after pressing Send: on hold, right, wrong, or in your own words. */
const props = defineProps<{ d: DraftState; shift?: boolean }>()
const emit = defineEmits<{ undo: []; retry: []; forward: [] }>()
const d = props.d
const after = computed(() => {
  const t = d.task.value
  const m = d.message.value
  if (t.held) return { icon: 'pause', head: 'On hold', text: 'This leaves when you open the next message. Until then you can still take it back.' } as const
  const own = t.bySelf ? 'The AI sent this by itself. ' : ''
  if (t.ending === 'trouble') return { icon: 'warn', head: 'Sent, and it was wrong', text: own + m.trouble!.note + (d.careful.value ? ' You kept this sentence after the warning.' : '') } as const
  if (t.ending === 'yours') return { icon: 'person', head: 'Sent, in your words', text: 'This demo only knows its own sentences, so it can’t judge yours.' } as const
  return { icon: 'check', head: 'Sent, and it was right', text: own + m.fine + (!d.careful.value ? ' Careless mode is often right. That’s how people stop checking.' : '') } as const
})
</script>

<template>
  <div class="after" :class="[d.task.value.held ? 'held' : d.task.value.ending]" tabindex="-1">
    <h4><DraftIcon :name="after.icon" />{{ after.head }}</h4>
    <p>{{ after.text }}</p>
    <div class="row">
      <button v-if="d.task.value.held" type="button" class="b" @click="emit('undo')"><DraftIcon name="undo" />Undo</button>
      <button v-else-if="!d.careful.value && d.task.value.ending === 'trouble'" type="button" class="b main" @click="emit('retry')">Try it with the careful AI</button>
      <button v-if="d.next.value || shift" type="button" class="b" :class="{ main: d.careful.value || d.task.value.ending !== 'trouble' }" @click="emit('forward')">{{ d.next.value ? 'Next message' : 'Finish the shift' }}</button>
    </div>
  </div>
</template>

<style scoped>
.after { display: grid; gap: 0.7rem; outline: none; } .after h4 { display: flex; align-items: center; gap: 0.5rem; font: 800 1.45rem/1.1 var(--display); font-variation-settings: 'wdth' 80; } .after p { text-wrap: pretty; }
.after.trouble { padding: 1.1rem 1.2rem; border-radius: 0.9rem; background: var(--ink); color: var(--on-ink); }
.after.trouble .b { border-color: currentColor; } .after.trouble .main { background: var(--on-ink); color: var(--ink); }
.after.trouble :focus-visible { outline-color: var(--on-ink); }
.after.trouble .b.main, .after.trouble .b.main:hover:not(:disabled) { background: var(--on-ink); color: var(--ink); }
</style>

<!-- Not scoped on purpose: every draft component shares these buttons -->
<style>
.d-kit .row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.d-kit .b { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 2.75rem; padding: 0 1rem; border: 1.5px solid var(--ink); border-radius: 99px; font-weight: 600; white-space: nowrap; }
.d-kit .b:hover:not(:disabled) { background: var(--d-desk); color: var(--ink); } .d-kit .b:disabled { opacity: 0.5; cursor: not-allowed; }
.d-kit .b.main { background: var(--ink); color: var(--on-ink); } .d-kit .b.main:hover:not(:disabled) { text-decoration: underline; text-underline-offset: 0.25em; background: var(--ink); color: var(--on-ink); }
.d-kit .b.quiet { border-color: transparent; padding-inline: 0.6rem; text-decoration: underline; text-underline-offset: 0.25em; }
.d-kit kbd { font: 500 0.82rem/1 var(--body); padding: 0.25em 0.45em; border-radius: 0.35em; box-shadow: inset 0 0 0 1px currentColor; }
@media (hover: none) { .d-kit kbd { display: none; } }
</style>
