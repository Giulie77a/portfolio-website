<template>
  <header class="header">
    <NuxtLink to="/" class="mark" :aria-label="`${fullName}, home`">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5 21 12.6l-7.6 1.9L9.5 21.4z" /></svg>
      <span>{{ site.firstName }}</span>
    </NuxtLink>
    <nav aria-label="Main">
      <NuxtLink to="/work" class="link">Work</NuxtLink>
      <NuxtLink to="/about" class="link">About</NuxtLink>
      <a :href="mailto" class="link talk">Let’s talk</a>
    </nav>
  </header>
</template>

<style scoped>
.header {
  position: fixed; z-index: 50; inset: 0 0 auto; padding: 0.9rem var(--gutter);
  display: flex; justify-content: space-between; align-items: center; pointer-events: none;
}
.header a { pointer-events: auto; }
nav { display: flex; gap: 0.35rem; }
.mark, .link {
  display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 1.1rem;
  border-radius: 99px; background: var(--paper); box-shadow: inset 0 0 0 1.5px var(--ink); font-weight: 550;
  font-size: 0.975rem; transition: background 0.25s, color 0.25s;
}
.mark { gap: 0.5rem; padding-left: 0.85rem; }
.mark svg { width: 1.15rem; fill: var(--pop); stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; transition: rotate 0.5s var(--ease); }
.mark:hover svg { rotate: -30deg; }
.link:hover, .link.router-link-active { background: var(--pop); color: var(--on-pop); }
.talk { background: var(--ink); color: var(--on-ink); }
@media (max-width: 480px) {
  .mark span { display: none; }
  .mark { padding: 0 0.85rem; }
}
</style>
