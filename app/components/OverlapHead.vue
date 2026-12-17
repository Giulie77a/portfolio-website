<script setup lang="ts">
/** One head, drawn around 0,0. Six looks made from the same few parts. */
withDefaults(defineProps<{ look: number; face?: 'awake' | 'asleep' | 'yawn' | 'happy' }>(), { face: 'awake' })
const looks = [
  { skin: '#e9a982', hair: '#4a2238', style: 'bun' },
  { skin: '#c98560', hair: '#231433', style: 'beard' },
  { skin: '#9a5a3e', hair: '#231433', style: 'long' },
  { skin: '#f3c4a0', hair: '#231433', style: 'bob' },
  { skin: '#6f3f33', hair: '#2a1730', style: 'curls' },
  { skin: '#f0b99a', hair: '#e9e1ea', style: 'grey' },
]
</script>

<template>
  <g :style="{ '--skin': looks[look]!.skin, '--hair': looks[look]!.hair }">
    <circle v-if="looks[look]!.style === 'bun'" class="hair" cx="2" cy="-30" r="10" />
    <path v-if="looks[look]!.style === 'long'" class="hair" d="M-27 2C-27-34 27-34 27 2V34Q14 40 0 34Q-14 40-27 34Z" />
    <path v-if="looks[look]!.style === 'bob'" class="hair" d="M-28 0C-28-36 28-36 28 0V18Q28 24 20 24H-20Q-28 24-28 18Z" />
    <g v-if="looks[look]!.style === 'curls'" class="hair"><circle v-for="[x, y, r] in [[-22, -8, 12], [-14, -24, 13], [3, -29, 13], [18, -20, 13], [24, -4, 11]]" :key="x" :cx="x" :cy="y" :r="r" /></g>
    <circle class="skin" r="23" />
    <path v-if="looks[look]!.style === 'bun'" class="hair" d="M-24-1A24 24 0 0 1 24-1Q12-5 6-15Q-6-4-24-1Z" />
    <template v-if="looks[look]!.style === 'beard'">
      <path class="hair" d="M-24-3Q-27-30 4-29Q26-30 24-3Q20-12 14-14Q-4-11-16-15Q-21-12-24-3Z" />
      <path class="hair" d="M-23 1Q-18 8-9 6Q0 2 9 6Q18 8 23 1A23 23 0 0 1-23 1Z" />
    </template>
    <path v-if="looks[look]!.style === 'long'" class="hair" d="M-24-1Q-25-25 0-24Q25-25 24-1Q10-6 0-19Q-10-6-24-1Z" />
    <path v-if="looks[look]!.style === 'bob'" class="hair" d="M-24-3A24 24 0 0 1 24-3Z" />
    <path v-if="looks[look]!.style === 'grey'" class="hair" d="M-24 2Q-28-12-17-17Q-19-4-24 2ZM24 2Q28-12 17-17Q19-4 24 2Z" />
    <g class="line">
      <path v-if="face === 'asleep'" d="M-13 2q4 4 8 0M5 2q4 4 8 0M-3 11h6" />
      <path v-else-if="face === 'yawn'" d="M-13 0q4-4 8 0M5 0q4-4 8 0" />
      <path v-else-if="face === 'happy'" d="M-13 2q4-5 8 0M5 2q4-5 8 0M-6 9q6 7 12 0" />
      <path v-else d="M-5 11q5 4 10 0" />
      <g v-if="looks[look]!.style === 'grey' && face !== 'asleep'"><circle cx="-9" cy="1" r="7.5" /><circle cx="9" cy="1" r="7.5" /></g>
    </g>
    <ellipse v-if="face === 'yawn'" class="dot yawn" cx="0" cy="11" rx="5" ry="6.5" />
    <g v-if="face === 'awake'" class="dot"><circle cx="-9" cy="1" r="2.6" /><circle cx="9" cy="1" r="2.6" /></g>
  </g>
</template>

<style scoped>
.skin { fill: var(--skin); } .hair { fill: var(--hair); }
.line { fill: none; stroke: #231433; stroke-width: 2.6; stroke-linecap: round; }
.dot { fill: #231433; }
:root[data-wireframe] .skin, :root[data-wireframe] .hair { fill: #fff; stroke: #1b1b1b; stroke-width: 2; }
:root[data-wireframe] .line { stroke: #1b1b1b; }
:root[data-wireframe] .dot { fill: #1b1b1b; }
</style>
