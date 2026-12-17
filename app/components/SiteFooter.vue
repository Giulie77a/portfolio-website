<script setup lang="ts">
const links = site.socials.filter((s) => s.url)
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="top">
      <h2 class="display">Got something that needs designing?</h2>
      <div class="side">
        <p>Tell me what you’re making and where you’re stuck. Half an idea is fine.</p>
        <PillLink :to="mailto" tone="paper">{{ site.email }}</PillLink>
        <CvLink />
        <ul v-if="links.length">
          <li v-for="l in links" :key="l.label"><a :href="l.url" target="_blank" rel="noopener">{{ l.label }} <IconArrow /></a></li>
        </ul>
      </div>
    </div>
    <div class="fine"><span>© {{ year }} {{ fullName }}</span><a href="#main">Back to top</a></div>
    <svg class="name" viewBox="0 0 1000 142" aria-hidden="true">
      <text x="500" y="138" text-anchor="middle" textLength="992" lengthAdjust="spacingAndGlyphs">{{ site.lastName.toUpperCase() }}</text>
    </svg>
  </footer>
</template>

<style scoped>
.footer { background: var(--pop); color: var(--on-pop); box-shadow: var(--edge); padding: clamp(3rem, 6vw, 5.5rem) var(--gutter) var(--gutter); margin-top: var(--gap-section); transition: background 0.4s; }
.top { display: grid; grid-template-columns: 2fr 1fr; gap: 3rem; }
.top h2 { max-width: 18ch; }
.side { display: grid; gap: 1.5rem; align-content: start; justify-items: start; }
.side p { font-size: 1.2rem; max-width: 24rem; }
.side li a { display: inline-flex; gap: 0.4rem; align-items: center; min-height: 2.5rem; font-weight: 550; }
.side a:hover, .fine a:hover { text-decoration: underline; text-underline-offset: 0.25em; }
.side .pill:hover { text-decoration: none; }
.footer :focus-visible { outline-color: var(--on-pop); }
.fine { display: flex; justify-content: space-between; margin: clamp(5rem, 12vw, 11rem) 0 1.25rem; font-size: 0.95rem; }
.name { width: 100%; }
.name text { font-family: var(--display); font-weight: 900; font-variation-settings: 'wdth' 110; font-size: 190px; fill: var(--tint); }
:root[data-wireframe] .name text { stroke: var(--ink); stroke-width: 2; }
@media (max-width: 800px) { .top { grid-template-columns: 1fr; } }
</style>
