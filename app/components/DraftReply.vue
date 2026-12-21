<script setup lang="ts">
import type { DraftState } from '~/composables/useDraft'
import type { DraftLine } from '~/utils/draft'
/** The draft card: the letter, its receipt, what to check, and the buttons. */
const props = defineProps<{ d: DraftState; countdown?: number; auto?: boolean }>()
const emit = defineEmits<{ send: []; stop: [] }>()
const d = props.d
// ⌘ on a Mac, Ctrl everywhere else
const mod = ref('Ctrl')
onMounted(() => { if (/Mac|iPhone|iPad/.test(navigator.platform)) mod.value = '⌘' })
const receipt = defineModel<boolean>('receipt', { default: false })

const id = useId()
const text = ref('')
const area = ref<HTMLTextAreaElement>()
const root = ref<HTMLElement>()
watch(() => [d.task.value.phase, d.openId.value, d.mode.value], async ([phase]) => {
  if (phase !== 'editing') return
  text.value = draftText(d.task.value.lines)
  await nextTick()
  area.value?.focus({ preventScroll: true })
  grow()
}, { immediate: true })
watch(text, () => nextTick(grow))
function grow() {
  const a = area.value
  if (!a) return
  a.style.height = 'auto'
  a.style.height = `${a.scrollHeight + 4}px`
}

const paras = computed(() => d.task.value.lines.reduce<DraftLine[][]>((all, l) => {
  if (l.p || !all.length) all.push([])
  all.at(-1)!.push(l)
  return all
}, []))
const isOpen = (l: DraftLine) => d.open.value.includes(l)
const source = (id?: string) => d.message.value.sources.find((s) => s.id === id)
const backed = computed(() => d.task.value.lines.filter((l) => l.source).length)
const plain = (l: DraftLine, i: number) => (l.by === 'you' ? 'Written by you' : isOpen(l) ? l.flag!.label : d.task.value.fixes[l.text] === 'done' ? 'Made true by you' : d.task.value.fixes[l.text] === 'kept' ? 'Kept by you, no source' : i === 0 ? 'A greeting' : l.text.endsWith('?') ? 'A question' : 'No source')

const label = computed(() => {
  const t = d.task.value
  if (t.phase === 'generating') return { icon: 'pen', text: 'Writing a new draft', why: 'You can keep reading the message.' } as const
  if (t.undone) return { icon: 'undo', text: 'Undone', why: 'Nothing reached the customer. Change what you like.' } as const
  if (d.open.value.length) {
    const s = d.version.value.sure === 'unsure' ? 'unsure' : 'check'
    return { icon: s === 'unsure' ? 'question' : 'eye', text: draftSure[s], why: d.version.value.why } as const
  }
  if (d.edited.value) return { icon: 'person', text: 'Edited by you', why: 'Your sentences are underlined. The AI hasn’t checked them.' } as const
  if (d.version.value.sure !== 'sure') return { icon: 'check', text: 'Checked by you', why: 'Nothing left to check. It’s ready when you are.' } as const
  return { icon: 'check', text: draftSure.sure, why: d.version.value.why } as const
})

const commit = () => d.save(text.value)
async function finish() {
  commit()
  await nextTick()
  root.value?.querySelector<HTMLElement>('.edit')?.focus({ preventScroll: true })
}
async function settle(l: DraftLine, how: 'safer' | 'done' | 'kept') {
  d.fix(l, how)
  await nextTick()
  root.value?.querySelector<HTMLElement>('.send')?.focus({ preventScroll: true })
}
async function goBack() {
  d.back()
  await nextTick()
  root.value?.querySelector<HTMLElement>('.edit')?.focus({ preventScroll: true })
}
/** The buttons disappear while writing, so the focus moves to the message instead of getting lost */
function redraft() {
  root.value?.closest('.desk')?.querySelector<HTMLElement>('.who')?.focus({ preventScroll: true })
  d.redraft()
}
function trySend() {
  if (d.open.value.length) {
    const f = root.value?.querySelector<HTMLElement>('.flag')
    f?.focus()
    d.said.value = 'Check this before sending.'
  } else emit('send')
}
defineExpose({ finish, commit, trySend })
</script>

