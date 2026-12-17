<script setup lang="ts">
const route = useRoute()
const path = route.path.replace(/\/$/, '')
const { data: project } = await useAsyncData(`work:${path}`, () => queryCollection('work').path(path).first())
if (!project.value) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })

useSeoMeta({
  title: project.value.title,
  description: project.value.description,
  ogImage: project.value.cover,
})
const facts = computed(() =>
  [
    ['Client', project.value?.client],
    ['Role', project.value?.role],
    ['Type', project.value?.category],
    ['Year', project.value?.year],
  ].filter(([, v]) => v),
)
</script>

<template>
  <article v-if="project">
    <header class="wrap head">
      <h1 class="display">{{ project.title }}</h1>
      <p class="lead">{{ project.description }}</p>
      <dl><div v-for="[k, v] in facts" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div></dl>
      <PillLink v-if="project.link" :to="project.link">See it live</PillLink>
    </header>
    <div class="wrap"><img class="cover" :src="project.cover" :alt="project.coverAlt ?? ''"></div>
    <div class="wrap prose"><ContentRenderer :value="project" /></div>
    <div class="wrap back"><PillLink to="/work">Back to all work</PillLink></div>
  </article>
</template>

<style scoped>
.head { background: var(--tint); padding-top: 8rem; padding-bottom: clamp(8rem, 16vw, 15rem); display: grid; gap: 1.75rem; }
.lead { font-size: clamp(1.4rem, 2.3vw, 2.1rem); line-height: 1.2; max-width: 44rem; font-weight: 500; }
dl { display: flex; flex-wrap: wrap; gap: 1rem 3rem; }
dt { opacity: 0.75; font-size: 0.95rem; } dd { font-weight: 600; }
.cover { width: 100%; border-radius: var(--radius); margin-top: clamp(-11rem, -12vw, -5rem); }
.prose { padding-top: clamp(3rem, 6vw, 5rem); font-size: 1.2rem; line-height: 1.6; }
.prose :deep(> div > *) { max-width: 44rem; margin-inline: auto; margin-bottom: 1.25em; }
.prose :deep(h2) { font: 800 clamp(2rem, 4vw, 3.4rem)/1 var(--display); font-variation-settings: 'wdth' 80; margin-top: 1.6em; }
.prose :deep(h3) { font-size: 1.45rem; margin-top: 1.6em; }
.prose :deep(h2 a), .prose :deep(h3 a) { text-decoration: none; }
.prose :deep(a) { text-decoration: underline; text-underline-offset: 0.2em; }
.prose :deep(p:has(> img)) { max-width: none; margin-block: 2.5em; }
.prose :deep(img) { width: 100%; border-radius: var(--radius); }
.prose :deep(ul) { list-style: disc; padding-left: 1.25em; }
.prose :deep(ol) { list-style: decimal; padding-left: 1.25em; }
.prose :deep(blockquote) { font-size: 1.5em; line-height: 1.3; font-weight: 550; color: var(--pop-text); }
.back { margin-top: 4rem; }
</style>
