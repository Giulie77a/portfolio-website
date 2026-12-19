<script setup lang="ts">
import type { DraftState } from '~/composables/useDraft'
import type { DraftMode } from '~/utils/draft'
/** The support inbox. It arranges itself by its own width: three columns, two, or one screen at a time. */
const props = defineProps<{ d: DraftState; shift?: boolean }>()
const emit = defineEmits<{ finish: [] }>()
const d = props.d
const WAIT = 30

const root = ref<HTMLElement>()
const reply = ref<{ finish: () => void; commit: () => void; trySend: () => void }>()
const receipt = ref(false)
const view = ref<'list' | 'message'>(props.shift ? 'list' : 'message')
const modes: { id: DraftMode; label: string }[] = [{ id: 'careless', label: 'Careless AI' }, { id: 'careful', label: 'Careful AI' }]

// Careless mode sends by itself, but only in the shift, only after you opened a message, and only while you can see it
const auto = ref(!!props.shift)
const left = ref(WAIT)
const armed = ref(false)
const seen = ref(false)
const counting = computed(() => auto.value && armed.value && d.mode.value === 'careless' && d.task.value.phase === 'ready')
let tick: ReturnType<typeof setInterval> | undefined
let io: IntersectionObserver | undefined
onMounted(() => {
  if (!props.shift) return
  io = new IntersectionObserver(([e]) => { seen.value = !!e?.isIntersecting }, { rootMargin: '-25% 0px -25% 0px' })
  io.observe(root.value!)
})
watch([counting, seen], ([on, visible]) => {
  clearInterval(tick)
  if (!on || !visible) return
  tick = setInterval(() => {
    if (document.hidden) return
    if (--left.value <= 0) { clearInterval(tick); send(true) }
  }, 1000)
})
watch([d.openId, d.mode], () => { receipt.value = false })
watch([d.openId, d.mode, () => d.task.value.phase], () => { left.value = WAIT })
onUnmounted(() => { clearInterval(tick); io?.disconnect() })
function stop() {
  auto.value = false
  d.said.value = 'Auto-send is off. Nothing leaves without you.'
  focus('.send')
}

async function focus(sel: string) {
  await nextTick()
  const el = root.value?.querySelector<HTMLElement>(sel)
  el?.focus({ preventScroll: true })
  if (el) reveal(el)
}
/** Only scrolls if the thing that just changed isn't on screen */
function reveal(el: HTMLElement) {
  const b = el.getBoundingClientRect()
  if (b.top < 90 || b.top > window.innerHeight - 140) window.scrollTo({ top: window.scrollY + b.top - 110, behavior: reducedMotion() ? 'auto' : 'smooth' })
}
function show(id: string) {
  reply.value?.commit()
  d.show(id)
  armed.value = true
  view.value = 'message'
  focus('.who')
}
function toList() { view.value = 'list'; focus('.list [aria-current]') }
function setMode(m: DraftMode) {
  reply.value?.commit()
  d.setMode(m)
}
function send(bySelf = false) {
  // When the AI sends by itself, don't pull the focus away from something else on the page
  const here = !bySelf || root.value?.contains(document.activeElement)
  if (d.send(bySelf) && here) focus('.after')
}
function undo() { d.undo(); focus('.send') }
function retry() { d.setMode('careful'); focus('.who') }
function forward() {
  if (d.next.value) show(d.next.value.id)
  else { d.release(); emit('finish') }
}

function step(by: number) {
  const at = draftMessages.findIndex((m) => m.id === d.openId.value) + by
  if (draftMessages[at]) show(draftMessages[at]!.id)
}
/** Shortcuts only listen while the focus is inside the inbox */
function keys(e: KeyboardEvent) {
  const phase = d.task.value.phase
  if (phase === 'editing') {
    if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); reply.value?.finish() }
    return
  }
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    if (phase === 'ready') { e.preventDefault(); reply.value?.trySend() }
    return
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const k = e.key.toLowerCase()
  if (k === 'j') step(1)
  else if (k === 'k') step(-1)
  else if (phase !== 'ready') return
  else if (k === 'e') d.edit()
  else if (k === 'n') d.redraft()
  else if (k === 'r') {
    if (d.careful.value) receipt.value = !receipt.value
    else d.said.value = 'Careless mode has no receipt.'
  } else return
  e.preventDefault()
}

