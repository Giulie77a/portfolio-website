<script setup lang="ts">
import type { HireScreen } from '~/components/HireApp.vue'

const description = 'A recruitment app that always tells you when it’s your turn. The phone on the page works, so you can hire someone.'
useSeoMeta({ title: 'Your turn to hire', description, ogImage: '/work/hire/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'hire' } })

const { wireframe, setWireframe } = useLook()
// Shown on your computer only, never on the published site
const todo = import.meta.dev ? 'Only you can see this box. To add here if you can find out: did the app launch, how many people use it, or one sentence from the client or a developer.' : ''
const img = (n: string) => `/work/hire/${n}.webp`

const steps = [
  {
    title: 'Whose turn is it?',
    text: 'Hiring goes back and forth between a company and its recruiters. My first home screen had a search box, a role card and a calendar, and left you to work out if anyone was waiting for you. This one opens with the answer.',
    cost: 'There’s no calendar up front any more. People who plan around one will miss it.',
    before: '2025-home', alt: 'The first home screen: search, an add button, a role card with a 75% bar and a month calendar',
  },
  {
    title: 'Reasons, not percentages',
    text: '“75%” says very little about a person. Each match now shows the skills you asked for, including the ones that are missing. The five small icons beside every name became one button.',
    cost: 'Reading skills is slower than reading a number. Choosing a person should be.',
    before: '2025-matches', alt: 'The first matches screen: candidates with percentage bars, dots for scores and five small icons each',
  },
  {
    title: 'Offer a time, then relax',
    text: 'Pick a few free slots and send them. Then the light goes off, because the next move belongs to the recruiters. Try it on the phone and the page goes dark too.',
    cost: 'You see a few days at a time, not the whole month.',
    before: '2025-calendar', alt: 'The first home screen with a small interview pop-up open over the month calendar',
  },
  {
    title: 'Three answers while it’s fresh',
    text: 'One of my first versions asked for the candidate’s work history after the interview. That’s a lot of typing on a phone. Now you rate three things and you’re done.',
    cost: 'Three scores lose some nuance. A comment field is the next thing I’d test.',
    before: '2025-review', alt: 'The first review screen: a yes or no question, skill tags and a long work experience form',
  },
  {
    title: 'Big decisions look big',
    text: 'Hiring someone used to start from a small tick, the fourth icon in a row of five. Now it’s a proper button, and it tells you what will happen before you confirm.',
    cost: 'One question takes up a whole screen.',
    before: '2025-shortlist', alt: 'The first shortlist: five names, each followed by the same five small icons',
  },
]

// Left-hand blocks: 0 is the intro, 1 to 5 are the steps
const blockScreens: HireScreen[][] = [['home', 'roles', 'people', 'post'], ['home', 'roles', 'people', 'post'], ['matches'], ['time', 'wait'], ['rate'], ['decide', 'done']]
const screen = ref<HireScreen>('home')
const dark = computed(() => screen.value === 'wait')
const root = ref<HTMLElement>()
let blocks: HTMLElement[] = []
let active = 0
let heading = -1
let release: ReturnType<typeof setTimeout> | undefined
let seen: IntersectionObserver | undefined

const sideBySide = () => window.matchMedia('(min-width: 901px)').matches

/** Tapping forward in the phone brings the matching note into view. */
function follow(to: HireScreen) {
  if (!sideBySide()) return
  const i = blockScreens.findIndex((s, n) => n > 0 && s.includes(to))
  if (i < 1 || i === active) return
  heading = i
  clearTimeout(release)
  release = setTimeout(() => { heading = -1 }, 1600)
  const b = blocks[i]!.getBoundingClientRect()
  window.scrollTo({ top: window.scrollY + b.top + b.height / 2 - window.innerHeight / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

onMounted(() => {
  blocks = [...root.value!.querySelectorAll<HTMLElement>('.block')]
  seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      active = blocks.indexOf(e.target as HTMLElement)
      if (heading === active) heading = -1
      else if (heading < 0 && sideBySide() && !blockScreens[active]!.includes(screen.value)) screen.value = blockScreens[active]![0]!
    }
  }, { rootMargin: '-50% 0px -50% 0px' })
  blocks.forEach((b) => seen!.observe(b))
})
onUnmounted(() => {
  seen?.disconnect()
  clearTimeout(release)
})

const turns = [
  { who: 'you', what: 'Post the role' },
  { who: 'them', what: 'Find people and send a shortlist' },
  { who: 'you', what: 'Choose who to meet and offer times' },
  { who: 'them', what: 'Confirm the interview' },
  { who: 'you', what: 'Rate the interview and decide' },
  { who: 'them', what: 'Prepare the offer' },
]
</script>

<template>
  <article ref="root" class="hire">
    <div class="play wrap" :class="{ dark }">
      <div class="notes">
        <header class="block intro">
          <h1 class="display">Your turn to hire</h1>
          <p class="lead">A mobile app for companies with a role to fill. The phone works, so go on, hire someone.</p>
          <dl>
            <div><dt>Role</dt><dd>UX/UI designer at an agency. Every wireframe, every screen and the prototype.</dd></div>
            <div><dt>Client work</dt><dd>First version designed in 2025, then built by developers.</dd></div>
          </dl>
          <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
        </header>

        <section v-for="s in steps" :key="s.title" class="block step">
          <h2 class="display">{{ s.title }}</h2>
          <div class="pair">
            <figure>
              <img :src="img(s.before)" :alt="s.alt" width="410" height="842" loading="lazy">
              <figcaption>First version</figcaption>
            </figure>
            <div>
              <p>{{ s.text }}</p>
              <p class="cost"><b>The cost:</b> {{ s.cost }}</p>
            </div>
          </div>
        </section>
      </div>

      <div class="stage"><HireApp v-model:screen="screen" class="device" @flow="follow" /><p class="version">Latest version</p></div>
    </div>

    <section class="wrap part">
      <h2 class="display">A game for two</h2>
      <p class="lead">The client’s requirements listed seven statuses for a role. Underneath, only two things matter: is it your turn, or theirs?</p>
      <div class="lanes">
        <p class="lane-name you">You</p>
        <p class="lane-name them">Recruiters</p>
        <ol>
          <li v-for="(t, i) in turns" :key="t.what" :class="t.who" :style="{ '--n': i + 1 }">
            <TorchMark :on="t.who === 'you'" />
            <span><span class="sr-only">{{ t.who === 'you' ? 'You: ' : 'Recruiters: ' }}</span>{{ t.what }}</span>
          </li>
        </ol>
      </div>
    </section>

    <section class="part green">
      <div class="wrap">
        <h2 class="display">Green that means something</h2>
        <p class="lead">In the first version, green was for buttons, links, skills, progress, scores and the calendar. Now it marks what needs you and what you’ve chosen, and the words on it are dark enough to read.</p>
        <div class="swatches">
          <div class="old"><span class="sample">Docker, Kubernetes</span><p><b>First version</b> Green on white, about 2.8 to 1. Small text needs at least 4.5 to 1.</p></div>
          <div class="new"><span class="sample">Your turn</span><p><b>Latest version</b> Near-black on green, about 10 to 1.</p></div>
        </div>
      </div>
    </section>

    <section class="wrap part">
      <h2 class="display">Where it started</h2>
      <p class="lead">There was no mobile app, only a written document and a rough sketch from the client. I designed the wireframes, every screen and the prototype. Then the developers built it.</p>
      <ul class="shelf" tabindex="0" aria-label="Wireframes and first version screens, scrolls sideways">
        <li class="sketch"><img :src="img('wireframe-home')" alt="Hand-drawn style wireframe of the home screen" width="376" height="667" loading="lazy"><span>Wireframe, home</span></li>
        <li class="sketch"><img :src="img('wireframe-role')" alt="Hand-drawn style wireframe of a role with its matched candidates" width="373" height="694" loading="lazy"><span>Wireframe, one role</span></li>
        <li><img :src="img('2025-home')" alt="The first home screen" width="410" height="842" loading="lazy"><span>First version, home</span></li>
        <li><img :src="img('2025-form')" alt="The first form for adding a new role, one long page of fields" width="410" height="842" loading="lazy"><span>First version, new role</span></li>
        <li><img :src="img('2025-matches')" alt="The first matches screen" width="410" height="842" loading="lazy"><span>First version, matches</span></li>
      </ul>
      <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
    </section>

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="Talk to the developers on day one. What they told me early shaped the whole structure, so very little had to change at hand-off." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">Torchy, for Challenging. The people and roles shown are made up.</p>
    </section>
  </article>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; max-width: 40rem; text-wrap: pretty; }
.part > .lead, .green .lead { margin-top: 1.5rem; max-width: none; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; }

.play { --bg: var(--tint); --fg: var(--ink); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 27rem); gap: clamp(2rem, 6vw, 7rem); background: var(--bg); color: var(--fg); transition: background 0.5s, color 0.5s; }
.play.dark { --bg: var(--t-night); --fg: var(--t-screen); }
.play.dark .device { box-shadow: 0 0 0 1.5px rgb(246 252 245 / 0.45); }
.play.dark :focus-visible { outline-color: var(--t-light); }
.block { min-height: 100svh; display: flex; flex-direction: column; justify-content: center; padding-block: 6rem 3rem; }
.intro h1 { font-size: clamp(3.6rem, 10.4vw, 10.5rem); line-height: 0.86; }
.intro .lead { margin-top: 2rem; max-width: 34rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 3rem; margin-top: 2rem; }
dl > div { flex: 1 1 14rem; max-width: 22rem; }
dt { opacity: 0.85; font-size: 0.95rem; } dd { font-weight: 600; text-wrap: pretty; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.75rem; font-weight: 550; width: fit-content; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--fg); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }

