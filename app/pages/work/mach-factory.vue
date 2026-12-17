<script setup lang="ts">
import '@fontsource-variable/montserrat/index.css'

const description = 'The first identity for a design agency in Rome, put through four tests you can run yourself.'
useSeoMeta({ title: 'Mach Factory', description, ogImage: '/work/mach-factory/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'mach' } })

const { wireframe, setWireframe } = useLook()
// Shown on your computer only, never on the published site
const todo = import.meta.dev ? 'Only you can see this box. To add here if you have it: one line of feedback from the agency, or a photo of the real cards or flag in use.' : ''
const img = (n: string) => `/work/mach-factory/${n}`

const candidates = [
  'An M built from blocks', 'An M shaped like a factory hall', 'Letters cut to a roofline',
  'The same letters inside a black building', 'The building again, in green', 'A roof with a chimney',
  'A gear for the C', 'An M with a saw-tooth roof', 'A folded ribbon M',
]

const whole = ref(true)
const root = ref<HTMLElement>()
let ctx: gsap.Context | undefined
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  timer = setTimeout(() => { whole.value = false }, reducedMotion() ? 0 : 1100)
  if (reducedMotion()) return
  ctx = gsap.context(() => {
    gsap.from('.line .stamp', { scale: 2.6, opacity: 0, duration: 0.35, ease: 'power3.in', scrollTrigger: { trigger: '.line', start: 'top 45%' } })
    gsap.utils.toArray<HTMLElement>('.piece').forEach((p) => {
      gsap.from(p, { y: 60, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 92%' } })
    })
  }, root.value)
})
onUnmounted(() => {
  clearTimeout(timer)
  ctx?.revert()
})
</script>

<template>
  <article ref="root" class="mach">
    <header class="hero wrap">
      <div class="words">
        <h1 class="display"><span>Mach Factory:</span> quality control</h1>
        <p class="lead">The first identity for a design agency in Rome. Factories test what they make, so I put the brand through four tests. You can run them too.</p>
        <dl>
          <div><dt>Role</dt><dd>UX/UI and graphic designer at the agency. I designed the whole identity from zero.</dd></div>
          <div><dt>Year</dt><dd>2025</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <div class="machine" :class="{ whole }">
        <div class="gearbox">
          <MachGear tooth />
          <span class="dim across" aria-hidden="true" /><span class="dim down" aria-hidden="true" />
        </div>
        <button type="button" class="pull" :aria-pressed="!whole" @click="whole = !whole">{{ whole ? 'Take out a tooth' : 'Put the tooth back' }}</button>
      </div>
    </header>

    <section class="wrap part">
      <h2 class="display">Nine went in</h2>
      <p class="lead">The agency was starting from zero, so I tried nine directions. Eight played with the M or the factory building. The seventh turned the C into a gear, and that’s the one that became the logo.</p>
      <ol class="line">
        <li v-for="(c, i) in candidates" :key="c" :class="{ won: i === 6 }">
          <div><img :src="img(`logo-${i + 1}.png`)" :alt="`Logo idea ${i + 1}`" loading="lazy"></div>
          <p><b>{{ i + 1 }}</b> {{ c }}</p>
          <MachStamp v-if="i === 6" pass>This one</MachStamp>
        </li>
      </ol>
    </section>

    <section class="wrap part test">
      <div class="say">
        <h2 class="display">Test 1: shrink it</h2>
        <p>One version of the symbol had the full name inside the gear. Large, it looks fine. Small, the letters turn to dust.</p>
        <p><b>What I changed:</b> the letters are gone. If there’s room for the name, use the full logo. If there isn’t, the gear is enough.</p>
      </div>
      <MachShrink />
    </section>

    <section class="wrap part test">
      <div class="say">
        <h2 class="display">Test 2: read it</h2>
        <p>The bright green worked well as a shape, so I used it for headings too. On white, that fails.</p>
        <p><b>What I changed:</b> bright green is for shapes and backgrounds, with black on top. A darker green takes over for text.</p>
      </div>
      <MachColour />
    </section>

    <section class="wrap part test">
      <div class="say">
        <h2 class="display">Test 3: crop it</h2>
        <p>The first presentation opened with a photo of skyscrapers. Swap the logo and it could belong to anyone.</p>
        <figure class="old"><img :src="img('2025-slide.jpg')" alt="The first presentation cover: glass skyscrapers in a green-edged polygon, with the logo on the right" width="900" height="507" loading="lazy"><figcaption>First version</figcaption></figure>
        <p><b>What I changed:</b> the gear is the picture now. One rule keeps it recognisable: at least three teeth stay in view.</p>
      </div>
      <MachCrop />
    </section>

    <section class="wrap part">
      <h2 class="display">Test 4: use it</h2>
      <p class="lead">One gear, two greens and one typeface hold everything together. I ran these tests and redrew the pieces for this portfolio, and the first versions are underneath.</p>
      <MachPieces class="pieces" />
      <div class="firsts">
        <figure><img :src="img('2025-stationery.jpg')" alt="The first stationery: white cards and letterhead with a pale green gear, and the website on a phone" width="1500" height="1125" loading="lazy"><figcaption>First version, stationery and website</figcaption></figure>
        <figure><img :src="img('2025-flag.jpg')" alt="The first event flag: white on top with the logo, overlapping green gears below" width="1500" height="1125" loading="lazy"><figcaption>First version, event flag</figcaption></figure>
      </div>
      <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
    </section>

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="Be mean to your logo early. Make it tiny, put it on the wrong colour, cut it in half. Whatever survives is the brand." />
      <PillLink to="/work">Back to all work</PillLink>
    </section>
  </article>
</template>

<style scoped>
.mach { overflow-x: clip; }
.part { margin-top: var(--gap-section); }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; }
.part > .lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; }

