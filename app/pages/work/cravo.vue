<script setup lang="ts">
import type { Seat } from '~/components/CravoTable.vue'

const description = 'A restaurant app that thanks people for showing up. Book a table on the page and see what happens on both sides.'
useSeoMeta({ title: 'Cravo', description, ogImage: '/work/cravo/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'cravo' } })

const { wireframe, setWireframe } = useLook()
// Shown on your computer only, never on the published site
const todo = import.meta.dev ? 'Only you can see this box. Run five short usability tests (book a table, cancel it, find your reward), then replace the “Not tested yet” lines with what really happened. “Four of five people found it” is enough.' : ''

// 25 tables of four. Resos counted 2.33 no-shows per 100 bookings, so two seats stay empty.
const empty = [38, 73]
const floor = Array.from({ length: 25 }, (_, n) => ({
  turn: [0, 45, 20, 70, 10][(n * 3) % 5]!,
  seats: Array.from({ length: 4 }, (_, i): Seat => (empty.includes(n * 4 + i) ? 'gone' : 'taken')),
}))

const decisions = [
  {
    title: 'Start with the place',
    learned: 'My first home screen listed dishes and never said which restaurant they came from. Odd, for an app that books restaurants.',
    designed: 'Now you see places near you, with the times still free tonight. The first tap is already a booking.',
    cost: 'If you’re craving one specific dish, you have to search for it.',
    screen: 'home', before: 'first-home', height: 874, alt: 'The first home screen: food categories and a list of burgers with prices, but no restaurant names',
  },
  {
    title: 'Say why it matters',
    learned: '48% of diners told OpenTable they’d be more likely to honour or cancel a booking if they understood what it costs the restaurant.',
    designed: 'You fill seats around a real table, and one friendly line says it’s being held for you. A small deposit is there if you want it, never required.',
    cost: 'It’s one more thing to read on a screen people want to finish quickly.',
    screen: 'book', before: 'first-book', height: 874, alt: 'The first booking screen: a row of dates, a scrolling time picker and a guest counter that starts at zero',
  },
  {
    title: 'Make “no” easy',
    learned: 'Bookings with a delivered text reminder had 16% fewer no-shows. That’s a link, not proof, but it’s a good place to start.',
    designed: 'The reminder used to be a button you had to find. Now it comes by itself, and yes and no are the same size.',
    cost: 'More people will cancel. I’d rather have that at 15:00 than an empty table at 19:30.',
    screen: 'remind', before: 'first-done', height: 874, alt: 'The first confirmation screen: Well done, a tick, and an optional Set a reminder button',
  },
  {
    title: 'Reward the visit, not the booking',
    learned: 'Free food and drinks is the loyalty perk diners want most. My first rewards screen greeted them with a giant zero.',
    designed: 'Points are gone. Every restaurant has its own table, and each visit fills a seat. When the table is full, something’s on the house.',
    cost: 'A coffee and a five-course dinner both count as one visit.',
    screen: 'rewards', before: 'first-rewards', height: 874, alt: 'The first rewards screen: a black card with a giant zero and the words Points to redeem',
  },
] as const

const colours = [
  { name: 'Apricot', hex: '#FFB889', use: 'Daytime', bg: 'var(--c-apricot)' },
  { name: 'Orange', hex: '#F47B3F', use: 'Your seat', bg: 'var(--c-orange)' },
  { name: 'Night', hex: '#1C2B1B', use: 'Text and evenings', bg: 'var(--c-night)', light: true },
  { name: 'Leaf', hex: '#C9D88F', use: 'A little freshness', bg: 'var(--c-leaf)' },
]
const states: { seat: Seat; name: string }[] = [
  { seat: 'free', name: 'Free' }, { seat: 'taken', name: 'Taken' }, { seat: 'yours', name: 'Yours' }, { seat: 'gone', name: 'Nobody came' },
]

const bill = [
  { head: 'Checked', items: [
    ['Most people show up', 'Resos, 3.77 million bookings'],
    ['Empty tables turn other guests away', 'OpenTable, 60% of operators'],
    ['Knowing the cost helps', 'OpenTable, 48% of diners'],
    ['Free food beats other perks', 'Wunderkind, about 300 US diners'],
  ] },
  { head: 'My best guess', items: [
    ['Emma, 28, and David, 37', 'Personas from desk research'],
    ['The journey from search to dessert', 'Mapped from the same research'],
    ['A seat feels better than a point', 'A hunch I like'],
  ] },
  { head: 'Not tested yet', items: [
    ['Can people book without help?', 'Five usability tests'],
    ['Does anyone choose the deposit?', 'Same five people'],
    ['Do fewer tables stay empty?', 'Needs a real restaurant'],
  ] },
]
const sources = [
  { label: 'Resos No-Show Index 2026', url: 'https://resos.com/restaurant-no-show-rate/' },
  { label: 'OpenTable Restaurant Impact Report, via Restaurant Online', url: 'https://www.restaurantonline.co.uk/Article/2026/10/06/no-show-rates-fall-year-on-year-report-finds/' },
  { label: 'Wunderkind Restaurant Consumer Insights 2025, via Adweek', url: 'https://www.adweek.com/adweek-wire/wunderkind-fragmented-diner-app-landscape-poses-challenges-opportunities-for-restaurants/' },
]

const root = ref<HTMLElement>()
let ctx: gsap.Context | undefined
onMounted(() => {
  if (reducedMotion()) return
  ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.decision').forEach((d) => {
      const st = { trigger: d, start: 'top 80%', end: 'top 15%', scrub: 0.5 }
      gsap.from(d.querySelector('.now'), { y: 120, ease: 'none', scrollTrigger: st })
      gsap.from(d.querySelector('.then'), { rotate: 0, xPercent: 35, ease: 'none', scrollTrigger: st })
    })
    gsap.from('.receipt', { clipPath: 'inset(0 0 100% 0)', ease: 'none', scrollTrigger: { trigger: '.receipt', start: 'top 80%', end: 'top 10%', scrub: 0.5 } })
  }, root.value)
})
onUnmounted(() => ctx?.revert())
</script>

