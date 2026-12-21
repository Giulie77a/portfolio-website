<script setup lang="ts">
import type { DraftState } from '~/composables/useDraft'
/** Everything after the shift: decisions, states, patterns, what isn't tested, and the lesson. */
// Shown on your computer only, never on the published site
const todo = import.meta.dev ? 'Only you can see this box. Find five people who answer customers for a living, give them the same shift, and replace the questions here with what really happened.' : ''

const hax = 'https://www.microsoft.com/en-us/haxtoolkit/library/'
const pair = 'https://pair.withgoogle.com/guidebook-v2/chapter/'
const links = {
  wrong: { label: 'Microsoft, guideline 2: Make clear how well the system can do what it can do', url: hax },
  trust: { label: 'Google PAIR: Explainability + Trust', url: `${pair}explainability-trust/` },
  why: { label: 'Microsoft, guideline 11: Make clear why the system did what it did', url: hax },
  fix: { label: 'Microsoft, guideline 9: Support efficient correction', url: hax },
  control: { label: 'Google PAIR: Feedback + Control', url: `${pair}feedback-controls/` },
}
const decisions = [
  {
    title: 'A reason, not a score',
    learned: 'Google’s guidebook says people shouldn’t trust an AI in every situation, but learn when to trust it. “99% match” doesn’t help with that. Match with what?',
    designed: 'Three labels: Sure, Check one thing, Not sure. Each one comes with a reason, and the sentence in doubt gets an outline.',
    cost: 'Three words say less than a number. And if too many drafts say “Check one thing”, people will stop reading it.',
    links: [links.wrong, links.trust], show: 'label',
  },
  {
    title: 'Every sentence has a receipt',
    learned: 'Microsoft’s guidelines ask for a way to see why the system did what it did. One link under a whole reply is too vague to check quickly.',
    designed: 'Open the receipt and the letter splits into sentences, each next to the order or article it came from. Sentences without a source say so.',
    cost: 'It’s more work to build. And a source only shows where a sentence came from, not that the AI understood it.',
    links: [links.why], show: 'receipt',
  },
  {
    title: 'Undo that doesn’t rush you',
    learned: 'The guidelines say fixing the AI should be easy. My first thought was an Undo button with a countdown, but that only works if you’re quick.',
    designed: 'A sent reply waits until you open the next message. No timer. New drafts and edits can be undone too.',
    cost: 'Every customer waits a little longer, and the last reply stays on hold until you finish your shift.',
    links: [links.fix, links.control], show: 'hold',
  },
] as const

const states: { name: string; text: string; id: string; set?: (d: DraftState) => void }[] = [
  { name: 'Conflict with a policy', text: 'Names the problem, shows the rule, offers a way out. You can still say no.', id: 'refund' },
  { name: 'Low confidence', text: 'The AI may have misread the message, so it asks you to read it yourself.', id: 'smell' },
  { name: 'Edited by a person', text: 'Your words lose the pink and get an underline. The AI doesn’t claim to have checked them.', id: 'bulb', set: (d) => { d.edit(); d.save('Hi Priya,\n\nThe Heron takes an E27 bulb, up to 8 watts. There’s one in the box, so save your money.') } },
  { name: 'Undone', text: 'Says the one thing you want to know: nobody received it.', id: 'bulb', set: (d) => { d.send(); d.undo() } },
  { name: 'Writing', text: 'Shows what it’s reading, and leaves the customer’s message where it was.', id: 'cracked', set: (d) => { d.task.value.phase = 'generating' } },
  { name: 'Sent', text: 'Appears when the reply has really left, not when you press the button.', id: 'bulb', set: (d) => { d.send(); d.release() } },
]

const tests = [
  { q: 'Do people read the warning, or click past it?', how: 'Give five agents the same five messages. Count how many flagged sentences go out unread.', change: 'If two or more send one without reading, the warning has to work harder.' },
  { q: 'Does anybody open the receipt?', how: 'Don’t mention it. Watch if they open it, and when.', change: 'If nobody does, sources should sit next to the doubtful sentence only.' },
  { q: 'Do they still check after ten good drafts?', how: 'Use a longer shift, with the first mistake near the end.', change: 'If they stop checking, “Sure” is too comfortable.' },
  { q: 'Is “on hold” clear, or does it feel slow?', how: 'Ask them when they think the customer got the reply.', change: 'If they guess wrong, the wording isn’t good enough.' },
]
const warnings = ['Conflicts with a policy', 'Nothing backs this up', 'Not true yet', 'Probably misread']
</script>

