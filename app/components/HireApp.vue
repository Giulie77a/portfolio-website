<script setup lang="ts">
/**
 * The working phone on the "Your turn to hire" page.
 * `screen` can be set from outside (by scrolling); `flow` fires when someone taps their way forward.
 */
export type HireScreen = 'home' | 'post' | 'matches' | 'time' | 'wait' | 'rate' | 'decide' | 'done' | 'roles' | 'people'

const screen = defineModel<HireScreen>('screen', { default: 'home' })
const emit = defineEmits<{ flow: [HireScreen] }>()

const wanted = ['Figma', 'Prototyping', 'Research', 'Design systems', 'Accessibility']
const everyone = [
  { id: 'maria', name: 'Maria R.', about: 'Product designer, 6 years', missing: ['Accessibility'] },
  { id: 'erika', name: 'Erika R.', about: 'UX designer, 4 years', missing: ['Design systems'] },
  { id: 'laura', name: 'Laura E.', about: 'UI designer, 3 years', missing: ['Research', 'Accessibility'] },
]
const days = ['Mon', 'Tue', 'Wed', 'Thu']
const longDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday']
const times = ['10:00', '11:30', '15:00', '16:30']
const busy = ['Mon 10:00', 'Mon 11:30', 'Tue 15:00', 'Wed 10:00', 'Thu 16:30']
const questions = [
  { key: 'title', ask: 'Who are you looking for?', options: ['UX writer', 'iOS developer', 'Data analyst', 'Project manager'] },
  { key: 'contract', ask: 'Which contract?', options: ['Permanent', 'Fixed term', 'Internship'] },
  { key: 'place', ask: 'Where will they work?', options: ['In the office', 'Hybrid', 'Remote'] },
]
const topics = ['Skills', 'Experience', 'Right for the role']
const stages = ['Posted', 'Meet people', 'Interview', 'Decide', 'Hired']

const picked = ref('maria')
const removed = ref<string[]>([])
const slots = ref<string[]>([])
const scores = ref<Record<string, number[]>>({})
const answers = ref<string[]>([])
const posted = ref<string[]>([])
const paused = ref(false)
const sure = ref(false)
const hired = ref(false)

const people = computed(() => everyone.filter((p) => !removed.value.includes(p.id)))
const person = computed(() => everyone.find((p) => p.id === picked.value)!)
const first = computed(() => person.value.name.split(' ')[0])
const marks = computed(() => scores.value[picked.value] ?? [0, 0, 0])
const rated = computed(() => marks.value.every(Boolean))
const average = (m: number[]) => (m.reduce((a, b) => a + b, 0) / m.length).toFixed(1)
const pool = computed(() => everyone.filter((p) => scores.value[p.id]?.every(Boolean)))
const lit = computed(() => screen.value !== 'wait')
const stage = computed(() => (hired.value ? 5 : rated.value ? 4 : slots.value.length ? 3 : 2))
const tab = computed(() => (['roles', 'people'].includes(screen.value) ? screen.value : 'home'))

const view = ref<HTMLElement>()
let tapped = false
function go(to: HireScreen, forward = true) {
  tapped = true
  sure.value = false
  screen.value = to
  if (forward) emit('flow', to)
}
// After a tap, move keyboard and screen-reader focus to the new screen's title
function settle() {
  if (tapped) view.value?.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
  tapped = false
}
watch(screen, () => { sure.value = false })

function answer(a: string) {
  answers.value.push(a)
  if (answers.value.length < questions.length) return
  posted.value.push(answers.value[0]!)
  go('home', false)
}
function startPost() { answers.value = []; go('post', false) }
function remove() {
  removed.value.push(picked.value)
  if (people.value[0]) picked.value = people.value[0].id
}
function toggleSlot(s: string) {
  if (slots.value.includes(s)) slots.value = slots.value.filter((x) => x !== s)
  else if (slots.value.length < 3) slots.value.push(s)
}
function rate(i: number, n: number) {
  const next = [...marks.value]
  next[i] = n
  scores.value = { ...scores.value, [picked.value]: next }
}
function hire() { hired.value = true; go('done') }
function restart() {
  removed.value = []; slots.value = []; scores.value = {}; posted.value = []
  picked.value = 'maria'; hired.value = false; paused.value = false
  go('home')
}
</script>

