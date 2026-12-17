<script setup lang="ts">
const description = 'A new identity for a company that sells green coffee to roasters, from the logo to the trade-fair stand.'
useSeoMeta({ title: 'Qahwa', description, ogImage: '/work/qahwa/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'qahwa' } })

const { wireframe, setWireframe } = useLook()
const ripeness = ref(100)
const stamps = ['Inbox', 'Handshake', 'Desk']
const reached = ref(0)
const root = ref<HTMLElement>()
let ctx: gsap.Context | undefined
let seen: IntersectionObserver | undefined

onMounted(() => {
  const stops = [...root.value!.querySelectorAll<HTMLElement>('.stop')]
  seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const n = stops.indexOf(e.target as HTMLElement) + 1
      if (e.isIntersecting) reached.value = n
      else if (e.boundingClientRect.top > 0) reached.value = Math.min(reached.value, n - 1)
    }
  }, { rootMargin: '0px 0px -55% 0px' })
  stops.forEach((s) => seen!.observe(s))

  if (reducedMotion()) return
  ctx = gsap.context(() => {
    gsap.from('.sack', { y: -90, rotate: -9, duration: 1.1, ease: 'bounce.out' })
    const build = gsap.timeline({ scrollTrigger: { trigger: '.build', start: 'top 75%', end: 'center 50%', scrub: 0.5 } })
    build
      .fromTo('.build .ring', { strokeDasharray: '0 1.1' }, { strokeDasharray: '1.1 0', ease: 'none', duration: 2 })
      .from('.build .cherry', { scale: 0, transformOrigin: '50% 50%', ease: 'back.out(2)' })
      .from('.build .leaf', { scale: 0, transformOrigin: '0% 0%', ease: 'back.out(1.6)' })
    gsap.utils.toArray<HTMLElement>('.piece').forEach((p) => {
      gsap.from(p, { y: 70, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%' } })
    })
  }, root.value)
})
onUnmounted(() => {
  seen?.disconnect()
  ctx?.revert()
})
</script>

<template>
  <article ref="root" class="qahwa">
    <header class="hero wrap">
      <div class="words">
        <h1 class="display"><span class="brand">Qahwa:</span> follow the sack</h1>
        <p class="lead">{{ description }}</p>
        <dl>
          <div><dt>Role</dt><dd>UX/UI and graphic designer, at an agency</dd></div>
          <div><dt>Client work</dt><dd>January to August 2025</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <QahwaSack class="sack" />
    </header>

    <section class="wrap before">
      <div class="photo tall"><img src="/work/qahwa/green-beans.jpg" alt="A handful of raw, pale green coffee beans" width="1000" height="1778" loading="lazy"></div>
      <div>
        <h2 class="display">Before anyone drinks it</h2>
        <p class="lead">This coffee is sold before it’s roasted. The customers are businesses, so they meet the brand in an inbox, across a table at a fair or on a sheet of paper.</p>
      </div>
    </section>

    <section class="wrap block">
      <div class="pair">
        <div class="panel old">
          <img src="/work/qahwa/old-logo.svg" alt="The old Qahwa logo, capital letters with a tiny coffee branch inside the Q" width="1003" height="345" loading="lazy">
          <div><h2>The starting point</h2><p>The logo they had before I joined hid a coffee branch inside the Q. It was a good idea in a very small space.</p></div>
        </div>
        <div class="panel new">
          <div class="build"><QahwaMark light /></div>
          <div><h2>The mark</h2><p>I kept the Q and made the plant impossible to miss: a ripe cherry in the middle and a leaf for the tail.</p><p class="note">The symbol and visuals shown here were redrawn for this portfolio.</p></div>
        </div>
      </div>
      <div class="sizes" role="img" aria-label="The symbol shown at four sizes, from 128 down to 24 pixels">
        <span v-for="s in [128, 64, 32, 24]" :key="s"><QahwaMark :style="{ width: `${s}px` }" /><small>{{ s }} px</small></span>
      </div>
    </section>

    <section class="wrap block colours">
      <div class="ripen">
        <h2 class="display">The colours</h2>
        <p class="lead">Leaf green, dark green and cherry red. They all come from the plant.</p>
        <label for="ripe">Drag to ripen the cherry</label>
        <input id="ripe" v-model="ripeness" type="range" min="0" max="100" :aria-valuetext="`${ripeness}% ripe`">
      </div>
      <div class="cherry-stage" :style="{ '--ripe': `${ripeness}%` }"><QahwaMark /></div>
    </section>

    <section class="wrap block">
      <h2 class="display glance">The brand at a glance</h2>
      <QahwaBoard />
    </section>

    <section class="wrap block journey">
      <div class="stops">
        <section class="stop">
          <h2 class="display">Stop 1: the inbox</h2>
          <p class="lead">An email lands, and it looks like Qahwa before you read a word.</p>
          <div class="stage s-mail" role="img" aria-label="A phone showing a Qahwa email: the logo, a photo of coffee cherries, the line From the coffee belt to your best blend, and one button">
            <div class="phone piece">
              <div class="screen">
                <div class="mail-top"><QahwaLogo /></div>
                <div class="photo"><img src="/work/qahwa/branch.jpg" alt="" width="1400" height="934" loading="lazy"></div>
                <div class="mail-body">
                  <strong>From the coffee belt to your best blend</strong>
                  <p>Green coffee, carefully selected from producers around the world.</p>
                  <span class="cta">See the coffees</span>
                </div>
                <div class="mail-foot"><QahwaLogo light /></div>
              </div>
            </div>
          </div>
        </section>

        <section class="stop">
          <h2 class="display">Stop 2: the handshake</h2>
          <p class="lead">Business cards, a tote bag and a trade-fair stand.</p>
          <div class="two">
            <div class="stage photo shot piece"><img src="/work/qahwa/cards.jpg" alt="Two stacks of business cards: dark green with the Qahwa logo, and cream with sample contact details and a red edge" width="1500" height="1125" loading="lazy"></div>
            <div class="stage photo shot piece"><img src="/work/qahwa/tote.jpg" alt="A hanging cotton tote bag with the Qahwa symbol and the line The heart of green coffee on a green band" width="900" height="1125" loading="lazy"></div>
          </div>
          <div class="stage photo shot stand piece"><img src="/work/qahwa/stand.jpg" alt="A trade-fair stand: a dark green wall with the Qahwa logo, a large photo of coffee cherries, a counter and three jute sacks" width="2000" height="1150" loading="lazy"></div>
        </section>

        <section class="stop">
          <h2 class="display">Stop 3: the desk</h2>
          <p class="lead">Letterhead and a mousepad, for the days when nobody is looking.</p>
          <div class="stage s-desk" role="img" aria-label="A blank letterhead with the Qahwa logo, next to a mousepad with a photo of coffee cherries">
            <div class="letter piece"><QahwaLogo /><i v-for="n in 7" :key="n" /><u /></div>
            <div class="pad piece photo"><img src="/work/qahwa/cherries.jpg" alt="" width="1200" height="900" loading="lazy"><QahwaLogo light /><span class="mouse" /></div>
          </div>
        </section>
      </div>

      <div class="tagcol" aria-hidden="true">
        <div class="tag">
          <QahwaMark />
          <b>One sack</b>
          <ol><li v-for="(s, i) in stamps" :key="s" :class="{ on: reached > i }"><span>{{ s }}</span></li></ol>
        </div>
      </div>
    </section>

    <section class="wrap block lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="A logo is the easy part to fall in love with. The real test is the email someone opens in a hurry and the letter nobody frames. If the brand still works there, it works." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">Photos by Andres Hernandez, Quang Nguyen Vinh and Wisnu Dwi Wibowo on Unsplash.</p>
    </section>
  </article>
</template>

<style scoped>
.block { margin-top: var(--gap-section); }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; max-width: 36rem; text-wrap: pretty; }
.photo { overflow: hidden; background: var(--shade); }
.photo img { width: 100%; height: 100%; object-fit: cover; }

