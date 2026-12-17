<script setup lang="ts">
/** A big statement that inks in word by word as you scroll. */
const props = defineProps<{ text: string }>()
const el = ref<HTMLElement>()
const words = computed(() => props.text.split(' '))
let ctx: gsap.Context | undefined

onMounted(() => {
  if (reducedMotion()) return
  ctx = gsap.context(() => {
    gsap.fromTo('.w', { opacity: 0.18 }, {
      opacity: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: el.value!, start: 'top 75%', end: 'bottom 55%', scrub: 0.4 },
    })
  }, el.value)
})
onUnmounted(() => ctx?.revert())
</script>

<template>
  <div ref="el" class="fill">
    <p class="display"><template v-for="(w, i) in words" :key="i"><span class="w">{{ w }}</span>{{ ' ' }}</template></p>
    <slot />
  </div>
</template>

<style scoped>
.fill { position: relative; max-width: 78rem; margin-inline: auto; text-align: center; }
.fill p { line-height: 1; }
</style>
