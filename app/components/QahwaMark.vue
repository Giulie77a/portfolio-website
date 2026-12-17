<script setup lang="ts">
/** The symbol: a cherry inside a Q, with a leaf for the tail. Gaps are cut out, so it sits on any background. */
defineProps<{ light?: boolean }>()
const id = useId()
const leaf = 'M112 106C101.7 144.1 134.8 180.5 190 186C185.9 130.7 150.4 96.7 112 106Z'
</script>

<template>
  <svg viewBox="12 10 182 180" class="mark" :class="{ light }" aria-hidden="true">
    <mask :id="`${id}-gap`" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
      <path fill="#fff" d="M0 0h200v200H0z" />
      <path :d="leaf" stroke="#000" stroke-width="16" stroke-linejoin="round" />
      <path d="M101 62C82 74 99 98 79 114" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round" />
    </mask>
    <mask :id="`${id}-vein`" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
      <path fill="#fff" d="M0 0h200v200H0z" />
      <path d="M119.8 114Q140 141.1 166.6 162" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" />
    </mask>
    <g :mask="`url(#${id}-gap)`">
      <circle class="ring" cx="90" cy="88" r="63" pathLength="1" />
      <circle class="cherry" cx="90" cy="88" r="37" />
    </g>
    <g :mask="`url(#${id}-vein)`"><path class="leaf" :d="leaf" /></g>
  </svg>
</template>

<style scoped>
.mark { overflow: visible; }
.ring { fill: none; stroke: var(--q-dark); stroke-width: 25; }
.cherry { fill: var(--q-red); }
.leaf { fill: var(--q-leaf); }
.light .ring { stroke: var(--q-cream); }
.light .cherry { fill: var(--q-red-light); }
.light .leaf { fill: var(--q-leaf-light); }
</style>