<template>
  <div ref="root" class="reply" :class="d.mode.value">
    <div v-if="d.careful.value" class="label">
      <div class="head">
        <p class="sure"><DraftIcon :name="label.icon" />{{ label.text }}</p>
        <button v-if="d.task.value.phase === 'ready'" type="button" class="b" :aria-expanded="receipt" aria-keyshortcuts="r" @click="receipt = !receipt"><DraftIcon name="receipt" />{{ receipt ? 'Close' : 'Receipt' }}<span v-if="receipt" class="sr-only"> receipt</span><kbd>R</kbd></button>
      </div>
      <p class="why">{{ label.why }}</p>
    </div>
    <div v-else class="label boast">
      <p class="sure"><DraftIcon name="check" />{{ d.task.value.phase === 'generating' ? 'Writing' : 'Perfect reply, 99% match' }}</p>
    </div>

    <div v-if="d.task.value.phase === 'generating'" class="writing" aria-hidden="true">
      <template v-if="d.careful.value"><p v-for="(s, i) in d.message.value.sources" :key="s.id" :style="{ animationDelay: `${i * 0.35}s` }">Reading {{ s.title }}</p></template>
      <span v-else /><span /><span />
    </div>

    <div v-else-if="d.task.value.phase === 'editing'" class="editor">
      <label :for="id">Your reply to {{ d.message.value.from }}</label>
      <textarea :id="id" ref="area" v-model="text" rows="6" data-lenis-prevent />
      <div class="row"><button type="button" class="b main" @click="finish">Done editing<kbd>Esc</kbd></button></div>
    </div>

    <template v-else>
      <ol v-if="receipt && d.careful.value" class="receipt" aria-label="Receipt: where each sentence came from">
        <li v-for="(l, i) in d.task.value.lines" :key="i" :class="{ you: l.by, stop: isOpen(l) }">
          <p><mark :lang="l.en ? 'es' : undefined">{{ l.text }}</mark><small v-if="l.en">In English: {{ l.en }}</small></p>
          <details v-if="source(l.source)">
            <summary><span>{{ source(l.source)!.kind }}</span>{{ source(l.source)!.title }}</summary>
            <blockquote>{{ source(l.source)!.quote }}</blockquote>
          </details>
          <p v-else class="none"><DraftIcon v-if="isOpen(l)" name="warn" /><DraftIcon v-else-if="l.by" name="person" />{{ plain(l, i) }}</p>
        </li>
        <li class="total"><span>Sentences with a source</span><span>{{ backed }} of {{ d.task.value.lines.length }}</span></li>
      </ol>
      <div v-else class="letter">
        <p v-for="(para, n) in paras" :key="n"><template v-for="(l, i) in para" :key="i"><mark :class="{ you: l.by, stop: isOpen(l) }" :lang="l.en ? 'es' : undefined"><span v-if="isOpen(l)" class="sr-only">Needs checking: </span>{{ l.text }}</mark>{{ ' ' }}</template></p>
      </div>

      <section v-for="l in d.open.value" :key="l.text" class="flag" tabindex="-1" :aria-label="l.flag!.label">
        <h4><DraftIcon name="warn" />{{ l.flag!.label }}</h4>
        <p>{{ l.flag!.why }}</p>
        <blockquote><b>{{ source(l.flag!.source)!.title }}</b>{{ source(l.flag!.source)!.quote }}</blockquote>
        <p v-if="l.flag!.safer" class="safer"><b>Safer</b><mark>{{ l.flag!.safer.map((s) => s.text).join(' ') }}</mark></p>
        <div class="row">
          <button v-if="l.flag!.safer" type="button" class="b main" @click="settle(l, 'safer')">Use the safer wording</button>
          <button v-else type="button" class="b main" @click="settle(l, 'done')">{{ l.flag!.todo }}</button>
          <button type="button" class="b quiet" @click="settle(l, 'kept')">Keep it anyway</button>
        </div>
      </section>

      <button v-if="d.careful.value && d.task.value.before" type="button" class="b quiet last" @click="goBack"><DraftIcon name="undo" />Undo last change</button>

      <div class="actions">
        <p v-if="auto && !d.careful.value" class="auto"><span>{{ countdown === undefined ? 'Auto-send is on for the next messages.' : `Sends by itself in ${countdown} s` }}</span><button type="button" class="b quiet" @click="emit('stop')"><DraftIcon name="pause" />Turn off</button></p>
        <div class="row">
          <button type="button" class="b send" :class="{ main: !d.open.value.length }" :disabled="!d.task.value.lines.length" aria-keyshortcuts="Control+Enter Meta+Enter" @click="trySend">{{ d.open.value.length ? 'Check 1 thing' : 'Send' }}<kbd v-if="!d.open.value.length">{{ mod }} ↵</kbd></button>
          <button type="button" class="b edit" aria-keyshortcuts="e" @click="d.edit()">Edit<kbd>E</kbd></button>
          <button type="button" class="b" aria-keyshortcuts="n" @click="redraft">New draft<kbd>N</kbd></button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.reply { display: grid; gap: 1rem; align-content: start; }
