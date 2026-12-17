<script setup lang="ts">
const props = defineProps<{ limit?: number }>()
const { data: projects } = await useAsyncData('work', () =>
  queryCollection('work').order('order', 'ASC').order('year', 'DESC')
    .select('path', 'title', 'category', 'year', 'cover', 'coverAlt').all(),
)
const shown = computed(() => (projects.value ?? []).slice(0, props.limit))
</script>

<template>
  <div>
    <ul v-if="shown.length" class="grid">
      <li v-for="p in shown" :key="p.path">
        <NuxtLink :to="p.path" class="card">
          <div class="cover"><img :src="p.cover" :alt="p.coverAlt ?? ''" loading="lazy"></div>
          <div class="meta">
            <div><h3>{{ p.title }}</h3><p>{{ p.category }}, {{ p.year }}</p></div>
            <i><IconArrow /></i>
          </div>
        </NuxtLink>
      </li>
    </ul>
    <PillLink v-if="limit && (projects?.length ?? 0) > limit" to="/work" class="more">See all projects</PillLink>

    <div v-if="!shown.length" class="empty">
      <div class="ghosts" aria-hidden="true">
        <div v-for="n in 3" :key="n" class="ghost">
          <svg viewBox="0 0 100 120" preserveAspectRatio="none"><path d="M0 0 100 120M100 0 0 120" vector-effect="non-scaling-stroke" /></svg>
          <span /><span />
        </div>
      </div>
      <div class="note">
        <h3 class="display">Nothing here yet</h3>
        <p>Case studies are on their way. Until then, please enjoy this carefully considered empty state.</p>
        <PillLink :to="mailto">Ask me about my work</PillLink>
      </div>
      <StickerPill class="s1" tone="pop" :tilt="7">Any day now</StickerPill>
      <StickerPill class="s2" tone="ink" :tilt="-6">Still exporting</StickerPill>
    </div>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr)); gap: 2.5rem 1rem; }
.cover { aspect-ratio: 4 / 5; border-radius: var(--radius); overflow: hidden; background: var(--shade); box-shadow: var(--edge); }
.cover img { width: 100%; height: 100%; object-fit: cover; transition: scale 0.8s var(--ease); }
.card:hover .cover img { scale: 1.05; }
.meta { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding-top: 0.9rem; }
.meta h3 { font: 800 1.6rem/1.05 var(--display); font-variation-settings: 'wdth' 80; }
.meta i { display: grid; place-items: center; flex: none; width: 2.75rem; height: 2.75rem; border-radius: 50%; background: var(--pop); color: var(--on-pop); transition: rotate 0.4s var(--ease); }
.card:hover .meta i { rotate: 45deg; }
.more { margin: 3rem auto 0; }

.empty { position: relative; }
.ghosts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
.ghost svg { width: 100%; aspect-ratio: 4 / 5; border-radius: var(--radius); background: var(--shade); box-shadow: var(--edge); }
.ghost path { stroke: var(--ink); stroke-opacity: 0.14; stroke-width: 1.5; }
.ghost span { display: block; height: 0.9rem; width: 55%; margin-top: 0.9rem; border-radius: 99px; background: var(--shade); box-shadow: var(--edge); }
.ghost span + span { width: 32%; margin-top: 0.5rem; }
.note {
  position: absolute; inset: 0; margin: auto; width: min(88%, 37rem); height: fit-content;
  display: grid; justify-items: center; gap: 1.1rem; text-align: center;
  background: var(--tint); box-shadow: var(--edge); border-radius: calc(var(--radius) * 1.6); padding: clamp(1.75rem, 4vw, 3.25rem);
}
.note .display { font-size: clamp(2.5rem, 5.6vw, 5rem); }
.note p { max-width: 26rem; text-wrap: balance; }
.s1 { position: absolute; top: 14%; left: 22%; }
.s2 { position: absolute; bottom: 22%; right: 20%; }
@media (max-width: 800px) {
  .ghosts { grid-template-columns: 1fr 1fr; }
  .ghost:nth-child(3) { display: none; }
  .empty { padding-block: 5rem; }
  .s1 { top: 5%; left: 6%; } .s2 { bottom: 6%; right: 4%; }
}
</style>