<template>
  <div>
    <section class="wrap part">
      <h2 class="display">Three decisions, and what they cost</h2>
      <p class="lead wide">I started from two public guides on designing with AI, one by Microsoft and one by Google. Then I had to decide what they mean for one busy person and five messages.</p>
      <div class="decisions">
        <section v-for="x in decisions" :key="x.title" class="decision">
          <div class="why">
            <h3 class="display">{{ x.title }}</h3>
            <p><b>What I learned:</b> {{ x.learned }}</p>
            <p><b>What I designed:</b> {{ x.designed }}</p>
            <p><b>What it costs:</b> {{ x.cost }}</p>
            <ul class="links"><li v-for="l in x.links" :key="l.label"><a :href="l.url" target="_blank" rel="noopener">{{ l.label }}<span class="sr-only"> (opens in a new tab)</span></a></li></ul>
          </div>
          <div class="show" aria-hidden="true">
            <template v-if="x.show === 'label'">
              <p class="was"><DraftIcon name="check" />Perfect reply, 99% match</p>
              <ul class="labels">
                <li><b><DraftIcon name="check" />Sure</b>Both answers are on the product page.</li>
                <li><b><DraftIcon name="eye" />Check one thing</b>The delivery day isn’t written anywhere.</li>
                <li><b><DraftIcon name="question" />Not sure</b>Please read the message yourself.</li>
              </ul>
            </template>
            <DraftSpecimen v-else-if="x.show === 'receipt'" id="cracked" receipt :set="(d) => d.fix(d.open.value[0]!, 'safer')" />
            <template v-else>
              <p class="was">Sent. Undo in 5, 4, 3…</p>
              <DraftSpecimen id="bulb" :set="(d) => { d.send() }" />
            </template>
          </div>
        </section>
      </div>
    </section>

    <section class="wrap part">
      <h2 class="display">Six states of one draft</h2>
      <p class="lead wide">The easy version of this screen is a nice reply and a Send button. Most of the work was in the moments around it.</p>
      <div class="states">
        <figure v-for="s in states" :key="s.name">
          <figcaption><h3>{{ s.name }}</h3><p>{{ s.text }}</p></figcaption>
          <DraftSpecimen :id="s.id" :set="s.set" />
        </figure>
      </div>
    </section>

    <section class="wrap part">
      <h2 class="display">The small kit behind it</h2>
      <p class="lead wide">Four pieces and one strict rule: pink is only for what the AI wrote.</p>
      <div class="kit">
        <div class="cell pink">
          <p class="big"><mark>The AI wrote this.</mark> <span>You wrote this.</span></p>
          <p><b>Who wrote it</b>Pink for the AI, an underline for people. Dark text on this pink measures 10.2 to 1, and small text needs 4.5.</p>
        </div>
        <div class="cell lab">
          <ul><li><DraftIcon name="check" />Sure</li><li><DraftIcon name="eye" />Check one thing</li><li><DraftIcon name="question" />Not sure</li></ul>
          <p><b>Confidence label</b>An icon, words and a reason. Never a percentage.</p>
        </div>
        <div class="cell warn">
          <ul><li v-for="w in warnings" :key="w"><DraftIcon name="warn" />{{ w }}</li></ul>
          <p><b>Warning</b>The title says what kind of problem it is. Under it there’s a source, a fix and a way to say no.</p>
        </div>
        <div class="cell rec">
          <div class="slip"><p><mark>It takes 3 to 5 working days.</mark></p><p><small>Help article</small>Delivery times</p></div>
          <p><b>Source receipt</b>One line per sentence. Open the source to read the exact words.</p>
        </div>
      </div>
    </section>

    <section class="part dark">
      <div class="wrap">
        <h2 class="display">Not tested yet</h2>
        <p class="lead wide">This is a concept, and no support agent has used it. The guides gave me a direction, but these four questions need real people. I’d start with five.</p>
        <div class="tests">
          <section v-for="t in tests" :key="t.q"><h3>{{ t.q }}</h3><p><b>How I’d test it</b>{{ t.how }}</p><p><b>What would change my mind</b>{{ t.change }}</p></section>
        </div>
        <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
      </div>
    </section>

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="Don’t ask how clever the AI is. Ask who notices when it’s wrong, and how easy it is to fix." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">Sources: <a :href="hax" target="_blank" rel="noopener">Microsoft HAX Design Library</a>, <a href="https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/" target="_blank" rel="noopener">Guidelines for Human-AI Interaction</a> and <a href="https://pair.withgoogle.com/guidebook-v2/" target="_blank" rel="noopener">Google’s People + AI Guidebook</a>. There is no real AI on this page. The replies, the shop and the customers are made up.</p>
    </section>
  </div>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.lead { font-weight: 500; text-wrap: pretty; } .wide { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; }
