<script setup lang="ts">
const description = 'A meeting planner for remote teams that shows people, not hours. Drag the sun and see who you’d be waking up.'
useSeoMeta({ title: 'Overlap', description, ogImage: '/work/overlap/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'overlap' } })

const { wireframe, setWireframe } = useLook()
const o = provideOverlap()
// Shown on your computer only, never on the published site
const todo = import.meta.dev ? 'Only you can see this box. This is the first version: the hero, the tool and the eight weeks. The case study, the card and the cover come after your feedback. Please confirm the Role text at the top.' : ''
</script>

<template>
  <article class="overlap">
    <header class="hero wrap" :class="{ dark: o.dark.value }" :style="{ '--sky': o.sky.value }">
      <div class="words">
        <h1 class="display"><span>Overlap:</span> who stays up?</h1>
        <p class="lead">{{ description }}</p>
        <dl>
          <div><dt>Role</dt><dd>Concept, design direction and review. Built with AI (Claude).</dd></div>
          <div><dt>Self-initiated concept</dt><dd>2026</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <div class="stage">
        <OverlapSun />
        <OverlapBuilding />
        <div class="under">
          <p>{{ o.isFair.value ? 'This is as fair as it gets.' : '' }} {{ o.verdict.value }}</p>
          <button type="button" @click="o.findFair">Find a fair time</button>
        </div>
      </div>
    </header>

    <OverlapPlanner class="part" />
    <OverlapWeeks class="part" />

    <section class="wrap part">
      <p v-if="todo" class="todo"><b>Note to self</b> {{ todo }}</p>
      <PillLink to="/work">Back to all work</PillLink>
      <p class="credits">The people here are invented.</p>
    </section>
  </article>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.hero { --fg: var(--o-ink); background: var(--sky); color: var(--fg); min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.04fr); gap: 2rem clamp(2rem, 4vw, 5rem); align-items: center; padding-block: 5rem 0; position: relative; isolation: isolate; overflow: clip; transition: background 0.35s, color 0.35s; }
.hero.dark { --fg: var(--o-cream); }
.hero.dark :focus-visible { outline-color: var(--o-sun); }
.hero h1 { font-size: clamp(3.4rem, 7vw, 7.75rem); line-height: 0.88; } .hero h1 span { display: block; }
.words { padding-bottom: 2.5rem; }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; margin-top: 2rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 3rem; margin-top: 2rem; }
dl > div { max-width: 19rem; }
dt { font-size: 0.95rem; } dd { font-weight: 600; text-wrap: pretty; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.75rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--ink); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }
.stage { align-self: end; width: 100%; max-width: 84svh; justify-self: end; }
.stage :deep(.sun-control) { --arc: clamp(5.5rem, 14svh, 8.5rem); }
.under { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.9rem 1.2rem; min-height: 4.75rem; background: var(--o-ink); color: var(--o-cream); }
.under p { font-weight: 600; text-wrap: balance; line-height: 1.3; }
.under button { flex: none; min-height: 2.75rem; padding: 0 1.25rem; border-radius: 99px; background: var(--o-sun); color: var(--o-ink); font-weight: 600; }
.under :focus-visible { outline-color: var(--o-sun); }
:root[data-wireframe] .hero { --sky: #fff !important; --fg: #1b1b1b; }
.todo { margin-bottom: 2rem; padding: 1.25rem 1.5rem; border: 2px dashed var(--ink); border-radius: var(--radius); max-width: 44rem; }
.credits { margin-top: 1.5rem; font-size: 0.95rem; }
@media (max-width: 900px) {
  .hero { grid-template-columns: minmax(0, 1fr); padding-top: 6.5rem; }
  .words { padding-bottom: 0; } .stage { max-width: 40rem; justify-self: center; }
  .stage :deep(.sun-control) { --arc: 6.5rem; }
}
@media (max-width: 520px) { .under { margin-inline: calc(var(--gutter) * -1); } }
</style>
