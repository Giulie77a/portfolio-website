<script setup lang="ts">
const props = defineProps<{ delivery?: number }>()
const { brand } = useKit()
const total = computed(() => brand.value.price + (props.delivery ?? 0))
</script>

<template>
  <div class="summary">
    <KitThing :id="brand.id" class="thing" />
    <p><b>{{ brand.item }}</b><span>{{ brand.detail }}</span></p>
    <dl>
      <div><dt>Delivery</dt><dd>{{ delivery === undefined ? 'Next step' : delivery ? `€${delivery}` : 'Free' }}</dd></div>
      <div class="total"><dt>Total</dt><dd>€{{ total }}</dd></div>
    </dl>
  </div>
</template>

<style scoped>
.summary { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 0.9rem; padding: 0.8rem 1rem; background: var(--kt-raised); border-radius: min(var(--kt-round), 24px); transition: background 0.25s, border-radius 0.25s; }
.thing { width: 3.25rem; }
p b, p span { display: block; line-height: 1.3; }
dl { display: grid; gap: 0.1rem; min-width: 8.5rem; } dl div { display: flex; justify-content: space-between; gap: 1rem; }
.total { font-weight: 700; }
dd { font-variant-numeric: tabular-nums; }
@media (max-width: 480px) { .summary { grid-template-columns: auto minmax(0, 1fr); } dl { grid-column: 1 / -1; } }
</style>
