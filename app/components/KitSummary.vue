<script setup lang="ts">
const props = defineProps<{ delivery?: number }>()
const { brand } = useKit()
const total = computed(() => brand.value.price + (props.delivery ?? 0))
</script>

<template>
  <div class="summary">
    <svg viewBox="0 0 60 60" class="thing" aria-hidden="true">
      <template v-if="brand.id === 'books'"><path d="M13 6h34v48H13z" /><path class="a" d="M13 6h7v48h-7zM26 14h15v3H26zM26 20h10v3H26z" /></template>
      <template v-else-if="brand.id === 'shoes'"><path d="M8 8h17l5 17 20 9c5 2 6 5 6 9H8z" /><path class="b" d="M5 43h52v9H5z" /><path class="a" d="m29 22-7 4 1 3 8-4zM34 28l-6 5 2 3 8-6z" /></template>
      <template v-else><path d="M4 13h52v35H4z" /><path class="a" d="M10 24h10v8H10zM10 39h22v3H10z" /></template>
    </svg>
    <p><b>{{ brand.item }}</b><span>{{ brand.detail }}</span></p>
    <dl>
      <div><dt>Delivery</dt><dd>{{ delivery === undefined ? 'Next step' : delivery ? `€${delivery}` : 'Free' }}</dd></div>
      <div class="total"><dt>Total</dt><dd>€{{ total }}</dd></div>
    </dl>
  </div>
</template>

<style scoped>
.summary { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.9rem; padding: 0.8rem 1rem; background: var(--kt-raised); border-radius: min(var(--kt-round), 24px); transition: background 0.25s, border-radius 0.25s; }
.thing { width: 3.25rem; fill: var(--kt-brand); overflow: visible; } .a { fill: var(--kt-on-brand); } .b { fill: var(--kt-ink); }
p b, p span { display: block; line-height: 1.3; }
dl { display: grid; gap: 0.1rem; min-width: 8.5rem; } dl div { display: flex; justify-content: space-between; gap: 1rem; }
.total { font-weight: 700; }
dd { font-variant-numeric: tabular-nums; }
@media (max-width: 480px) { .summary { grid-template-columns: auto minmax(0, 1fr); } dl { grid-column: 1 / -1; } }
</style>