.hero {
  --deep: var(--q-dark); --on-deep: var(--q-cream);
  background: var(--deep); color: var(--on-deep); min-height: 100svh; padding-top: 7rem; padding-bottom: 3rem;
  display: grid; grid-template-columns: 1.25fr 1fr; gap: 2rem clamp(2rem, 5vw, 5rem); align-items: center;
}
.hero h1 { font-size: clamp(3.4rem, 9.4vw, 9.5rem); }
.brand { color: var(--q-leaf-light); display: block; }
.hero .lead { margin-top: 2rem; }
.hero dl { display: flex; flex-wrap: wrap; gap: 1rem 3rem; margin-top: 2rem; }
dt { opacity: 0.8; font-size: 0.95rem; } dd { font-weight: 600; }
.sack { width: 100%; max-height: 78svh; transform-origin: 50% 100%; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 2rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--q-red); position: relative; box-shadow: inset 0 0 0 1.5px var(--on-deep); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--on-deep); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }
.hero :focus-visible { outline-color: var(--on-deep); }

.before { display: grid; grid-template-columns: 1fr 1.5fr; gap: clamp(2rem, 6vw, 6rem); align-items: center; margin-top: clamp(4rem, 9vw, 8rem); }
.before .lead { margin-top: 1.75rem; }
.tall { aspect-ratio: 4 / 5; border-radius: var(--radius); }
.tall img { object-position: 50% 62%; }

