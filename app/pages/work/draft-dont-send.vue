<script setup lang="ts">
const description = 'A support inbox where every AI reply starts as a draft, and nothing leaves without a person. Flip the switch to see it done badly.'
useSeoMeta({ title: 'Draft, Don’t Send', description, ogImage: '/work/draft-dont-send/cover.jpg' })
useHead({ htmlAttrs: { 'data-project': 'draft' } })

const { wireframe, setWireframe } = useLook()
const d = useDraft('careful', 'refund')
</script>

<template>
  <article class="dds">
    <header class="hero wrap">
      <div class="words">
        <h1 class="display"><span>Draft, Don’t Send:</span> the AI writes, you decide</h1>
        <p class="lead">{{ description }}</p>
        <dl>
          <div><dt>Role</dt><dd>Concept, design direction and review. Built with AI (Claude).</dd></div>
          <div><dt>Self-initiated concept</dt><dd>2026</dd></div>
        </dl>
        <button class="switch" type="button" role="switch" :aria-checked="wireframe" @click="setWireframe(!wireframe)"><i />Wireframe view</button>
      </div>
      <div class="stage">
        <DraftDesk :d="d" />
        <p class="cap"><mark>Pink</mark> means the AI wrote it. These replies are simulated.</p>
      </div>
    </header>

    <DraftSame class="part" />
    <DraftShift class="part" />
    <DraftStory />
  </article>
</template>

<style scoped>
.part { margin-top: var(--gap-section); }
.hero { background: var(--tint); min-height: 100svh; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 2rem clamp(2rem, 4vw, 4rem); align-items: start; padding-block: 6.5rem 2.5rem; }
.hero h1 { font-size: clamp(3.4rem, 6.4vw, 7.25rem); line-height: 0.88; } .hero h1 span { display: block; }
.lead { font-size: clamp(1.25rem, 1.9vw, 1.75rem); line-height: 1.3; font-weight: 500; text-wrap: pretty; margin-top: 2rem; }
dl { display: flex; flex-wrap: wrap; gap: 1.25rem 3rem; margin-top: 2rem; }
dl > div { max-width: 19rem; }
dt { font-size: 0.95rem; } dd { font-weight: 600; text-wrap: pretty; }
.switch { display: inline-flex; align-items: center; gap: 0.75rem; min-height: 2.75rem; margin-top: 1.75rem; font-weight: 550; }
.switch i { width: 3.25rem; height: 1.85rem; border-radius: 99px; background: var(--pop); position: relative; box-shadow: inset 0 0 0 1.5px var(--ink); }
.switch i::after { content: ''; position: absolute; top: 5px; left: 5px; width: calc(1.85rem - 10px); aspect-ratio: 1; border-radius: 50%; background: var(--ink); transition: translate 0.35s var(--ease); }
.switch[aria-checked='true'] i::after { translate: 1.4rem; }
.cap { margin-top: 0.9rem; font-weight: 550; } .cap mark { color: inherit; background: var(--d-ai); padding: 0.1em 0.4em; border-radius: 0.3em; box-shadow: var(--edge); }
@media (min-width: 1000px) { .words { position: sticky; top: 6.5rem; } }
@media (max-width: 1000px) { .hero { grid-template-columns: minmax(0, 1fr); } }
</style>