<template>
  <div class="phone" role="group" aria-label="Working prototype of the app">
    <div class="glass">
      <div class="lamp" :class="{ off: !lit }">
        <TorchMark :on="lit" />
        <span aria-live="polite">{{ hired && screen === 'done' ? 'All done' : lit ? 'Your turn' : 'Their turn' }}</span>
      </div>

      <div ref="view" class="view">
        <Transition name="swap" mode="out-in" @after-enter="settle">
          <div v-if="screen === 'home'" key="home" class="page">
            <h3 tabindex="-1">What needs you today?</h3>
            <button v-if="!hired" class="task" type="button" @click="go('matches')">
              <small>Product designer, Rome</small>
              <b>{{ people.length || 'No' }} people to meet</b>
              <span class="cta">Meet them</span>
            </button>
            <p v-else class="quiet">Nothing. You hired {{ first }}, go and enjoy it.</p>
            <h4>With the recruiters</h4>
            <ul class="rows">
              <li><b>DevOps engineer</b><small>Finding people</small></li>
              <li v-for="p in posted.slice(-1)" :key="p"><b>{{ p }}</b><small>Just posted</small></li>
            </ul>
            <button class="plain push" type="button" @click="startPost">Post a new role</button>
          </div>

          <div v-else-if="screen === 'post'" :key="`post${answers.length}`" class="page">
            <p class="count">Question {{ Math.min(answers.length + 1, 3) }} of 3</p>
            <h3 tabindex="-1">{{ questions[Math.min(answers.length, 2)]!.ask }}</h3>
            <div class="options">
              <button v-for="o in questions[Math.min(answers.length, 2)]!.options" :key="o" type="button" @click="tapped = true; answer(o)">{{ o }}</button>
            </div>
            <button class="plain push" type="button" @click="go('home', false)">Cancel</button>
          </div>

          <div v-else-if="screen === 'matches'" key="matches" class="page">
            <h3 tabindex="-1">Who would you like to meet?</h3>
            <ul v-if="people.length" class="cards">
              <li v-for="p in people" :key="p.id" :class="{ open: picked === p.id }">
                <button type="button" :aria-expanded="picked === p.id" @click="picked = p.id">
                  <span><b>{{ p.name }}</b><small>{{ p.about }}</small></span>
                  <em>{{ wanted.length - p.missing.length }} of {{ wanted.length }}<small>skills</small></em>
                </button>
                <ul v-if="picked === p.id" class="skills">
                  <li v-for="s in wanted" :key="s" :class="{ no: p.missing.includes(s) }">
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path :d="p.missing.includes(s) ? 'M3 6h6' : 'M2.5 6.5 5 9l4.5-5.5'" /></svg>
                    {{ s }}<span v-if="p.missing.includes(s)" class="sr-only"> (missing)</span>
                  </li>
                </ul>
              </li>
            </ul>
            <template v-else>
              <p class="quiet">That’s everyone for now. The recruiters will keep looking.</p>
              <button class="plain" type="button" @click="removed = []">Bring them back</button>
            </template>
            <div v-if="people.length" class="push side">
              <button class="main" type="button" @click="go('time')">Invite {{ first }}</button>
              <button class="plain" type="button" @click="remove">Not this time</button>
            </div>
          </div>

          <div v-else-if="screen === 'time'" key="time" class="page">
            <h3 tabindex="-1">When can you meet {{ first }}?</h3>
            <p class="quiet">Choose up to three times.</p>
            <div class="week">
              <div v-for="(d, i) in days" :key="d" role="group" :aria-label="longDays[i]">
                <span>{{ d }}</span>
                <button
                  v-for="t in times" :key="t" type="button" :disabled="busy.includes(`${d} ${t}`)"
                  :aria-pressed="slots.includes(`${d} ${t}`)" @click="toggleSlot(`${d} ${t}`)"
                >{{ t }}</button>
              </div>
            </div>
            <button class="main push" type="button" :disabled="!slots.length" @click="go('wait')">
              {{ slots.length ? `Offer ${slots.length} ${slots.length === 1 ? 'time' : 'times'}` : 'Pick a time first' }}
            </button>
          </div>

          <div v-else-if="screen === 'wait'" key="wait" class="page">
            <h3 tabindex="-1">Nothing for you to do</h3>
            <p class="quiet">The recruiters are checking your times with {{ first }}. The light comes back on when it’s your turn.</p>
            <button class="main push" type="button" @click="go('rate')">Skip to after the interview</button>
          </div>

          <div v-else-if="screen === 'rate'" key="rate" class="page">
            <h3 tabindex="-1">How did it go with {{ first }}?</h3>
            <fieldset v-for="(t, i) in topics" :key="t">
              <legend>{{ t }}</legend>
              <div class="scale">
                <label v-for="n in 5" :key="n" :class="{ on: marks[i]! >= n }">
                  <input type="radio" :name="`rate-${i}`" :value="n" :checked="marks[i] === n" @change="rate(i, n)">{{ n }}
                </label>
              </div>
            </fieldset>
            <p class="ends"><span>1 is poor</span><span>5 is great</span></p>
            <button class="main push" type="button" :disabled="!rated" @click="go('decide')">{{ rated ? 'Save' : 'Rate all three' }}</button>
          </div>

          <div v-else-if="screen === 'decide'" key="decide" class="page">
            <h3 tabindex="-1">Is it {{ first }}?</h3>
            <div class="score">
              <b>{{ rated ? average(marks) : 'No score' }}</b><span>{{ rated ? 'out of 5, from your interview' : 'You haven’t rated this interview yet' }}</span>
            </div>
            <div v-if="sure" class="sheet">
              <p>This closes the role and tells the recruiters to prepare the offer.</p>
              <button class="main" type="button" @click="hire">Yes, hire {{ first }}</button>
              <button class="plain" type="button" @click="sure = false">Not yet</button>
            </div>
            <div v-else class="push stack">
              <button class="main" type="button" @click="sure = true">Hire {{ first }}</button>
              <button class="plain" type="button" @click="go('matches')">Meet someone else</button>
            </div>
          </div>

          <div v-else-if="screen === 'done'" key="done" class="page done">
            <TorchMark />
            <h3 tabindex="-1">You hired {{ first }}!</h3>
            <p class="quiet">The recruiters take it from here.</p>
            <button class="plain push" type="button" @click="restart">Start again</button>
          </div>

          <div v-else-if="screen === 'roles'" key="roles" class="page">
            <h3 tabindex="-1">Your roles</h3>
            <div class="role">
              <b>Product designer</b>
              <ol>
                <li v-for="(s, i) in stages" :key="s" :class="{ past: i + 1 < stage, now: i + 1 === stage }" :aria-current="i + 1 === stage ? 'step' : undefined">{{ s }}</li>
              </ol>
              <button v-if="!hired" class="plain" type="button" @click="paused = !paused">{{ paused ? 'Restart the search' : 'Pause the search' }}</button>
              <p v-if="paused && !hired" class="quiet">Paused. Nobody new will be sent to you.</p>
            </div>
          </div>

          <div v-else key="people" class="page">
            <h3 tabindex="-1">People you’ve met</h3>
            <ul v-if="pool.length" class="rows">
              <li v-for="p in pool" :key="p.id"><b>{{ p.name }}</b><small>{{ average(scores[p.id]!) }} out of 5</small></li>
            </ul>
            <p v-else class="quiet">Nobody yet. Once you rate an interview, that person stays here for future roles.</p>
          </div>
        </Transition>
      </div>

      <nav class="tabs" aria-label="App">
        <button type="button" :aria-current="tab === 'home' ? 'page' : undefined" @click="go('home', false)">Today</button>
        <button type="button" :aria-current="tab === 'roles' ? 'page' : undefined" @click="go('roles', false)">Roles</button>
        <button type="button" :aria-current="tab === 'people' ? 'page' : undefined" @click="go('people', false)">People</button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
