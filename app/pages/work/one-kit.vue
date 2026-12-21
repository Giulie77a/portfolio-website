<script setup lang="ts">
import '@fontsource/young-serif/latin.css'
import '@fontsource/dela-gothic-one/latin.css'
import '@fontsource-variable/karla/index.css'
import '@fontsource-variable/outfit/index.css'
import '@fontsource-variable/ibm-plex-sans/index.css'

const description = 'A small design system that lets a brand be itself without becoming hard to use. Restyle the checkout, and the kit tells you when something stops working.'
useSeoMeta({ title: 'One Kit, Every Brand', description, ogImage: '/work/one-kit/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'kit' } })

const { wireframe, setWireframe } = useLook()
provideKit()
</script>

<template>
  <article class="kit">
    <header class="hero wrap">
      <div class="words">
        <h1 class="display"><span>One Kit, Every Brand:</span> try to break it</h1>
        <p class="lead">{{ description }}</p>
        <dl>
          <div><dt>Role</dt><dd>Concept, design direction and review. Built with AI (Claude).</dd></div>
          <div><dt>Self-initiated concept</dt><dd>2026</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <section class="stage" aria-labelledby="kit-try">
        <h2 id="kit-try" class="sr-only">Try it: restyle a working checkout</h2>
        <KitLevel />
        <div class="bench"><KitTools /><KitCheckout measure /></div>
      </section>
    </header>
    <KitCompare class="part" />
    <KitFlow class="part" />
    <KitChart class="part" />
    <KitDraw class="part" />
    <KitStory class="part" part="decisions" />
    <KitParts class="part" />
    <KitStory class="part" part="results" />

    <section class="wrap part lesson">
      <h2>What I’d tell a friend</h2>
      <WordFill text="A rule that only says no gets ignored. Make one that hands you the fix." />
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">One Kit, Every Brand is a self-initiated concept. The shops are invented. The fonts are Young Serif, Karla, Dela Gothic One, Outfit and IBM Plex Sans, all free.</p>
    </section>
  </article>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.hero { min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.72fr); gap: 2rem clamp(1.5rem, 3vw, 3.5rem); align-items: start; padding-block: 5.25rem 2.5rem; background: var(--tint); }
.hero h1 { font-size: clamp(3.3rem, 6.1vw, 7.25rem); line-height: 0.88; } .hero h1 span { display: block; }
.words { position: sticky; top: 6.25rem; padding-top: 1rem; }
.lead { font-size: clamp(1.25rem, 1.6vw, 1.6rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; margin-top: 1.75rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 2.5rem; margin-top: 1.75rem; } dl > div { max-width: 17rem; }
dt { font-size: 0.95rem; } dd { font-weight: 600; text-wrap: pretty; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.5rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--ink); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }
.stage { min-width: 0; }
.bench { display: grid; grid-template-columns: 16rem minmax(0, 1fr); gap: 1.1rem; margin-top: 0.35rem; padding: 1.1rem; border-radius: calc(var(--radius) * 1.6); background: var(--k-bench); box-shadow: var(--edge); }
.lesson { display: grid; justify-items: center; gap: 2.5rem; text-align: center; } .lesson > h2 { font-size: 1.35rem; font-weight: 600; }
.credits { font-size: 0.95rem; max-width: 46rem; text-wrap: pretty; }
@media (max-width: 900px) {
  .hero { grid-template-columns: minmax(0, 1fr); padding-top: 5.5rem; } .words { position: static; }
  .bench { display: flex; flex-direction: column-reverse; gap: 0.6rem; padding: 0.6rem; }
}
@media (max-width: 480px) { .bench { margin-inline: -0.4rem; } }
</style>
