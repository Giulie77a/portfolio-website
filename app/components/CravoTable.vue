<script setup lang="ts">
/**
 * A round table seen from above. It is the one shape the whole Cravo project is built from.
 * Each seat is 'free', 'taken', 'yours' or 'gone' (booked, but nobody came).
 */
export type Seat = 'free' | 'taken' | 'yours' | 'gone'
const props = withDefaults(defineProps<{ seats: Seat[]; label?: string; turn?: number; drop?: number }>(), { turn: 0 })
const places = computed(() => props.seats.map((state, i) => ({ state, angle: props.turn + (360 / props.seats.length) * i })))
</script>

<template>
  <svg class="table" viewBox="-50 -50 100 100" aria-hidden="true">
    <g v-for="(p, i) in places" :key="i" :transform="`rotate(${p.angle})`">
      <g class="seat" :class="[p.state, { drop: drop !== undefined }]" :style="drop !== undefined ? { animationDelay: `${drop + i * 45}ms` } : undefined">
        <rect x="-9.5" y="-46" width="19" height="17" rx="7.5" />
      </g>
    </g>
    <circle class="top" r="25" />
    <text v-if="label" y="1" text-anchor="middle" dominant-baseline="middle">{{ label }}</text>
  </svg>
</template>

<style scoped>
.table { width: 100%; overflow: visible; }
.top { fill: var(--c-top, var(--c-cream)); transition: fill 0.5s; }
.seat { transform-box: fill-box; transform-origin: center; }
.seat rect { stroke-width: 2; stroke: transparent; transition: fill 0.4s, stroke 0.4s; }
.free rect { fill: var(--c-free, rgb(28 43 27 / 0.16)); }
.taken rect { fill: var(--c-taken, var(--c-night)); }
.yours rect { fill: var(--c-orange); }
.gone rect { fill: none; stroke: currentColor; stroke-dasharray: 4 3.2; }
text { font: 800 17px var(--display); font-variation-settings: 'wdth' 85; fill: var(--c-night); }
.drop { animation: sit 0.5s var(--ease) backwards; }
@keyframes sit { from { transform: translateY(-18px) scale(0.3); opacity: 0; } }
:root[data-wireframe] .table :is(.top, .free rect) { stroke: #1b1b1b; stroke-width: 1.5; }
</style>