/* Everything is in em, so the whole phone scales with its font-size */
.phone { width: min(23em, 100%); height: 43em; padding: 0.7em; border-radius: 3.4em; background: var(--t-night); box-shadow: 0 2.5em 4em -1.5em rgb(4 24 13 / 0.45), var(--edge); color: var(--t-night); line-height: 1.3; }
.glass { height: 100%; display: flex; flex-direction: column; border-radius: 2.75em; overflow: hidden; background: var(--t-screen); }
.lamp { display: flex; align-items: center; gap: 0.6em; padding: 1.25em 1.5em 0.95em; background: var(--t-light); transition: background 0.4s, color 0.4s; font: 800 1.35em/1 var(--display); font-variation-settings: 'wdth' 84; }
.lamp .torch { height: 1.7em; --ray: currentColor; }
.lamp.off { background: var(--t-night); color: var(--t-screen); box-shadow: inset 0 -1px rgb(255 255 255 / 0.2); }
.view { flex: 1; min-height: 0; overflow: auto; display: flex; }
.page { flex: 1; min-width: 0; min-height: 100%; height: fit-content; display: flex; flex-direction: column; gap: 0.9em; padding: 1.5em 1.35em 1.25em; }
h3 { font: 800 2.15em/0.98 var(--display); font-variation-settings: 'wdth' 80; letter-spacing: -0.015em; text-wrap: balance; outline: none; }
h4 { font-size: 1em; font-weight: 650; margin-top: 0.6em; }
small { display: block; font-size: 0.92em; font-weight: 450; }
b { font-weight: 650; }
.quiet { font-size: 1.05em; text-wrap: pretty; }
.push { margin-top: auto; }
.stack { display: grid; gap: 0.5em; }
.side { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5em; }
button { min-height: 2.9em; border-radius: 1em; }
button:focus-visible { outline-color: var(--t-night); outline-offset: 2px; }

