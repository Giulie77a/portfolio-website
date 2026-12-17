<script setup lang="ts">
const { syncLook } = useLook()
onMounted(syncLook)

useSeoMeta({
  titleTemplate: (t) => (t ? `${t} · ${fullName}` : `${fullName} · ${site.role}`),
  description: `${fullName} is a ${site.role} making apps and websites that feel obvious to use.`,
  ogTitle: `${fullName} · ${site.role}`,
  ogDescription: 'Apps and websites that feel obvious to use.',
  ogType: 'website',
})
</script>

<template>
  <div>
    <a href="#main" class="skip">Skip to content</a>
    <SiteHeader />
    <main id="main"><NuxtPage /></main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.skip {
  position: fixed; z-index: 100; top: 0.5rem; left: 0.5rem; padding: 0.6rem 1rem;
  background: var(--ink); color: var(--on-ink); border-radius: 99px; translate: 0 -200%;
}
.skip:focus { translate: 0; }
</style>