.pair { display: grid; grid-template-columns: 1fr 1.45fr; gap: 1rem; }
.panel { border-radius: calc(var(--radius) * 1.4); padding: clamp(1.5rem, 3vw, 2.75rem); display: flex; flex-direction: column; justify-content: space-between; gap: 3rem; background: var(--shade); box-shadow: var(--edge); }
.panel h2 { font: 800 clamp(2rem, 3.4vw, 3.2rem)/1 var(--display); font-variation-settings: 'wdth' 80; }
.panel p { margin-top: 0.75rem; max-width: 34rem; font-size: 1.15rem; }
.panel .note { font-size: 1rem; }
.old img { width: min(100%, 22rem); height: auto; margin-block: auto; }
.new { background: var(--q-dark); color: var(--q-cream); }
.build .mark { width: min(100%, 24rem); margin-inline: auto; }
.sizes { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 1.5rem clamp(1.5rem, 5vw, 4.5rem); margin-top: 2.5rem; }
.sizes span { display: grid; gap: 0.6rem; justify-items: center; }
.sizes small { font-size: 0.9rem; }

.colours { display: grid; grid-template-columns: 1.3fr 1fr; gap: 3rem; align-items: center; }
.ripen .lead { margin-top: 1.5rem; }
.ripen label { display: block; margin-top: 2.5rem; font-weight: 600; }
.ripen input { width: min(100%, 26rem); height: 2.75rem; accent-color: var(--pop); cursor: grab; }
.cherry-stage { --q-red: color-mix(in oklab, #cc2718 var(--ripe), #7fa83c); }
:root[data-wireframe] .cherry-stage { --q-red: #c4c4c4; }
.cherry-stage .mark { width: min(100%, 22rem); margin-inline: auto; }

.glance { margin-bottom: clamp(2rem, 4vw, 3.5rem); }

.journey { display: grid; grid-template-columns: 12rem minmax(0, 1fr); gap: clamp(1.5rem, 4vw, 4rem); }
.stops { grid-column: 2; grid-row: 1; display: grid; gap: var(--gap-section); min-width: 0; }
.stop .lead { margin: 1.25rem 0 2rem; }
.tagcol { grid-column: 1; grid-row: 1; }
.tag {
  position: sticky; top: 6.5rem; background: var(--q-jute); color: var(--ink); padding: 2.6rem 1rem 1.25rem; text-align: center; rotate: -3deg;
  clip-path: polygon(22% 0, 78% 0, 100% 9%, 100% 100%, 0 100%, 0 9%);
}
.tag::before { content: ''; position: absolute; top: 0.8rem; left: 50%; width: 1rem; height: 1rem; translate: -50%; border-radius: 50%; background: var(--paper); }
.tag > .mark { width: 4rem; margin: 0 auto 0.5rem; }
.tag b { font: 800 1.5rem/1 var(--display); font-variation-settings: 'wdth' 80; }
.tag ol { display: grid; gap: 0.5rem; justify-items: center; margin-top: 1rem; }
.tag li { width: 5.6rem; height: 5.6rem; border-radius: 50%; border: 2px dashed color-mix(in srgb, var(--ink) 45%, transparent); display: grid; place-items: center; }
.tag li span { width: 100%; height: 100%; display: grid; place-items: center; border-radius: 50%; background: var(--q-red); color: var(--q-cream); font-weight: 650; font-size: 0.9rem; scale: 0; rotate: 40deg; transition: scale 0.4s var(--ease), rotate 0.4s var(--ease); }
.tag li.on span { scale: 1.04; rotate: -9deg; }
:root[data-wireframe] .tag li span { color: var(--ink); }

.stage { position: relative; border-radius: calc(var(--radius) * 1.4); background: var(--tint); box-shadow: var(--edge); overflow: hidden; }
.shot img { display: block; }
.stand { aspect-ratio: 2000 / 1150; }
.two > * { height: clamp(18rem, 36vw, 34rem); }
.two { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1rem; margin-bottom: 1rem; }
.s-mail { background: var(--q-leaf); display: grid; place-items: end center; padding: clamp(2rem, 5vw, 4.5rem) 1rem 0; }
.phone { width: min(100%, 21rem); background: #16190f; border-radius: 2.6rem 2.6rem 0 0; padding: 0.7rem 0.7rem 0; }
.screen { background: var(--q-cream); color: var(--ink); border-radius: 2rem 2rem 0 0; overflow: hidden; }
.mail-top { padding: 1.6rem 1.25rem 1rem; } .mail-top .logo { font-size: 2.9rem; }
.screen .photo { aspect-ratio: 4 / 3; }
.mail-body { padding: 1.5rem 1.25rem; display: grid; gap: 0.8rem; justify-items: start; }
.mail-body strong { font: 800 1.95rem/1 var(--display); font-variation-settings: 'wdth' 80; }
.cta { background: var(--pop); color: var(--on-pop); padding: 0.8rem 1.4rem; border-radius: 99px; font-weight: 600; }
.mail-foot { background: var(--q-dark); padding: 1.25rem; } .mail-foot .logo { font-size: 2.1rem; }


.s-desk { display: grid; grid-template-columns: 1fr 1.4fr; gap: clamp(1.25rem, 4vw, 3.5rem); align-items: center; padding: clamp(1.5rem, 5vw, 4rem); }
.letter { background: var(--q-cream); aspect-ratio: 0.72; padding: 11%; display: flex; flex-direction: column; box-shadow: 0 1rem 2rem rgb(43 57 34 / 0.16); rotate: -2deg; }
.letter .logo { font-size: clamp(1.15rem, 3.6vw, 3.1rem); margin-bottom: 16%; }
.letter i { height: 0.35rem; border-radius: 9px; background: var(--q-dark); opacity: 0.14; margin-bottom: 5%; }
.letter i:nth-of-type(4), .letter i:nth-of-type(7) { width: 60%; }
.letter u { margin-top: auto; height: 0.5rem; background: var(--q-red); }
.pad { position: relative; aspect-ratio: 1.3; border-radius: 1.4rem; rotate: 2deg; box-shadow: 0 0.6rem 0 var(--q-dark); }
.pad .logo { position: absolute; left: 6%; bottom: 7%; font-size: clamp(1.8rem, 4vw, 3.4rem); }
.mouse { position: absolute; right: 9%; bottom: 12%; width: 17%; aspect-ratio: 0.6; border-radius: 99px; background: linear-gradient(90deg, transparent 48%, #0002 48% 52%, transparent 52%) 0 0 / 100% 38% no-repeat, #fff; box-shadow: 0 0.7rem 1.2rem rgb(0 0 0 / 0.35); }


.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; }
.lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.lesson :deep(.display) { font-size: clamp(2.3rem, 5.2vw, 5rem); }
.credits { font-size: 0.95rem; }

:root[data-wireframe] .photo { background: linear-gradient(to top right, transparent calc(50% - 1px), #1b1b1b 50%, transparent calc(50% + 1px)), linear-gradient(to bottom right, #f3f3f3 calc(50% - 1px), #1b1b1b 50%, #f3f3f3 calc(50% + 1px)); }
:root[data-wireframe] .photo img { opacity: 0; }
:root[data-wireframe] .old img { filter: grayscale(1); }

@media (max-width: 900px) {
  .hero { grid-template-columns: 1fr; }
  .sack { max-height: 24rem; }
  .before, .pair, .colours { grid-template-columns: 1fr; }
  .tall { aspect-ratio: 5 / 4; }
  .journey { grid-template-columns: minmax(0, 1fr); }
  .stops, .tagcol { grid-column: 1; grid-row: auto; }
  .tagcol { position: sticky; bottom: 0.75rem; z-index: 5; justify-self: center; }
  .tag { position: static; rotate: none; clip-path: none; border-radius: 99px; padding: 0.4rem 0.9rem; display: flex; align-items: center; gap: 0.75rem; }
  .tag::before { display: none; }
  .tag > .mark { width: 2rem; margin: 0; } .tag b { font-size: 1.15rem; white-space: nowrap; }
  .tag ol { display: flex; margin: 0; gap: 0.35rem; } .tag li { width: 1.4rem; height: 1.4rem; } .tag li span { font-size: 0; }
}
@media (max-width: 600px) {
  .two { grid-template-columns: 1fr; }
  .two > * { height: auto; aspect-ratio: 4 / 3; }
  .two > * + * { aspect-ratio: 4 / 5; }
}
</style>