.main, .cta { background: var(--t-night); color: var(--t-screen); font-weight: 600; width: 100%; padding: 0.6em 1em; text-align: center; transition: scale 0.15s; }
.main:active, .task:active { scale: 0.98; }
.main:disabled { background: var(--t-soft); color: var(--t-night); cursor: default; }
.plain { width: 100%; font-weight: 600; box-shadow: inset 0 0 0 1.5px var(--t-night); }

.task { display: grid; gap: 0.35em; text-align: left; padding: 1.2em; background: var(--t-light); border-radius: 1.5em; box-shadow: var(--edge); transition: scale 0.15s; }
.task b { font: 800 1.7em/1 var(--display); font-variation-settings: 'wdth' 80; }
.cta { display: block; margin-top: 0.8em; border-radius: 1em; }
.rows li { display: flex; justify-content: space-between; align-items: center; gap: 1em; min-height: 3.1em; border-top: 1.5px solid var(--t-soft); }
.rows small { text-align: right; }

.count { font-size: 0.95em; }
.options { display: grid; gap: 0.5em; }
.options button { text-align: left; padding: 0 1.1em; min-height: 3.3em; background: var(--t-soft); font-weight: 600; box-shadow: var(--edge); }
.options button:hover { background: var(--t-light); }

.cards { display: grid; gap: 0.5em; }
.cards > li { border-radius: 1.25em; background: var(--t-soft); box-shadow: var(--edge); }
.cards > .open { background: var(--t-light); }
.cards button { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 0.8em; text-align: left; padding: 0.7em 1em; }
.cards em { font-style: normal; font-weight: 650; text-align: right; white-space: nowrap; }
.skills { display: flex; flex-wrap: wrap; gap: 0.35em; padding: 0.1em 1em 1em; }
.skills li { display: inline-flex; align-items: center; gap: 0.35em; padding: 0.3em 0.7em; border-radius: 99px; background: var(--t-screen); font-size: 0.92em; font-weight: 550; }
.skills .no { background: none; box-shadow: inset 0 0 0 1.5px var(--t-night); }
.skills svg { width: 0.85em; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

.week { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4em; margin-top: 0.4em; }
.week > div { display: grid; gap: 0.4em; text-align: center; font-weight: 600; }
.week button { min-height: 3.3em; background: var(--t-soft); font-size: 0.95em; font-weight: 600; border-radius: 0.9em; box-shadow: var(--edge); }
.week [aria-pressed='true'] { background: var(--t-light); box-shadow: inset 0 0 0 2.5px var(--t-night); }
.week :disabled { background: none; box-shadow: none; font-weight: 400; text-decoration: line-through; opacity: 0.7; cursor: not-allowed; }

fieldset { border: 0; padding: 0; min-width: 0; }
legend { padding: 0; font-weight: 600; margin-bottom: 0.4em; }
.scale { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.35em; }
.scale label { position: relative; display: grid; place-items: center; min-height: 2.9em; border-radius: 0.9em; background: var(--t-soft); font-weight: 600; cursor: pointer; transition: background 0.15s; box-shadow: var(--edge); }
.scale .on { background: var(--t-light); }
.scale input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
.scale label:has(:checked) { box-shadow: inset 0 0 0 2.5px var(--t-night); }
.scale label:has(:focus-visible) { outline: 3px solid var(--t-night); outline-offset: 2px; }
.ends { display: flex; justify-content: space-between; font-size: 0.92em; }

.score { display: grid; gap: 0.4em; padding: 1.4em 1.2em; border-radius: 1.5em; background: var(--t-light); box-shadow: var(--edge); }
.score b { font: 800 4em/0.85 var(--display); font-variation-settings: 'wdth' 76; }
.sheet { margin-top: auto; display: grid; gap: 0.6em; padding: 1.2em; border-radius: 1.5em; background: var(--t-soft); box-shadow: var(--edge); }
.done { background: var(--t-light); }
.done .torch { height: 12em; margin: 1em auto 1.5em; --ray: var(--t-screen); }
.done h3 { font-size: 3em; }

.role { display: grid; gap: 0.9em; padding: 1.2em; border-radius: 1.5em; background: var(--t-soft); box-shadow: var(--edge); }
.role ol { display: grid; gap: 0.3em; }
.role ol li { padding: 0.45em 0.9em; border-radius: 0.8em; }
.role .past { text-decoration: line-through; }
.role .now { background: var(--t-light); font-weight: 650; box-shadow: var(--edge); }

.tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.3em; padding: 0.6em 0.9em 0.9em; border-top: 1.5px solid var(--t-soft); }
.tabs button { font-weight: 550; border-radius: 99px; }
.tabs [aria-current] { background: var(--t-night); color: var(--t-screen); }

.swap-enter-active, .swap-leave-active { transition: opacity 0.16s, translate 0.25s var(--ease); }
.swap-enter-from { opacity: 0; translate: 1.2em 0; }
.swap-leave-to { opacity: 0; }
</style>