.label { display: grid; gap: 0.15rem; }
.sure { display: flex; align-items: center; gap: 0.5rem; font: 800 1.45rem/1.1 var(--display); font-variation-settings: 'wdth' 80; }
.head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; min-height: 2.75rem; }
.why { text-wrap: pretty; }
.last { justify-self: start; margin-left: -0.6rem; }
.letter { display: grid; gap: 0.7rem; font-size: 1.0625rem; line-height: 1.65; }
mark { color: inherit; background: var(--d-ai); padding: 0.1em 0.3em; margin-inline: -0.1em; border-radius: 0.3em; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
mark.you, .you mark { background: none; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.25em; }
mark.stop, .stop mark { box-shadow: 0 0 0 2px var(--ink); }
.careless mark { background: none; padding: 0; margin: 0; text-decoration: none; }
:root[data-wireframe] mark:not(.you) { border-bottom: 2px dotted var(--ink); }

.receipt { border-block: 2px dashed var(--ink); font-variant-numeric: tabular-nums; }
.receipt li { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 0.25rem 1.25rem; padding-block: 0.6rem; align-items: start; animation: tear 0.3s var(--ease) both; }
.receipt li + li { border-top: 1px solid var(--d-line); }
.receipt small { display: block; font-size: 0.9rem; margin-top: 0.35rem; }
.receipt mark { line-height: 1.6; }
summary { cursor: pointer; min-height: 2.75rem; font-weight: 600; line-height: 1.3; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em; list-style-position: outside; }
summary span { display: block; font-weight: 400; font-size: 0.9rem; }
details blockquote { padding-bottom: 0.4rem; font-size: 0.975rem; }
.none { display: flex; gap: 0.4rem; align-items: baseline; }
.receipt .total { grid-template-columns: 1fr auto; font: 800 1.15rem/1.2 var(--display); font-variation-settings: 'wdth' 80; border-top: 2px solid var(--ink) !important; }
@keyframes tear { from { opacity: 0; translate: 0 -0.5rem; } }

.flag { display: grid; gap: 0.65rem; padding: 1rem 1.1rem; border: 2px solid var(--ink); border-radius: 0.9rem; background: var(--d-warn); }
.flag h4 { display: flex; align-items: center; gap: 0.5rem; font-size: 1.0625rem; font-weight: 700; }
.flag blockquote { padding: 0.6rem 0.8rem; background: var(--d-sheet); border-radius: 0.5rem; font-size: 0.975rem; box-shadow: var(--edge); }
.flag b { display: block; font-weight: 650; }
.safer mark { line-height: 1.65; }

.actions { display: grid; gap: 0.6rem; }
.auto { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.25rem 1rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.writing { display: grid; gap: 0.6rem; min-height: 9rem; align-content: start; }
.writing p { animation: tear 0.3s var(--ease) both; }
.writing span { height: 1.1rem; border-radius: 0.3rem; background: var(--d-ai); animation: pulse 1s ease-in-out infinite alternate; } .writing span:last-child { width: 60%; }
.careless .writing span { background: var(--d-line); }
@keyframes pulse { to { opacity: 0.45; } }
.editor { display: grid; gap: 0.5rem; } .editor label { font-weight: 600; }
textarea { width: 100%; min-height: 10rem; resize: vertical; padding: 0.8rem 0.9rem; font: inherit; font-size: 1.0625rem; line-height: 1.6; color: var(--ink); background: var(--d-sheet); border: 2px solid var(--ink); border-radius: 0.7rem; }
</style>