const status = (id: string) => {
  const t = d.tasks[d.mode.value][id]!
  return t.phase !== 'sent' ? { icon: undefined, text: draftMessages.find((m) => m.id === id)!.ago } : t.held ? { icon: 'pause', text: 'On hold' } as const : { icon: 'check', text: 'Sent' } as const
}
const rows = computed(() => (d.message.value.order?.rows ?? []).map(([k, v]) => [k, k === 'Address' && Object.values(d.task.value.fixes).includes('done') ? 'Calle del Faro 12' : v] as const))
const arrived = computed(() => d.task.value.phase === 'sent' && !d.task.value.held)
const after = computed(() => {
  const t = d.task.value
  const m = d.message.value
  if (t.held) return { icon: 'pause', head: 'On hold', text: 'This leaves when you open the next message. Until then you can still take it back.' } as const
  const own = t.bySelf ? 'The AI sent this by itself. ' : ''
  if (t.ending === 'trouble') return { icon: 'warn', head: 'Sent, and it was wrong', text: own + m.trouble!.note + (d.careful.value ? ' You kept this sentence after the warning.' : '') } as const
  if (t.ending === 'yours') return { icon: 'person', head: 'Sent, in your words', text: 'This demo only knows its own sentences, so it can’t judge yours.' } as const
  return { icon: 'check', head: 'Sent, and it was right', text: own + m.fine + (!d.careful.value ? ' Careless mode is often right. That’s how people stop checking.' : '') } as const
})
defineExpose({ show, root })
</script>

<template>
  <div ref="root" class="desk" :class="`on-${view}`" role="group" tabindex="-1" aria-label="Dimmerly support inbox, a demo" @keydown="keys">
    <div class="bar">
      <p class="shop"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 2h7L17 11H3ZM10 11v6M6 18h8" /></svg>Dimmerly <span>support</span></p>
      <div class="modes" role="group" aria-label="Which AI writes the drafts">
        <button v-for="m in modes" :key="m.id" type="button" :aria-pressed="d.mode.value === m.id" @click="setMode(m.id)">{{ m.label }}</button>
      </div>
    </div>

    <div class="cols">
      <nav class="list" aria-label="Messages">
        <h3>Inbox <span>{{ 5 - d.handled(d.mode.value) }} waiting</span></h3>
        <ul>
          <li v-for="m in draftMessages" :key="m.id">
            <button type="button" :aria-current="d.openId.value === m.id || undefined" @click="show(m.id)">
              <b>{{ m.from }}</b><span class="subj">{{ m.subject }}</span>
              <span class="st"><DraftIcon v-if="status(m.id).icon" :name="status(m.id).icon!" />{{ status(m.id).text }}</span>
            </button>
          </li>
        </ul>
      </nav>

      <section class="talk" aria-label="Conversation">
        <button type="button" class="b quiet toinbox" @click="toList"><DraftIcon name="back" />Inbox</button>
        <h3 class="who" tabindex="-1">{{ d.message.value.from }}<span>{{ d.message.value.subject }}</span></h3>
        <p class="bubble" :lang="d.message.value.lang">{{ d.message.value.body }}</p>
        <p v-if="d.careful.value && d.message.value.translated" class="trans"><b>Translated by the AI</b><mark>{{ d.message.value.translated }}</mark></p>
        <details v-if="d.message.value.order" :key="`${d.mode.value}-${d.openId.value}`" class="order" :open="d.careful.value">
          <summary>Order {{ d.message.value.order.id }}</summary>
          <dl><div v-for="[k, v] in rows" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div></dl>
        </details>
        <template v-if="d.task.value.phase === 'sent'">
          <p class="bubble out"><b>{{ d.task.value.held ? 'On hold' : 'Sent' }}</b><template v-for="(l, i) in d.task.value.lines" :key="i">{{ i === 0 ? '' : l.p ? '\n\n' : ' ' }}<mark v-if="d.careful.value && !l.by">{{ l.text }}</mark><template v-else>{{ l.text }}</template></template></p>
          <p v-if="arrived && d.task.value.ending === 'trouble'" class="bubble">{{ d.message.value.trouble!.reply }}</p>
        </template>
      </section>

      <section class="draft" aria-label="Draft reply">
        <div v-if="d.task.value.phase === 'sent'" class="after" :class="[d.task.value.held ? 'held' : d.task.value.ending]" tabindex="-1">
          <h4><DraftIcon :name="after.icon" />{{ after.head }}</h4>
          <p>{{ after.text }}</p>
          <div class="row">
            <button v-if="d.task.value.held" type="button" class="b" @click="undo"><DraftIcon name="undo" />Undo</button>
            <button v-else-if="!d.careful.value && d.task.value.ending === 'trouble'" type="button" class="b main" @click="retry">Try it with the careful AI</button>
            <button v-if="d.next.value || shift" type="button" class="b" :class="{ main: d.careful.value || d.task.value.ending !== 'trouble' }" @click="forward">{{ d.next.value ? 'Next message' : 'Finish the shift' }}</button>
          </div>
        </div>
        <DraftReply v-else ref="reply" v-model:receipt="receipt" :d="d" :auto="auto" :countdown="counting ? left : undefined" @send="send()" @stop="stop" />
      </section>
    </div>
    <p class="sr-only" aria-live="polite">{{ d.said.value }}</p>
  </div>
