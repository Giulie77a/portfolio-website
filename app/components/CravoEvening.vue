<script setup lang="ts">
import type { Seat } from '~/components/CravoTable.vue'
/** One booking seen from both sides. The visitor books, gets the reminder, and picks an ending. */
type Ending = 'come' | 'cancel' | 'vanish'
type Step = 'book' | 'remind' | Ending

const step = ref<Step>('book')
const guests = ref(2)
const time = ref('19:30')
const deposit = ref(false)
const seen = ref<Ending[]>([])
const times = ['18:30', '19:30', '20:45']
const max = 8

const endings: { id: Ending; label: string }[] = [
  { id: 'come', label: 'Show up' },
  { id: 'cancel', label: 'Cancel in time' },
  { id: 'vanish', label: 'Vanish' },
]
const ended = computed(() => endings.some((e) => e.id === step.value))
const light = computed(() => (step.value === 'book' ? 'day' : step.value === 'remind' ? 'dusk' : 'night'))
const money = computed(() => `€${guests.value * 5}`)
const people = computed(() => (guests.value === 1 ? '1 person' : `${guests.value} people`))
const clock = computed(() => ({ book: '11:20', remind: '15:00', cancel: '15:01', come: time.value, vanish: later(20) })[step.value])
function later(min: number) {
  const [h, m] = time.value.split(':').map(Number) as [number, number]
  const t = h * 60 + m + min
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

// The diner's table
const mine = computed<Seat[]>(() => Array.from({ length: max }, (_, i) => (i < guests.value ? 'yours' : 'free')))
// The restaurant's table 4: same seats, seen by the staff
const table4 = computed<Seat[]>(() => {
  const state: Seat = { book: 'free', remind: 'yours', come: 'yours', cancel: 'taken', vanish: 'gone' }[step.value] as Seat
  return Array.from({ length: max }, (_, i) => (i < guests.value ? state : 'free'))
})
const t = (total: number, taken: number): Seat[] => Array.from({ length: total }, (_, i) => (i < taken ? 'taken' : 'free'))
const room = computed(() => {
  const full = ended.value
  return [
    { n: '1', seats: t(4, full ? 4 : 0) }, { n: '2', seats: t(2, full ? 2 : 0) }, { n: '3', seats: t(6, full ? 5 : 0) },
    { n: '4', seats: table4.value, mine: true },
    { n: '5', seats: t(2, full ? 2 : 0) }, { n: '6', seats: t(4, full ? 3 : 0) },
  ]
})
const staff = computed(() => ({
  book: { head: 'Table 4 is free', text: 'Nobody has asked for it yet.' },
  remind: { head: 'Table 4 is on hold', text: `Booked for ${people.value} at ${time.value}. The kitchen would like to know if that’s still true.` },
  come: { head: 'Table 4 is full', text: 'They said they’d come, so the kitchen was ready and nobody else was turned away.' },
  cancel: { head: 'Table 4 is full anyway', text: `The cancellation came in at 15:01, so there was time to call the waiting list.` },
  vanish: { head: 'Table 4 is empty', text: `Held until ${later(20)}. The food was prepped, and other people had already been told there was no room.` },
})[step.value])

const view = ref<HTMLElement>()
async function go(to: Step) {
  step.value = to
  if (to !== 'book' && to !== 'remind' && !seen.value.includes(to)) seen.value.push(to)
  await nextTick()
  view.value?.querySelector<HTMLElement>('.cp-title')?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="evening" :class="light" aria-labelledby="evening-title">
    <div class="wrap">
      <div class="top">
        <h2 id="evening-title" class="display">One table, two sides</h2>
        <p class="lead">Book a table on the phone, then decide how it ends. The restaurant sees every choice you make.</p>
      </div>

      <div class="sides">
        <div class="side">
          <h3 class="who">You</h3>
          <CravoPhone class="device" role="group" aria-label="Working prototype of the app" :night="step === 'remind'" :time="clock">
            <div ref="view" class="cp-page">
              <template v-if="step === 'book'">
                <h4 class="cp-title" tabindex="-1">Nonna Pia</h4>
                <div class="pick">
                  <button type="button" aria-label="One person fewer" :disabled="guests === 1" @click="guests--">−</button>
                  <CravoTable :seats="mine" :label="String(guests)" />
                  <button type="button" aria-label="One person more" :disabled="guests === max" @click="guests++">+</button>
                </div>
                <p class="sr-only" aria-live="polite">Table for {{ people }}</p>
                <div class="cp-chips" role="group" aria-label="Time">
                  <button v-for="x in times" :key="x" type="button" class="cp-chip" :aria-pressed="time === x" @click="time = x">{{ x }}</button>
                </div>
                <label class="cp-note dep"><input v-model="deposit" type="checkbox"><span><b>Leave {{ money }} now, if you like</b>It comes off your bill.</span></label>
                <p class="cp-small">This table is held just for you. If plans change, tell us and someone else can enjoy it.</p>
                <button type="button" class="cp-btn hot cp-push" @click="go('remind')">{{ guests === 1 ? 'Save my seat' : 'Save our seats' }}</button>
              </template>

              <template v-else-if="step === 'remind'">
                <p class="cp-small">Same day, 15:00</p>
                <div class="cp-sheet">
                  <h4 class="cp-title" tabindex="-1">Still coming at {{ time }}?</h4>
                  <p>Table for {{ guests }} at Nonna Pia. They’re starting to prep.</p>
                  <button type="button" class="cp-btn hot" @click="go('come')">I’ll be there</button>
                  <button type="button" class="cp-btn line" @click="go('cancel')">I can’t make it</button>
                </div>
                <button type="button" class="cp-btn line" @click="go('vanish')">Ignore this message</button>
              </template>

              <template v-else-if="step === 'come'">
                <h4 class="cp-title" tabindex="-1">Good to see you!</h4>
                <div class="card"><CravoTable :seats="['yours', 'yours', 'yours', 'free', 'free']" label="3/5" /></div>
                <p>That’s your third visit. Two more and dessert is on Nonna Pia.</p>
                <p v-if="deposit" class="cp-note"><b>Your {{ money }} came off the bill</b>As promised.</p>
              </template>

              <template v-else-if="step === 'cancel'">
                <h4 class="cp-title" tabindex="-1">Thanks for telling us</h4>
                <div class="card"><CravoTable :seats="['yours', 'yours', 'free', 'free', 'free']" label="2/5" /></div>
                <p>Your table went to the next people on the list. Your two visits are safe.</p>
                <p v-if="deposit" class="cp-note"><b>Your {{ money }} is on its way back</b>Nothing to fill in.</p>
              </template>

              <template v-else>
                <h4 class="cp-title" tabindex="-1">We missed you</h4>
                <div class="card"><CravoTable :seats="['yours', 'yours', 'gone', 'free', 'free']" label="2/5" /></div>
                <p>Your table waited until {{ later(20) }}. Next time, one tap is enough to let it go.</p>
                <p v-if="deposit" class="cp-note"><b>Your {{ money }} stays with Nonna Pia</b>It helps cover the empty table.</p>
                <p v-else class="cp-small">You’re not blocked. This visit just doesn’t count.</p>
              </template>
              <button v-if="ended" type="button" class="cp-btn line cp-push" @click="go('remind')">Try another ending</button>
            </div>
          </CravoPhone>
        </div>

        <div class="side">
          <h3 class="who">The restaurant</h3>
          <div class="floor">
            <div class="room">
              <div v-for="r in room" :key="r.n" class="spot" :class="{ mine: r.mine }"><CravoTable :seats="r.seats" :label="r.n" :turn="22" /></div>
            </div>
            <div class="status" aria-live="polite">
              <p class="head">{{ staff.head }}</p>
              <p>{{ staff.text }}</p>
            </div>
          </div>
          <div class="again">
            <template v-if="ended">
              <p>{{ seen.length === 3 ? 'You’ve seen all three endings. Only one leaves a table empty.' : 'Try another ending:' }}</p>
              <div class="pills">
                <button v-for="e in endings" :key="e.id" type="button" :aria-pressed="step === e.id" @click="go(e.id)">{{ e.label }}</button>
                <button type="button" class="reset" @click="go('book')">Start again</button>
              </div>
            </template>
            <p v-else>{{ step === 'book' ? 'Choose your seats and a time to begin.' : 'It’s 15:00 and your phone buzzes. What do you do?' }}</p>
          </div>
        </div>
        <!-- On small screens the restaurant is below the phone, so this strip keeps its side in view -->
        <div class="peek" aria-hidden="true"><CravoTable :seats="table4" :turn="22" /><span><small>The restaurant</small>{{ staff.head }}</span></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.evening { padding-block: clamp(4rem, 8vw, 7.5rem); transition: background 0.9s, color 0.9s; }
.day { background: var(--c-apricot); color: var(--c-night); }
.dusk { background: var(--c-orange); color: var(--c-night); }
.night { background: var(--c-night); color: var(--c-cream); }
.top { display: grid; gap: 1.5rem; }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; }
.sides { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: clamp(2rem, 6vw, 7rem); margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.side { display: flex; flex-direction: column; gap: 1rem; min-width: 0; }
.who { font: 800 1.5rem/1 var(--display); font-variation-settings: 'wdth' 82; }
.device { font-size: clamp(0.95rem, 1.15vw, 1.1rem); }

.pick { display: grid; grid-template-columns: 2.9em 1fr 2.9em; align-items: center; gap: 0.5em; --c-top: var(--c-apricot); }
.pick button { height: 2.9em; border-radius: 50%; background: var(--c-sand); font-size: 1.1em; font-weight: 600; box-shadow: var(--edge); }
.pick button:disabled { opacity: 0.45; cursor: not-allowed; }
.dep { display: flex; gap: 0.8em; align-items: center; cursor: pointer; }
.dep input { width: 1.5em; height: 1.5em; accent-color: var(--c-night); flex: none; }
.card { display: grid; place-items: center; padding: 1em; border-radius: 1.8em; background: var(--c-apricot); box-shadow: var(--edge); color: var(--c-night); }
.card .table { width: 12em; }

.floor { flex: 1; display: grid; grid-template-rows: 1fr auto; border-radius: calc(var(--radius) * 1.6); background: rgb(255 246 236 / 0.34); box-shadow: var(--edge); transition: background 0.9s; overflow: hidden; }
.night .floor { background: rgb(255 246 236 / 0.09); --c-taken: var(--c-apricot); --c-free: rgb(255 246 236 / 0.16); }
.room { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(0.75rem, 2vw, 2rem); padding: clamp(1rem, 3vw, 2.5rem); place-items: center; align-content: center; }
.spot { width: 100%; max-width: 11rem; }
.spot.mine { --c-top: #fff; scale: 1.1; }
.dusk .spot.mine { --c-orange: var(--c-night); }
.status { padding: 1.5rem clamp(1.25rem, 2.5vw, 2rem); background: var(--c-cream); color: var(--c-night); min-height: 9.5rem; box-shadow: var(--edge); }
.head { font: 800 clamp(1.7rem, 2.8vw, 2.7rem)/1 var(--display); font-variation-settings: 'wdth' 80; margin-bottom: 0.5rem; }
.status p:last-child { font-size: 1.1rem; text-wrap: pretty; }
.again { min-height: 6.5rem; font-weight: 550; display: grid; gap: 0.75rem; align-content: start; }
.pills { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.pills button { min-height: 2.75rem; padding: 0 1.2rem; border-radius: 99px; font-weight: 600; box-shadow: inset 0 0 0 1.5px currentColor; }
.pills [aria-pressed='true'] { background: var(--c-orange); color: var(--c-night); }
.pills .reset { box-shadow: none; text-decoration: underline; text-underline-offset: 0.25em; }
.night :focus-visible { outline-color: var(--c-apricot); }
.peek { display: none; }
@media (max-width: 900px) {
  .peek { position: sticky; bottom: 0.75rem; z-index: 5; order: 1; display: flex; align-items: center; gap: 0.9rem; padding: 0.6rem 1rem; border-radius: 1.4rem; background: #fff; color: var(--c-night); box-shadow: 0 0 0 1.5px var(--c-night); --c-top: var(--c-sand); font: 800 1.35rem/1.05 var(--display); font-variation-settings: 'wdth' 82; }
  .peek .table { width: 3.4rem; flex: none; }
  .peek small { display: block; font: 500 0.9rem/1.3 var(--body); }
  .side:nth-child(2) { order: 2; }
  .sides { grid-template-columns: minmax(0, 1fr); }
  .device { margin-inline: auto; font-size: min(1rem, calc((100vw - 2 * var(--gutter)) / 21)); }
  .room { grid-template-columns: repeat(3, 1fr); }
}
</style>