.step h2 { font-size: clamp(2.8rem, 6vw, 6rem); }
.pair { display: grid; grid-template-columns: 11.5rem minmax(0, 1fr); gap: clamp(1.5rem, 3vw, 3rem); align-items: center; margin-top: 2.25rem; }
.pair p { font-size: clamp(1.1rem, 1.35vw, 1.3rem); max-width: 32rem; text-wrap: pretty; }
.pair .cost { margin-top: 1.25rem; }
figure img { width: 100%; height: auto; border-radius: 15% / 7.3%; }
figcaption { margin-top: 0.6rem; font-size: 0.95rem; text-align: center; }

.stage { position: sticky; top: 0; height: 100svh; display: grid; align-content: center; justify-items: center; gap: 0.75rem; padding-top: 4.25rem; }
.version { font-size: 0.95rem; }
.device { font-size: min(1.15rem, calc((100svh - 8rem) / 43)); }

.lanes { position: relative; margin-top: clamp(2rem, 4vw, 3.5rem); display: grid; grid-template-columns: 8rem minmax(0, 1fr); grid-template-rows: 1fr 1fr; gap: 1rem 0; }
.lanes::before, .lanes::after { content: ''; grid-column: 1 / -1; border-radius: calc(var(--radius) * 1.4); box-shadow: var(--edge); }
.lanes::before { grid-row: 1; background: var(--tint); }
.lanes::after { grid-row: 2; background: var(--ink); }
.lane-name { grid-column: 1; align-self: center; padding-left: 1.5rem; font: 800 1.5rem/1 var(--display); font-variation-settings: 'wdth' 80; z-index: 1; }
.lane-name.you { grid-row: 1; } .lane-name.them { grid-row: 2; color: var(--on-ink); }
.lanes ol { grid-column: 2; grid-row: 1 / 3; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: subgrid; z-index: 1; padding-inline: 1rem; }
.lanes li { grid-column: var(--n); grid-row: 1; padding: 1.75rem 0.75rem; display: grid; gap: 1.1rem; align-content: space-between; min-height: 14rem; font-size: 1.15rem; font-weight: 600; line-height: 1.25; }
.lanes .them:is(li) { grid-row: 2; color: var(--on-ink); }
.lanes .torch { height: 5rem; --ray: var(--t-light); }
.lanes .you .torch { --ray: var(--pop-text); }

