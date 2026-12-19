<script setup lang="ts">
import type { DraftState } from '~/composables/useDraft'
import type { DraftMode } from '~/utils/draft'
/** The real draft card, frozen in one state. It's a picture: the caption next to it carries the meaning. */
const props = defineProps<{ id: string; mode?: DraftMode; receipt?: boolean; set?: (d: DraftState) => void }>()
const d = useDraft(props.mode ?? 'careful', props.id)
props.set?.(d)
</script>

<template>
  <div class="spec d-kit" inert aria-hidden="true">
    <DraftAfter v-if="d.task.value.phase === 'sent'" :d="d" />
    <DraftReply v-else :d="d" :receipt="receipt" />
  </div>
</template>

<style scoped>
.spec { padding: 1.25rem 1.35rem; background: var(--d-sheet); color: var(--ink); border: 1.5px solid var(--ink); border-radius: var(--radius); line-height: 1.45; font-size: 1rem; }
</style>