.decisions { display: grid; gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.decision { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; padding: clamp(1.5rem, 4vw, 4.5rem); border-radius: calc(var(--radius) * 1.6); background: var(--shade); box-shadow: var(--edge); }
.decision:nth-child(2) { background: var(--tint); } .decision:nth-child(3) { background: var(--pop); }
.decision:nth-child(even) .why { order: 2; }
.why { display: grid; gap: 1.1rem; } .why h3 { font-size: clamp(2.6rem, 5vw, 5.25rem); margin-bottom: 0.75rem; }
.why p { font-size: clamp(1.1rem, 1.3vw, 1.3rem); max-width: 36rem; text-wrap: pretty; }
.why b { font-weight: 650; }
.links a { display: inline-block; padding-block: 0.6rem; text-decoration: underline; text-underline-offset: 0.2em; }
.show { display: grid; gap: 1.25rem; min-width: 0; }
.was { display: flex; align-items: center; gap: 0.5rem; justify-self: start; padding: 0.7rem 1.1rem; border: 1.5px dashed var(--ink); border-radius: 99px; font-weight: 600; text-decoration: line-through; }
.labels { display: grid; gap: 0.75rem; } .labels li { padding: 1.1rem 1.35rem; background: var(--d-sheet); border: 1.5px solid var(--ink); border-radius: var(--radius); font-size: 1.1rem; }
.labels b { display: flex; align-items: center; gap: 0.6rem; font: 800 clamp(1.6rem, 2.4vw, 2.3rem)/1.15 var(--display); font-variation-settings: 'wdth' 80; }

.states { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.states figure { display: grid; gap: 1rem; align-content: start; min-width: 0; }
.states h3 { font: 800 1.6rem/1.05 var(--display); font-variation-settings: 'wdth' 80; } .states figcaption p { margin-top: 0.4rem; font-size: 1.1rem; max-width: 34rem; text-wrap: pretty; }

.kit { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.cell { grid-column: span 3; min-height: 22rem; padding: clamp(1.5rem, 2.5vw, 2.25rem); border-radius: calc(var(--radius) * 1.4); background: var(--shade); box-shadow: var(--edge); display: flex; flex-direction: column; justify-content: space-between; gap: 2rem; }
.cell > p:last-child { max-width: 34rem; font-size: 1.1rem; text-wrap: pretty; } .cell b { display: block; font-weight: 650; }
mark { color: inherit; background: var(--d-ai); padding: 0.05em 0.2em; border-radius: 0.2em; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
:root[data-wireframe] mark { border-bottom: 2px dotted var(--ink); }
.big { font: 800 clamp(2.3rem, 5vw, 4.75rem)/1.2 var(--display); font-variation-settings: 'wdth' 78; } .big span { text-decoration: underline; text-decoration-thickness: 0.07em; text-underline-offset: 0.12em; }
.lab, .warn { grid-column: span 2; } .lab { background: var(--tint); } .warn { background: var(--d-warn); border: 2px solid var(--ink); box-shadow: none; }
.lab li, .warn li { display: flex; align-items: center; gap: 0.6rem; padding-block: 0.4rem; font: 800 clamp(1.5rem, 2.2vw, 2.1rem)/1.1 var(--display); font-variation-settings: 'wdth' 80; } .warn li { font: 650 1.2rem/1.3 var(--body); }
.rec { background: var(--pop); }
.slip { margin-block: auto; display: grid; grid-template-columns: 1.4fr 1fr; gap: 1rem; padding: 1.4rem 1.5rem; background: var(--d-sheet); border-block: 2px dashed var(--ink); font-size: clamp(1.1rem, 1.5vw, 1.4rem); line-height: 1.6; } .slip small { display: block; font-size: 0.95rem; } .slip p + p { font-weight: 600; line-height: 1.35; }

.dark { background: var(--ink); color: var(--on-ink); padding-block: clamp(4rem, 9vw, 8rem); } .dark :focus-visible { outline-color: var(--pop); }
.tests { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem clamp(2rem, 5vw, 5rem); margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.tests section { display: grid; gap: 1rem; align-content: start; border-top: 2px solid currentColor; padding-top: 1.1rem; }
.tests h3 { font: 800 clamp(1.7rem, 2.8vw, 2.75rem)/1.02 var(--display); font-variation-settings: 'wdth' 80; text-wrap: balance; } .tests p { font-size: 1.15rem; text-wrap: pretty; } .tests b { display: block; font-weight: 650; }
.todo { margin-top: 3rem; padding: 1.25rem 1.5rem; border: 2px dashed currentColor; border-radius: var(--radius); max-width: 52rem; }

.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; } .lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.credits { font-size: 0.95rem; max-width: 52rem; text-wrap: pretty; } .credits a { text-decoration: underline; text-underline-offset: 0.2em; }
@media (max-width: 900px) {
  .decision, .states, .kit, .tests { grid-template-columns: minmax(0, 1fr); }
  .decision:nth-child(even) .why { order: 0; } .cell { grid-column: auto; min-height: 0; }
}
@media (max-width: 560px) { .slip { grid-template-columns: minmax(0, 1fr); } .decision :deep(.receipt li:not(.total)) { grid-template-columns: minmax(0, 1fr); } }
</style>
