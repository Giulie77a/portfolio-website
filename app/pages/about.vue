<script setup lang="ts">
useSeoMeta({ title: 'About' })
// Starter copy: swap in your own story. Set `photo` to a file in /public, e.g. '/me.jpg'
const photo = ''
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
      <div class="cols">
        <div class="frame">
          <img v-if="photo" :src="photo" :alt="`Portrait of ${fullName}`">
          <svg v-else viewBox="0 0 400 480" role="img" aria-label="Placeholder portrait">
            <rect width="400" height="480" class="bg" />
            <path class="body" d="M60 480c0-96 58-150 140-150s140 54 140 150z" />
            <path class="hair" d="M96 330c-20-190 20-262 106-262s124 74 102 262z" />
            <path class="face" d="M172 282h56v58a28 28 0 0 1-56 0z" />
            <ellipse class="face" cx="200" cy="206" rx="66" ry="82" />
            <path class="hair" d="M130 190c30-6 66-30 78-64 10 34 34 54 62 62-2-60-26-92-68-92s-72 36-72 94z" />
            <path class="mark" d="M172 206v6M228 206v6M176 246c14 14 34 14 48 0" />
          </svg>
          <i /><i /><i /><i />
        </div>
        <div class="text">
          <p class="lead">I’m a {{ site.role }}. I take complicated things and make them feel simple to the people using them.</p>
          <p>I like the early part, when nobody is sure what the thing is yet, and the very last part, when we’re arguing about four pixels. I’m happy in the middle too.</p>
          <div class="actions"><PillLink :to="mailto">Say hello</PillLink><CvLink tone="paper" /></div>
        </div>
      </div>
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
.intro { background: var(--tint); padding-top: 8rem; padding-bottom: clamp(3rem, 7vw, 6rem); }
.cols { display: grid; grid-template-columns: 5fr 6fr; gap: clamp(2rem, 6vw, 6rem); margin-top: clamp(2.5rem, 5vw, 4.5rem); align-items: end; }
.frame { position: relative; border: 2px solid var(--pop-text); width: 100%; max-width: 30rem; }
.frame img, .frame > svg { width: 100%; aspect-ratio: 5 / 6; object-fit: cover; }
.frame i { position: absolute; width: 11px; height: 11px; background: var(--paper); border: 2px solid var(--pop-text); }
.frame i:nth-of-type(1) { top: -6px; left: -6px; } .frame i:nth-of-type(2) { top: -6px; right: -6px; }
.frame i:nth-of-type(3) { bottom: -6px; left: -6px; } .frame i:nth-of-type(4) { bottom: -6px; right: -6px; }
.bg { fill: var(--pop); } .body, .hair { fill: var(--ink); } .body { fill: var(--tint); } .face { fill: var(--paper); }
.mark { fill: none; stroke: var(--ink); stroke-width: 6; stroke-linecap: round; }
.text { display: grid; gap: 1.5rem; max-width: 36rem; font-size: 1.15rem; }
.lead { font-size: clamp(1.5rem, 2.6vw, 2.4rem); line-height: 1.15; font-weight: 550; letter-spacing: -0.02em; }
.actions { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.beliefs { margin-top: var(--gap-section); }
dl { margin-top: clamp(2rem, 4vw, 3.5rem); }
dl div { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 2rem; padding-block: 1.75rem; border-top: 2px solid var(--ink); }
dt { font: 800 clamp(1.6rem, 3vw, 2.75rem)/1 var(--display); font-variation-settings: 'wdth' 80; }
dd { max-width: 34rem; font-size: 1.15rem; }
@media (max-width: 760px) { .cols, dl div { grid-template-columns: 1fr; } }
</style>