<template>
  <article ref="root" class="cravo">
    <header class="hero wrap">
      <div class="words">
        <h1 class="display">Save me a seat</h1>
        <p class="lead">Cravo is a restaurant app that thanks people for showing up, instead of punishing the few who don’t.</p>
        <dl>
          <div><dt>Role</dt><dd>Research, UX, UI and brand, on my own</dd></div>
          <div><dt>Concept project</dt><dd>2026, designed and then redesigned</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <figure>
        <div class="floor" role="img" aria-label="A restaurant from above, with 25 tables and 100 chairs. Two chairs are empty.">
          <CravoTable v-for="(t, n) in floor" :key="n" :seats="t.seats" :turn="t.turn" :drop="200 + n * 45" :class="{ missed: t.seats.includes('gone') }" />
        </div>
        <figcaption>If every chair is a booking, about two in 100 stay empty.</figcaption>
      </figure>
    </header>

    <section class="wrap part ask">
      <WordFill text="Booking apps spend a lot of energy on the two who vanish. What about the ninety-eight who turn up?" />
      <div class="facts">
        <p><b>Why the two still matter</b>60% of restaurant operators say no-shows made them turn other guests away. 48% mention wasted food and stock.</p>
        <p><b>What apps do today</b>OpenTable suspends your account after four no-shows in a year. TheFork gives points for booking, but not every restaurant takes part.</p>
        <p><b>What I tried instead</b>Make it easy to say you’re not coming, and make it worth it when you do.</p>
      </div>
    </section>

    <CravoEvening class="part" />

    <section class="wrap part">
      <h2 class="display">Four changes, and what they cost</h2>
      <p class="lead wide">I designed the first version, then looked at it again and saw that my best idea wasn’t in the screens. So I redesigned them around it.</p>
      <div class="decisions">
        <section v-for="d in decisions" :key="d.title" class="decision">
          <div class="why">
            <h3 class="display">{{ d.title }}</h3>
            <p>{{ d.learned }}</p>
            <p>{{ d.designed }}</p>
            <p><b>The cost:</b> {{ d.cost }}</p>
          </div>
          <div class="pair">
            <figure class="then"><img :src="`/work/cravo/${d.before}.webp`" :alt="d.alt" width="402" :height="d.height" loading="lazy"><figcaption>First version</figcaption></figure>
            <figure class="now"><CravoScreen :name="d.screen" /><figcaption>Redesign</figcaption></figure>
          </div>
        </section>
      </div>
    </section>

    <section class="wrap part">
      <h2 class="display">Everything comes from the table</h2>
      <p class="lead wide">I built the design system for the first version too. This time one shape does most of the work: a round table, seen from above.</p>
      <div class="kit">
        <div class="cell logo">
          <img src="/work/cravo/logo.svg" alt="The Cravo logo: a serif C with two leaves and an orange dot" width="303" height="270" loading="lazy">
          <p><b>The logo</b>A C, two leaves and an orange dot.</p>
        </div>
        <div class="cell small">
          <div role="img" aria-label="The simplified symbol at three sizes"><span v-for="s in [96, 48, 24]" :key="s"><CravoSymbol :style="{ width: `${s}px` }" /></span></div>
          <p><b>The logo, when it’s tiny</b>The leaves disappear at small sizes, so they go. The C becomes the table and the dot is your seat.</p>
        </div>
        <div class="cell seats">
          <ul><li v-for="s in states" :key="s.name"><CravoTable :seats="[s.seat, s.seat, s.seat, s.seat]" :turn="45" /><span>{{ s.name }}</span></li></ul>
          <p><b>Four kinds of seat</b>A missed seat gets a dashed outline, so the bad news never depends on colour alone.</p>
        </div>
        <ul class="cell colours"><li v-for="c in colours" :key="c.name" :class="{ light: c.light }" :style="{ background: c.bg }"><b>{{ c.name }}</b><span>{{ c.use }}</span><span>{{ c.hex }}</span></li></ul>
        <div class="cell type">
          <p class="gloock">Nonna Pia, 19:30</p>
          <p><b>Two typefaces instead of three</b>Gloock speaks for the restaurants and echoes the logo. Instrument Sans does everything else.</p>
        </div>
        <div class="cell contrast">
          <div><span class="bad">Reserve now</span><span class="good">Save our seats</span></div>
          <p><b>Easier to read</b>White on my first green was 2.5 to 1. Dark green on orange is 5.5 to 1, and small text needs at least 4.5.</p>
        </div>
        <figure class="cell first"><img src="/work/cravo/first-system.webp" alt="The first design system: food category buttons, tab bars, star ratings, icons and button styles in green" width="1400" height="961" loading="lazy"><figcaption>Where it started: my first design system</figcaption></figure>
      </div>
    </section>

    <section class="part paying">
      <div class="wrap pay">
        <div>
          <h2 class="display">The bill, please</h2>
          <p class="lead">Cravo is a concept, so here’s an honest receipt of what I know, what I’m guessing and what I’d test first.</p>
          <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
        </div>
        <div class="receipt">
          <CravoSymbol class="stamp" />
          <section v-for="b in bill" :key="b.head">
            <h3>{{ b.head }}</h3>
            <ul><li v-for="i in b.items" :key="i[0]"><span>{{ i[0] }}</span><small>{{ i[1] }}</small></li></ul>
          </section>
          <p class="total"><span>Next on the bill</span><span>Five usability tests</span></p>
        </div>
      </div>
    </section>

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="Check that your best idea made it onto the screen. Mine was sitting in a research slide." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">Sources: <template v-for="(s, i) in sources" :key="s.url"><a :href="s.url" target="_blank" rel="noopener">{{ s.label }}</a>{{ i < sources.length - 1 ? ', ' : '. ' }}</template>The restaurants are made up.</p>
    </section>
  </article>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; }
