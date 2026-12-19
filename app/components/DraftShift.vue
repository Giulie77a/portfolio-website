<script setup lang="ts">
import type { DraftMode } from '~/utils/draft'
/** One short shift: five messages, then a plain account of what happened in each mode. */
const d = useDraft('careless', draftMessages[0]!.id)
const done = ref(false)
const desk = ref<{ show: (id: string) => void; root: HTMLElement }>()
const summary = ref<HTMLElement>()
const modes: { id: DraftMode; name: string }[] = [{ id: 'careless', name: 'Careless AI' }, { id: 'careful', name: 'Careful AI' }]

const go = (el?: HTMLElement) => el && window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 100, behavior: reducedMotion() ? 'auto' : 'smooth' })
async function finish() {
  done.value = true
  await nextTick()
  summary.value?.focus({ preventScroll: true })
  go(summary.value)
}
function play(m: DraftMode) {
  if (d.handled(m) === 5) d.restart(m)
  else {
    d.setMode(m)
    d.show(draftMessages.find((x) => d.tasks[m][x.id]!.phase !== 'sent')!.id)
  }
  go(desk.value?.root)
  desk.value?.root.querySelector<HTMLElement>('.modes [aria-pressed="true"]')?.focus({ preventScroll: true })
}
function headline(m: DraftMode) {
  const n = d.wrong(m).length
  if (!d.handled(m)) return 'You haven’t tried this one yet.'
  if (!n) return 'No wrong answer reached a customer.'
  return `${n} wrong ${n === 1 ? 'answer' : 'answers'} reached a customer.`
}
function line(m: DraftMode, id: string) {
  const t = d.tasks[m][id]!
  const x = draftMessages.find((y) => y.id === id)!
  if (t.phase !== 'sent') return { icon: undefined, text: 'Still waiting' }
  const how = t.bySelf ? ', sent by the AI itself' : t.ending === 'trouble' && m === 'careful' ? ', kept after a warning' : ''
  if (t.ending === 'trouble') return { icon: 'warn', text: x.trouble!.short + how } as const
  if (t.ending === 'yours') return { icon: 'person', text: 'your own words' + how } as const
  return { icon: 'check', text: 'a reply we can stand behind' + how } as const
}
</script>

<template>
  <section id="shift" class="wrap shift" aria-labelledby="shift-title">
    <div class="top">
      <h2 id="shift-title" class="display">Your shift starts now</h2>
      <p class="lead">Five customers are waiting. The AI has already written every reply. Send it, edit it, or ask for another one.</p>
    </div>
    <DraftDesk ref="desk" :d="d" shift @finish="finish" />
    <p class="keys"><span><b>Click inside the inbox to use the keyboard:</b></span><span><kbd>J</kbd> <kbd>K</kbd> next, previous</span><span><kbd>E</kbd> edit</span><span><kbd>N</kbd> new draft</span><span><kbd>R</kbd> receipt</span><span><kbd>Ctrl</kbd> or <kbd>⌘</kbd> <kbd>Enter</kbd> send</span></p>
    <p class="fake">Simulated AI responses, written for this demo. Dimmerly, its customers and its lamps are invented, and nothing you type leaves this page.</p>

    <div v-if="done" ref="summary" class="summary" tabindex="-1" aria-labelledby="sum-title">
      <h3 id="sum-title" class="display">End of shift</h3>
      <div class="two">
        <section v-for="m in modes" :key="m.id">
          <h4>{{ m.name }}</h4>
          <p class="head">{{ headline(m.id) }}</p>
          <ul v-if="d.handled(m.id)">
            <li v-for="x in draftMessages" :key="x.id"><DraftIcon v-if="line(m.id, x.id).icon" :name="line(m.id, x.id).icon!" /><span v-else /><p><b>{{ x.from }}</b> {{ line(m.id, x.id).text }}</p></li>
          </ul>
          <button type="button" @click="play(m.id)">{{ d.handled(m.id) === 5 ? 'Work this shift again' : d.handled(m.id) ? 'Continue this shift' : 'Work the same shift' }}</button>
        </section>
      </div>
    </div>
  </section>
</template>

<style scoped>
.shift { scroll-margin-top: 6rem; }
.top { display: grid; gap: 1.5rem; margin-bottom: clamp(2rem, 4vw, 3.5rem); }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; max-width: 52rem; }
.keys { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; margin-top: 1.25rem; } .keys b { font-weight: 600; }
kbd { font: 600 0.9rem/1 var(--body); padding: 0.25em 0.5em; border-radius: 0.35em; box-shadow: inset 0 0 0 1.5px currentColor; }
.fake { margin-top: 0.9rem; max-width: 60rem; text-wrap: pretty; }
.summary { margin-top: clamp(3rem, 6vw, 5rem); outline: none; } .summary h3 { font-size: clamp(2.4rem, 5vw, 5rem); }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2rem; }
.two section { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; padding: clamp(1.25rem, 3vw, 2.5rem); border-radius: calc(var(--radius) * 1.4); background: var(--tint); box-shadow: var(--edge); }
.two h4 { font-size: 1.0625rem; font-weight: 600; }
.head { font: 800 clamp(1.7rem, 2.8vw, 2.75rem)/1 var(--display); font-variation-settings: 'wdth' 80; text-wrap: balance; }
li { display: grid; grid-template-columns: 1.4rem 1fr; gap: 0.5rem; padding-block: 0.4rem; } li svg { margin-top: 0.2em; } li b { font-weight: 650; margin-right: 0.25em; } li b::after { content: ':'; }
.two button { margin-top: auto; min-height: 2.75rem; padding: 0 1.3rem; border-radius: 99px; background: var(--ink); color: var(--on-ink); font-weight: 600; }
@media (max-width: 800px) { .two { grid-template-columns: minmax(0, 1fr); } }
@media (hover: none) { .keys { display: none; } }
</style>
