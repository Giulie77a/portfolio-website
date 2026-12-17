<script setup lang="ts">
useSeoMeta({ title: 'About' })
const beliefs = [
  { title: 'Clear beats clever', text: 'If a button needs explaining, I’d rather fix the button.' },
  { title: 'Details add up', text: 'Empty states, error messages, the third time you see a screen. That’s where a product earns trust.' },
  { title: 'Fun is a feature', text: 'Useful things are allowed to make you smile. This site tries to.' },
]
</script>

<template>
  <div>
    <section class="intro wrap">
      <h1 class="display">Hi, I’m {{ site.firstName }}</h1>
      <BioSlider />
      <div class="actions"><PillLink :to="mailto">Say hello</PillLink><CvLink tone="paper" /></div>
    </section>

    <section class="wrap beliefs">
      <h2 class="display">Things I stand by</h2>
      <dl>
        <div v-for="b in beliefs" :key="b.title"><dt>{{ b.title }}</dt><dd>{{ b.text }}</dd></div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.intro { background: var(--tint); padding-top: 6.5rem; padding-bottom: clamp(3rem, 7vw, 6rem); }
.intro h1 { margin-bottom: clamp(1.75rem, 3vw, 2.75rem); }
.actions { margin-top: clamp(2.5rem, 4vw, 3.5rem); display: flex; flex-wrap: wrap; gap: 0.6rem; }
.beliefs { margin-top: var(--gap-section); }
dl { margin-top: clamp(2rem, 4vw, 3.5rem); }
dl div { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 2rem; padding-block: 1.75rem; border-top: 2px solid var(--ink); }
dt { font: 800 clamp(1.6rem, 3vw, 2.75rem)/1 var(--display); font-variation-settings: 'wdth' 80; }
dd { max-width: 34rem; font-size: 1.15rem; }
@media (max-width: 760px) { dl div { grid-template-columns: 1fr; } }
</style>