.wide { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; }

.hero { min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: clamp(2rem, 4vw, 5rem); align-items: center; padding-block: 6.5rem 2.5rem; background: var(--tint); }
.hero h1 { font-size: clamp(3.8rem, 10vw, 10.5rem); line-height: 0.86; }
.hero .lead { margin-top: 2rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 3rem; margin-top: 2rem; }
dt { opacity: 0.85; font-size: 0.95rem; } dd { font-weight: 600; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.75rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--ink); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }
.hero figure { justify-self: center; width: min(100%, 76svh); }
.floor { display: grid; grid-template-columns: repeat(5, 1fr); gap: clamp(0.2rem, 0.6vw, 0.6rem); }
.missed { --c-top: var(--c-orange); }
figcaption { margin-top: 1rem; text-align: center; font-weight: 550; text-wrap: balance; }

.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(1.5rem, 4vw, 4rem); margin-top: clamp(3rem, 6vw, 5.5rem); }
.facts p { font-size: 1.15rem; text-wrap: pretty; border-top: 2px solid var(--ink); padding-top: 1rem; }
.facts b, .cell b { display: block; font-weight: 650; }

.decisions { display: grid; gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.decision { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(1.5rem, 4vw, 4rem); align-items: center; padding: clamp(1.5rem, 4vw, 4.5rem); border-radius: calc(var(--radius) * 1.6); background: var(--shade); box-shadow: var(--edge); overflow: hidden; }
.decision:nth-child(2) { background: var(--c-leaf); }
.decision:nth-child(3) { background: var(--c-orange); }
.decision:nth-child(4) { background: var(--c-apricot); }
.decision:nth-child(even) .why { order: 2; }
.why { display: grid; gap: 1.1rem; }
.why h3 { font-size: clamp(2.6rem, 5vw, 5.25rem); margin-bottom: 0.75rem; }
.why p { font-size: clamp(1.1rem, 1.3vw, 1.3rem); max-width: 34rem; text-wrap: pretty; }
.pair { display: flex; justify-content: center; align-items: center; }
.then { width: clamp(8rem, 15vw, 14rem); rotate: -5deg; margin-right: -1.5rem; flex: none; }
.then img { width: 100%; height: auto; border-radius: 12% / 5.6%; box-shadow: var(--edge); }
.now { position: relative; font-size: clamp(0.72rem, 1vw, 1rem); }
.pair figcaption { font-size: 1rem; margin-top: 0.9rem; }
:root[data-wireframe] .then img, :root[data-wireframe] .kit img { filter: grayscale(1); }

.kit { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.cell { grid-column: span 3; min-height: 22rem; padding: clamp(1.5rem, 2.5vw, 2.25rem); border-radius: calc(var(--radius) * 1.4); background: var(--shade); box-shadow: var(--edge); display: flex; flex-direction: column; justify-content: space-between; gap: 2rem; }
.cell p { max-width: 32rem; font-size: 1.1rem; text-wrap: pretty; }
.logo { grid-column: span 2; } .logo img { width: min(13rem, 70%); height: auto; margin: auto; }
.small { grid-column: span 4; background: var(--c-night); color: var(--c-cream); }
.small div { display: flex; align-items: flex-end; gap: 2.5rem; margin: auto 0; }
.seats { grid-column: span 4; background: var(--c-apricot); }
.seats ul { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(0.75rem, 2vw, 2rem); text-align: center; font-weight: 600; }
.colours { grid-column: span 2; padding: 0; gap: 0; overflow: hidden; }
.colours li { flex: 1; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 1rem; padding: 0.9rem 1.5rem; }
.colours li span:first-of-type { flex: 1; }
.light { color: var(--c-cream); }
.type .gloock { font: 400 clamp(2.4rem, 4.8vw, 4.75rem)/1 'Gloock', Georgia, serif; margin-block: auto; }
.contrast { background: #fff; }
.contrast div { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-block: auto; }
.contrast span { padding: 0.9rem 1.6rem; border-radius: 99px; font-size: clamp(1.1rem, 1.6vw, 1.5rem); font-weight: 600; }
.bad { background: #95ae45; color: #fff; } .good { background: var(--c-orange); color: var(--c-night); }
:root[data-wireframe] .bad { background: #b5b5b5; }
.first { grid-column: 1 / -1; background: #fff; } .first img { width: 100%; height: auto; max-width: 46rem; margin-inline: auto; }

.paying { background: var(--c-night); color: var(--c-cream); padding-block: clamp(4rem, 9vw, 8rem); }
.pay { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 31rem); gap: clamp(2.5rem, 6vw, 7rem); }
.pay .lead { margin-top: 1.5rem; }
.receipt { --t: 0.9rem; background: var(--c-cream); color: var(--c-night); padding: 2.5rem clamp(1.25rem, 3vw, 2.5rem) 3.25rem; display: grid; gap: 2rem;
  mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% 100% / calc(var(--t) * 2) 51% repeat-x, linear-gradient(#000 0 0) top / 100% 50% no-repeat; }
.stamp { width: 4.5rem; margin-inline: auto; }
.receipt h3 { font: 800 1.7rem/1 var(--display); font-variation-settings: 'wdth' 80; padding-bottom: 0.7rem; border-bottom: 2px dashed currentColor; }
.receipt li { display: flex; justify-content: space-between; gap: 1.5rem; padding-top: 0.7rem; line-height: 1.35; }
.receipt li span { font-weight: 600; flex: 1.2; text-wrap: pretty; } .receipt small { font-size: 0.95rem; text-align: right; flex: 1; text-wrap: pretty; }
.total { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.25rem 1.5rem; border-top: 2px solid currentColor; padding-top: 1rem; font: 800 1.5rem/1.1 var(--display); font-variation-settings: 'wdth' 80; }
.todo { margin-top: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed currentColor; border-radius: var(--radius); }

.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; }
.lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.credits { font-size: 0.95rem; max-width: 52rem; text-wrap: pretty; } .credits a { text-decoration: underline; text-underline-offset: 0.2em; }

@media (max-width: 900px) {
  .hero { grid-template-columns: minmax(0, 1fr); }
  .facts, .pay { grid-template-columns: minmax(0, 1fr); }
  .decision { grid-template-columns: minmax(0, 1fr); }
  .decision:nth-child(even) .why { order: 0; }
  .now { font-size: min(0.78rem, 2.75vw); }
  .then { width: 30vw; max-width: 11rem; }
  .then figcaption { text-align: left; font-size: 0.9rem; }
  .kit { grid-template-columns: minmax(0, 1fr); }
  .cell { grid-column: auto; min-height: 0; } .small div, .type .gloock, .contrast div { margin-block: 1rem; }
  .colours li { min-height: 4.5rem; }
}
@media (max-width: 560px) { .seats ul { grid-template-columns: 1fr 1fr; } }
</style>
