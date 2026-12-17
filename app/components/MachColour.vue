<script setup lang="ts">
/** Test 2: pick a background and a text colour, and the contrast is worked out live. */
const backs = [
  { name: 'White', hex: '#ffffff' }, { name: 'Mint', hex: '#c9f2dc' },
  { name: 'Green', hex: '#00bf63' }, { name: 'Black', hex: '#101413' },
]
const inks = [
  { name: 'Green', hex: '#00bf63' }, { name: 'Dark green', hex: '#00703a' },
  { name: 'Black', hex: '#101413' }, { name: 'White', hex: '#ffffff' },
]
const back = ref('#ffffff')
const ink = ref('#00bf63')

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = computed(() => {
  const [a, b] = [light(back.value), light(ink.value)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
})
// Rounded down, so 4.49 never shows as a pass
const shown = computed(() => (Math.floor(ratio.value * 10) / 10).toFixed(1))
</script>

<template>
  <div class="bench">
    <div class="sheet" :style="{ background: back, color: ink }">
      <p class="big">Ideas that connect, solutions that last</p>
      <p>Small text is where a brand colour gets into trouble.</p>
    </div>
    <div class="control">
      <fieldset>
        <legend>Background</legend>
        <label v-for="c in backs" :key="c.hex"><input v-model="back" type="radio" name="mach-back" :value="c.hex"><i :style="{ background: c.hex }" />{{ c.name }}</label>
      </fieldset>
      <fieldset>
        <legend>Text</legend>
        <label v-for="c in inks" :key="c.hex"><input v-model="ink" type="radio" name="mach-ink" :value="c.hex"><i :style="{ background: c.hex }" />{{ c.name }}</label>
      </fieldset>
      <div class="verdict" aria-live="polite"><MachStamp :pass="ratio >= 4.5" /> <span><b>{{ shown }} to 1.</b> Small text needs 4.5.</span></div>
    </div>
  </div>
</template>

<style scoped>
.sheet { font-family: 'Montserrat Variable', sans-serif; min-height: 19rem; border-radius: var(--radius); box-shadow: var(--edge); padding: clamp(1.5rem, 4vw, 3rem); display: flex; flex-direction: column; justify-content: space-between; gap: 2rem; transition: background 0.25s, color 0.25s; }
.big { font-size: clamp(2rem, 4.4vw, 4rem); line-height: 1.05; font-weight: 700; letter-spacing: -0.02em; max-width: 14ch; }
.sheet p + p { font-weight: 500; }
</style>
