<script setup lang="ts">
const { flavour, wireframe, setFlavour, setWireframe } = useLook()
const presses = ref(0)
const replies = ['Press me', 'Nice click', 'Again?', 'You’re good at this', 'OK, that’s plenty']
const label = computed(() => replies[Math.min(presses.value, replies.length - 1)])
const toys = ref<HTMLElement>()

function press() {
  presses.value++
  if (reducedMotion()) return
  gsap.fromTo(
    toys.value!.querySelectorAll('.toy'),
    { y: 0 },
    { y: -46, rotate: () => gsap.utils.random(-7, 7), duration: 0.28, ease: 'power2.out', stagger: 0.04, yoyo: true, repeat: 1, overwrite: true },
  )
}
</script>

<template>
  <section class="hero wrap">
    <StretchName :text="site.firstName" />

    <div class="lower">
      <div class="intro">
        <p class="lead">{{ site.role }}. I make apps and websites that feel obvious to use.</p>
        <p class="hint">Everything on this screen works. Pull the handle under my name.</p>
      </div>

      <div ref="toys" class="toys">
        <button
          class="toy toggle" type="button" role="switch" :aria-checked="!wireframe"
          aria-label="Final design. Turn off to see the wireframe" @click="setWireframe(!wireframe)"
        >
          <span class="word">{{ wireframe ? 'Wireframe' : 'Final' }}</span>
          <span class="knob" />
        </button>

        <button class="toy press" type="button" @click="press"><span aria-live="polite">{{ label }}</span></button>

        <div class="toy swatches" role="group" aria-label="Site colour">
          <button
            v-for="f in flavours" :key="f.id" type="button" :aria-label="f.label" :title="f.label"
            :aria-pressed="flavour === f.id" :style="{ '--a': f.tint, '--b': f.pop }" @click="setFlavour(f.id)"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: var(--tint); min-height: 100svh; padding-top: 6rem; padding-bottom: clamp(2rem, 4vw, 3.5rem);
  display: flex; flex-direction: column; justify-content: space-between; gap: 4.5rem;
  padding-inline: calc(var(--gutter) + 8px) calc(var(--gutter) + 14px); transition: background 0.4s;
}
.lower { display: flex; justify-content: space-between; align-items: flex-end; gap: 3rem; }
.intro { max-width: 30rem; }
.lead { font-size: clamp(1.5rem, 2.5vw, 2.35rem); line-height: 1.15; font-weight: 550; letter-spacing: -0.02em; text-wrap: balance; }
.hint { margin-top: 1rem; max-width: 26rem; }

.toys { --h: clamp(5.25rem, 9.5vw, 9.5rem); display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.75rem; max-width: 46rem; }
.toy { height: var(--h); border-radius: 99px; box-shadow: var(--edge); }
.toggle {
  position: relative; width: calc(var(--h) * 2.5); background: var(--pop); color: var(--on-pop);
  transition: background 0.35s;
}
.knob {
  position: absolute; top: 9%; right: calc(var(--h) * 0.09); height: 82%; aspect-ratio: 1; border-radius: 50%;
  background: var(--tint); box-shadow: var(--edge); transition: right 0.55s var(--ease);
}
.word {
  position: absolute; inset: 0 var(--h) 0 0; display: grid; place-items: center;
  font-weight: 550; font-size: clamp(1.05rem, 1.8vw, 1.7rem); letter-spacing: -0.02em;
}
.toggle[aria-checked='false'] .knob { right: calc(var(--h) * 1.59); }
.toggle[aria-checked='false'] .word { inset: 0 0 0 var(--h); }
.press {
  background: var(--ink); color: var(--on-ink); padding: 0 calc(var(--h) * 0.42);
  font-family: var(--display); font-weight: 800; font-variation-settings: 'wdth' 80;
  font-size: clamp(1.4rem, 2.7vw, 2.6rem); letter-spacing: -0.01em; white-space: nowrap;
}
.press:active { scale: 0.96; }
.swatches { display: flex; align-items: center; gap: calc(var(--h) * 0.1); padding: 0 calc(var(--h) * 0.14); background: var(--paper); }
.swatches button {
  height: 70%; aspect-ratio: 1; border-radius: 50%; border: 2px solid var(--ink);
  background: linear-gradient(135deg, var(--a) 50%, var(--b) 50%); transition: border-radius 0.35s var(--ease), rotate 0.5s var(--ease);
}
.swatches button:hover { rotate: 45deg; }
.swatches button[aria-pressed='true'] { border-radius: 28%; }

@media (max-width: 900px) {
  .hero { justify-content: flex-start; gap: 4rem; }
  .lower { flex-direction: column; align-items: flex-start; flex: 1; justify-content: space-between; }
  .toys { justify-content: flex-start; gap: 0.6rem; }
}
@media (max-width: 480px) {
  .toys { --h: 4.25rem; }
}
</style>