.green { background: var(--ink); color: var(--on-ink); padding-block: clamp(4rem, 9vw, 8rem); }
.swatches { display: grid; grid-template-columns: 1fr 1.4fr; gap: 1rem; margin-top: clamp(2rem, 4vw, 3.5rem); }
.swatches > div { min-height: 20rem; border-radius: calc(var(--radius) * 1.4); padding: clamp(1.5rem, 3vw, 2.5rem); display: flex; flex-direction: column; justify-content: space-between; gap: 2rem; color: var(--ink); }
.swatches p { max-width: 24rem; } .swatches b { display: block; }
.old { background: #fff; } .old .sample { color: #00b400; font-size: clamp(1.4rem, 2.4vw, 2.2rem); font-weight: 700; }
.new { background: var(--pop); } .new .sample { font: 800 clamp(4rem, 10vw, 9rem)/0.85 var(--display); font-variation-settings: 'wdth' 76; }
:root[data-wireframe] .old .sample { color: #8d8d8d; }

.shelf { display: flex; align-items: flex-end; gap: clamp(1.25rem, 2.5vw, 2.5rem); overflow-x: auto; margin: clamp(2rem, 4vw, 3.5rem) calc(var(--gutter) * -1) 0; padding: 0.5rem var(--gutter) 1.5rem; }
.shelf li { flex: 1 0 14rem; max-width: 19rem; }
.shelf img { width: 100%; height: auto; border-radius: 15% / 7.3%; }
.shelf span { display: block; margin-top: 0.8rem; text-align: center; }
.sketch img { border-radius: 1.25rem; box-shadow: inset 0 0 0 1px var(--ink); }
:root[data-wireframe] :is(figure, .shelf) img { filter: grayscale(1); }

.todo { margin-top: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed var(--ink); border-radius: var(--radius); max-width: 44rem; }

.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; }
.lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.lesson :deep(.display) { font-size: clamp(2.3rem, 5.2vw, 5rem); }
.credits { font-size: 0.95rem; }

@media (max-width: 1100px) and (min-width: 901px) { .pair { grid-template-columns: 8.5rem minmax(0, 1fr); } }
@media (max-width: 900px) {
  /* The phone sits right after the intro, then the notes follow */
  .play { grid-template-columns: minmax(0, 1fr); gap: 0; padding-bottom: 3rem; }
  .notes { display: contents; }
  .intro { order: -2; min-height: 0; padding-block: 7rem 2.5rem; }
  .stage { order: -1; position: static; height: auto; padding-top: 0; }
  .device { font-size: min(1rem, calc((100vw - 2rem) / 23)); }
  .step { min-height: 0; padding-block: 4.5rem 0; }
  .lanes { grid-template-columns: 1fr; grid-template-rows: none; }
  .lanes::before, .lanes::after, .lane-name { display: none; }
  .lanes ol { grid-column: 1; grid-row: auto; display: grid; grid-template-columns: 1fr; grid-template-rows: none; gap: 0.6rem; padding: 0; }
  .lanes li, .lanes .them:is(li) { grid-column: 1; grid-row: auto; min-height: 0; grid-template-columns: 2.5rem 1fr; align-items: center; width: 86%; padding: 1.1rem 1.25rem; border-radius: var(--radius); background: var(--tint); box-shadow: var(--edge); }
  .lanes .them:is(li) { background: var(--ink); justify-self: end; }
  .lanes .torch { height: 3rem; }
  .lanes .sr-only { position: static; width: auto; height: auto; clip-path: none; display: block; font-size: 0.95rem; font-weight: 450; }
  .swatches { grid-template-columns: 1fr; } .swatches > div { min-height: 14rem; }
}
@media (max-width: 480px) { .pair { grid-template-columns: 7.5rem minmax(0, 1fr); align-items: start; gap: 1.1rem; } .pair p { font-size: 1.0625rem; } }
</style>