.hero { background: var(--tint); min-height: 100svh; padding-top: 7rem; padding-bottom: 3rem; display: grid; grid-template-columns: 1.2fr 1fr; gap: 2rem clamp(2rem, 5vw, 5rem); align-items: center; overflow: clip; }
.hero h1 { font-size: clamp(3.3rem, 7.6vw, 8.5rem); } .hero h1 span { display: block; color: var(--m-deep); }
.hero .lead { margin-top: 2rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 3rem; margin-top: 2rem; }
dl > div { flex: 1 1 14rem; max-width: 21rem; }
dt { font-size: 0.95rem; } dd { font-weight: 600; text-wrap: pretty; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.75rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--ink); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }

.machine { display: grid; justify-items: center; gap: 4.5rem; }
.gearbox { position: relative; width: min(82%, 62svh); }
.gearbox .gear { width: 100%; rotate: 0deg; transition: rotate 0.9s var(--ease); }
.whole .gear { rotate: -90deg; }
.machine :deep(.tooth) { transition: transform 0.7s var(--ease) 0.25s, opacity 0.35s 0.55s; transform: translate(70px, 0); opacity: 0; }
.machine.whole :deep(.tooth) { transform: none; opacity: 1; transition-delay: 0s; }
.dim { position: absolute; background: var(--ink); }
.dim::before, .dim::after { content: ''; position: absolute; background: var(--ink); }
.across { left: 0; right: 0; bottom: -2rem; height: 1.5px; } .across::before, .across::after { width: 1.5px; height: 1rem; top: -0.5rem; } .across::after { right: 0; }
.down { top: 0; bottom: 0; left: -2rem; width: 1.5px; } .down::before, .down::after { height: 1.5px; width: 1rem; left: -0.5rem; } .down::after { bottom: 0; }
.pull { min-height: 2.75rem; padding: 0 1.4rem; border-radius: 99px; background: var(--ink); color: var(--on-ink); font-weight: 550; }

.line { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem 1rem; margin-top: clamp(2rem, 4vw, 3.5rem); }
.line li { position: relative; }
.line li > div { aspect-ratio: 16 / 9; display: grid; place-items: center; background: var(--m-white); border-radius: var(--radius); box-shadow: var(--edge); }
.line img { width: 52%; max-height: 62%; object-fit: contain; }
.line p { margin-top: 0.75rem; } .line b { font: 800 1.35rem/1 var(--display); margin-right: 0.35rem; }
.line .won > div { box-shadow: inset 0 0 0 4px var(--m-green); }
.line .won img { width: 66%; }
.line .stamp { position: absolute; top: -0.9rem; right: -0.4rem; }
:root[data-wireframe] :is(.line, .firsts, .old) img { filter: grayscale(1); }

.test { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: clamp(2rem, 5vw, 5rem); align-items: center; }
.say h2 { font-size: clamp(2.8rem, 5.6vw, 5.75rem); }
.say p { margin-top: 1.4rem; font-size: clamp(1.1rem, 1.35vw, 1.3rem); text-wrap: pretty; }
.old { width: min(100%, 17rem); margin-top: 1.5rem; } .old img { width: 100%; height: auto; border-radius: 0.5rem; }
figcaption { margin-top: 0.6rem; font-size: 0.95rem; }

.test :deep(.bench) { background: var(--tint); box-shadow: var(--edge); border-radius: calc(var(--radius) * 1.4); padding: clamp(1rem, 2.4vw, 2rem); }
.test :deep(.control) { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 2rem; margin-top: 1.5rem; }
.test :deep(.control > label) { font-weight: 600; min-width: 11.5rem; }
.test :deep(input[type='range']) { flex: 1 1 12rem; height: 2.75rem; accent-color: var(--ink); cursor: grab; }
.test :deep(output) { flex-basis: 100%; font-variant-numeric: tabular-nums; }
.test :deep(fieldset) { border: 0; padding: 0; min-width: 0; display: flex; flex-wrap: wrap; gap: 0.4rem; flex-basis: 100%; }
.test :deep(legend) { font-weight: 600; margin-bottom: 0.4rem; }
.test :deep(fieldset label) { position: relative; display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; padding: 0 1rem; border-radius: 99px; background: var(--paper); box-shadow: var(--edge); font-weight: 550; cursor: pointer; }
.test :deep(fieldset input) { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
.test :deep(fieldset label:has(:checked)) { background: var(--ink); color: var(--on-ink); }
.test :deep(fieldset label:has(:focus-visible)) { outline: 3px solid var(--pop-text); outline-offset: 3px; }
.test :deep(fieldset i) { width: 1.1rem; height: 1.1rem; border-radius: 50%; box-shadow: 0 0 0 1.5px #8a9391; }
.test :deep(.verdict) { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.1rem; min-height: 3rem; font-variant-numeric: tabular-nums; }

.pieces { margin-top: clamp(2rem, 4vw, 3.5rem); }
.firsts { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2.5rem; }
.firsts img { width: 100%; height: auto; border-radius: var(--radius); }
.todo { margin-top: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed var(--ink); border-radius: var(--radius); max-width: 44rem; }

.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; }
.lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.lesson :deep(.display) { font-size: clamp(2.3rem, 5.2vw, 5rem); }

@media (max-width: 900px) {
  .hero, .test { grid-template-columns: minmax(0, 1fr); }
  .gearbox { width: min(70%, 22rem); } .machine { margin-top: 1rem; }
  .line { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 600px) { .line { gap: 1.5rem 0.75rem; } .line .won { grid-column: 1 / -1; } .line { grid-auto-flow: dense; } .line p { font-size: 0.975rem; } }
</style>
