<script setup lang="ts">
/** A bio as long as the visitor wants. Each stop adds the next paragraph. */
const stops = ['One line', 'Quick hello', 'Coffee', 'Long dinner']
const story = [
  'I make confusing things clear.',
  `I’m a ${site.role}. I work on apps and websites, from the first rough sketch to the last button state.`,
  'I like the early part, when nobody is sure what the thing is yet, and the very last part, when we’re arguing about four pixels. I’m happy in the middle too.',
  'Most of the job is asking questions. The ones that sound too obvious to ask are usually the useful ones. Then I draw, watch where people hesitate, and draw it again. I know it worked when nobody mentions the design and they just get on with what they came to do.',
]
const level = ref(1)
</script>

<template>
  <div class="bio" :style="{ '--p': level / (stops.length - 1) }">
    <div class="story" :class="`l${level}`" aria-live="polite">
      <TransitionGroup name="para">
        <p v-for="(text, i) in story.slice(0, level + 1)" :key="i">{{ text }}</p>
      </TransitionGroup>
    </div>

    <div class="control">
      <label for="bio-length">How much do you want to know?</label>
      <div class="slider">
        <span class="fill" /><i v-for="(s, i) in stops" :key="s" class="dot" :style="{ '--i': i / (stops.length - 1) }" />
        <span class="thumb" />
        <input id="bio-length" v-model.number="level" type="range" min="0" :max="stops.length - 1" step="1" :aria-valuetext="stops[level]">
      </div>
      <div class="labels" aria-hidden="true">
        <span v-for="(s, i) in stops" :key="s" :class="{ on: i === level }">{{ s }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bio { display: grid; gap: clamp(2rem, 3vw, 2.75rem); }
/* Tall enough for the longest version, so the slider never moves under the pointer */
.story { min-height: clamp(21rem, 26vw, 27rem); display: grid; align-content: start; gap: 0.8em; transition: font-size 0.45s var(--ease); }
.story p { max-width: 34em; line-height: 1.3; letter-spacing: -0.015em; font-weight: 500; text-wrap: pretty; }
.story p:first-child {
  font: 800 2.6em/0.95 var(--display); font-variation-settings: 'wdth' 78; letter-spacing: -0.02em;
  max-width: none; color: var(--pop-text); text-wrap: balance;
}
@media (max-width: 600px) { .story { min-height: 0; } .control { order: -1; } }
.l0 { font-size: clamp(1.7rem, 4.6vw, 4.6rem); }
.l1 { font-size: clamp(1.4rem, 2.9vw, 2.9rem); }
.l2 { font-size: clamp(1.2rem, 2.1vw, 2.1rem); }
.l3 { font-size: clamp(1.05rem, 1.6vw, 1.6rem); }
.para-enter-active { transition: opacity 0.4s 0.1s, translate 0.5s 0.1s var(--ease); }
.para-enter-from { opacity: 0; translate: 0 24px; }

.control { --h: clamp(3.75rem, 6.5vw, 6.25rem); }
label { display: block; font-size: 1.15rem; font-weight: 550; margin-bottom: 0.9rem; }
.slider { position: relative; height: var(--h); border-radius: 99px; background: var(--paper); box-shadow: var(--edge); }
.slider > * { position: absolute; }
.fill { inset: 0 auto 0 0; width: calc(var(--h) + (100% - var(--h)) * var(--p)); border-radius: 99px; background: var(--pop); box-shadow: var(--edge); transition: width 0.5s var(--ease); }
.dot { top: 50%; left: calc(var(--h) / 2 + (100% - var(--h)) * var(--i)); width: 10px; height: 10px; translate: -50% -50%; border-radius: 50%; background: var(--ink); }
.thumb {
  top: 8%; height: 84%; aspect-ratio: 1; left: calc(var(--h) * 0.08 + (100% - var(--h)) * var(--p));
  border-radius: 50%; background: var(--tint); box-shadow: var(--edge); transition: left 0.5s var(--ease), scale 0.3s var(--ease);
}
.slider:hover .thumb { scale: 1.06; }
.slider:has(:focus-visible) { outline: 3px solid var(--ink); outline-offset: 4px; }
input { inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: grab; touch-action: pan-y; }
input:active { cursor: grabbing; }
input::-webkit-slider-thumb { width: var(--h); height: var(--h); -webkit-appearance: none; }
input::-moz-range-thumb { width: var(--h); height: var(--h); border: 0; }
input { -webkit-appearance: none; appearance: none; }
.labels { display: flex; justify-content: space-between; margin-top: 0.7rem; }
.labels span { width: var(--h); display: flex; justify-content: center; white-space: nowrap; font-size: clamp(0.85rem, 1.2vw, 1.05rem); }
.labels .on { font-weight: 700; }
</style>
