<script setup lang="ts">
/** A tilted pill that pops in on scroll and can be dragged around. */
const props = defineProps<{ tone?: 'ink' | 'pop' | 'paper'; tilt?: number; still?: boolean }>()
const el = ref<HTMLElement>()
let ctx: gsap.Context | undefined
let drag: Draggable[] = []

onMounted(() => {
  drag = Draggable.create(el.value!, { type: 'x,y', zIndexBoost: false })
  if (reducedMotion() || props.still) return
  ctx = gsap.context(() => {
    gsap.from(el.value!, {
      scale: 0, duration: 0.7, ease: 'back.out(2.2)',
      scrollTrigger: { trigger: el.value!, start: 'top 78%' },
    })
  })
})
onUnmounted(() => {
  drag.forEach((d) => d.kill())
  ctx?.revert()
})
</script>

<template>
  <span ref="el" class="sticker" :class="tone ?? 'ink'" :style="{ rotate: `${tilt ?? -4}deg` }"><slot /></span>
</template>

<style scoped>
.sticker {
  display: inline-block; padding: 0.5em 1.1em; border-radius: 99px; width: max-content;
  font: 550 clamp(0.85rem, 1.25vw, 1.15rem) / 1.2 var(--body); letter-spacing: 0;
  cursor: grab; user-select: none;
}
.sticker:active { cursor: grabbing; }
.ink { background: var(--ink); color: var(--on-ink); }
.pop { background: var(--pop); color: var(--on-pop); box-shadow: var(--edge); }
.paper { background: var(--paper); color: var(--ink); box-shadow: var(--edge); }
</style>