</template>

<style scoped>
.desk { container-type: inline-size; background: var(--d-sheet); color: var(--ink); border: 1.5px solid var(--ink); border-radius: calc(var(--radius) * 1.1); font-size: 1rem; line-height: 1.45; overflow: clip; text-align: left; outline: none; }
.bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem 1rem; padding: 0.6rem 0.7rem 0.6rem 1.1rem; border-bottom: 1.5px solid var(--ink); }
.shop { display: flex; align-items: center; gap: 0.45rem; font-weight: 700; } .shop span { font-weight: 400; }
.shop svg { width: 1.3rem; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; }
.modes { display: flex; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--ink); }
.modes button { min-height: 2.75rem; padding: 0 1.1rem; border-radius: 99px; font-weight: 600; }
.modes [aria-pressed='true'] { background: var(--ink); color: var(--on-ink); }
.cols { display: grid; grid-template-columns: 12rem minmax(0, 1fr); }
.list { grid-row: span 2; border-right: 1.5px solid var(--ink); background: var(--d-desk); }
.list h3 { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; padding: 0.9rem 1rem 0.6rem 1.1rem; font-size: 1rem; font-weight: 700; } .list h3 span { font-weight: 400; font-size: 0.9rem; }
.list button { display: grid; width: 100%; text-align: left; padding: 0.65rem 1rem 0.65rem 1.1rem; border-top: 1px solid var(--d-line); line-height: 1.3; }
.list b { font-weight: 650; } .list button:hover { background: var(--d-sheet); }
.list [aria-current] { background: var(--d-sheet); box-shadow: inset 5px 0 0 var(--ink); }
.list :focus-visible { outline-offset: -3px; }
.st { font-size: 0.9rem; }
.talk, .draft { padding: 1.1rem 1.25rem; min-width: 0; }
.talk { display: grid; gap: 0.75rem; align-content: start; }
.draft { border-top: 1.5px solid var(--ink); }
.talk .b.toinbox { display: none; }
.who { font-size: 1.0625rem; font-weight: 700; outline: none; } .who span { display: block; font-weight: 400; }
.bubble { padding: 0.75rem 1rem; background: var(--d-desk); border-radius: 0.3rem 1rem 1rem 1rem; text-wrap: pretty; white-space: pre-line; box-shadow: var(--edge); }
.out { border-radius: 1rem 0.3rem 1rem 1rem; background: none; box-shadow: inset 0 0 0 1.5px var(--ink); } .out b { display: block; font-size: 0.9rem; }
.trans b { display: block; font-size: 0.9rem; } mark { color: inherit; background: var(--d-ai); padding: 0.1em 0.3em; border-radius: 0.3em; box-decoration-break: clone; -webkit-box-decoration-break: clone; line-height: 1.6; }
.order summary { cursor: pointer; font-weight: 650; min-height: 2.75rem; padding-top: 0.6rem; }
.order dl { border-top: 1px solid var(--d-line); } .order dl div { display: flex; justify-content: space-between; gap: 1rem; padding-block: 0.35rem; border-bottom: 1px solid var(--d-line); } .order dd { font-weight: 600; text-align: right; }
.after { display: grid; gap: 0.7rem; outline: none; } .after h4 { display: flex; align-items: center; gap: 0.5rem; font: 800 1.45rem/1.1 var(--display); font-variation-settings: 'wdth' 80; } .after p { text-wrap: pretty; }
.after.trouble { padding: 1.1rem 1.2rem; border-radius: 0.9rem; background: var(--ink); color: var(--on-ink); }
.after.trouble :deep(.b) { border-color: currentColor; } .after.trouble .main { background: var(--on-ink); color: var(--ink); }
.after.trouble :focus-visible { outline-color: var(--on-ink); }
.desk :deep(.row) { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.desk :deep(.b) { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 2.75rem; padding: 0 1rem; border: 1.5px solid var(--ink); border-radius: 99px; font-weight: 600; white-space: nowrap; }
.desk :deep(.b:hover:not(:disabled)) { background: var(--d-desk); color: var(--ink); } .desk :deep(.b:disabled) { opacity: 0.5; cursor: not-allowed; }
.desk :deep(.b.main) { background: var(--ink); color: var(--on-ink); } .desk :deep(.b.main:hover:not(:disabled)) { text-decoration: underline; text-underline-offset: 0.25em; background: var(--ink); color: var(--on-ink); }
.after.trouble .b.main, .after.trouble .b.main:hover:not(:disabled) { background: var(--on-ink); color: var(--ink); }
.desk :deep(.b.quiet) { border-color: transparent; padding-inline: 0.6rem; text-decoration: underline; text-underline-offset: 0.25em; }
.desk :deep(kbd) { font: 500 0.82rem/1 var(--body); padding: 0.25em 0.45em; border-radius: 0.35em; box-shadow: inset 0 0 0 1px currentColor; }
@media (hover: none) { .desk :deep(kbd) { display: none; } }

/* Two columns or a phone: the order fits on one line, so the draft starts higher */
@container (max-width: 63.99rem) {
  .order dl { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 0 1rem; border-bottom: 1px solid var(--d-line); } .order dl div { display: block; border: 0; } .order dd { text-align: left; }
  .order dt { font-size: 0.9rem; } .order dd { line-height: 1.25; padding-bottom: 0.2rem; }
  .talk, .draft { padding-block: 0.9rem; } .talk { gap: 0.4rem; } .draft :deep(.reply) { gap: 0.8rem; }
}
@container (min-width: 64rem) {
  .cols { grid-template-columns: 14.5rem minmax(0, 1fr) minmax(0, 1.35fr); min-height: 34rem; }
  .list { grid-row: auto; }
  .talk, .draft { padding: 1.4rem 1.5rem; }
  .draft { border-top: 0; border-left: 1.5px solid var(--ink); }
}
/* One screen at a time, with the buttons by your thumb */
@container (max-width: 38rem) {
  .bar { padding-inline: 1rem; } .modes { width: 100%; } .modes button { flex: 1; }
  .cols { grid-template-columns: minmax(0, 1fr); }
  .list { border-right: 0; } .list button { min-height: 4.75rem; grid-template-columns: 1fr auto; align-content: center; font-size: 1.0625rem; } .list .subj { grid-row: 2; }
  .on-message .list, .on-list .talk, .on-list .draft { display: none; }
  .talk, .draft { padding: 1rem; }
  .talk .b.toinbox { display: inline-flex; justify-self: start; margin-left: -0.6rem; }
  .draft :deep(.actions) { position: sticky; bottom: 0; margin: 0 -1rem -1rem; padding: 0.7rem 1rem 0.9rem; background: var(--d-sheet); border-top: 1.5px solid var(--ink); }
  .draft :deep(.actions .row) { flex-wrap: wrap; } .draft :deep(.actions .row .b) { flex: 1 0 auto; padding-inline: 0.8rem; } .draft :deep(.actions .row .send) { flex-grow: 3; }
  .draft :deep(.receipt li:not(.total)) { grid-template-columns: minmax(0, 1fr); }
}
</style>
