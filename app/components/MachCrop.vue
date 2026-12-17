<script setup lang="ts">
/** Test 3: drag the gear around a frame. It passes while three teeth are still showing. */
const formats = [
  { name: 'Card', ratio: 85 / 55 }, { name: 'Slide', ratio: 16 / 9 },
  { name: 'Post', ratio: 1 }, { name: 'Banner', ratio: 0.42 },
]
const looks = [
  { back: 'var(--m-green)', gear: 'var(--m-ink)' }, { back: 'var(--m-ink)', gear: 'var(--m-green)' },
  { back: 'var(--m-white)', gear: 'var(--m-green)' }, { back: 'var(--m-mint)', gear: 'var(--m-deep)' },
]
// x and y: the gear's centre, as a share of the frame. size: share of the frame's short side.
const spots = [{ x: 0.82, y: 0.5, size: 1.25 }, { x: 0.5, y: 0.96, size: 1.3 }, { x: 0.72, y: 0.62, size: 1.2 }, { x: 0.5, y: 0.04, size: 1.3 }]
const format = ref(formats[0]!)
const turn = ref(0)
const look = computed(() => looks[turn.value % looks.length]!)
const spot = reactive({ ...spots[0]! })
const frame = ref<HTMLElement>()

const w = computed(() => Math.max(format.value.ratio, 1))
const h = computed(() => Math.max(1 / format.value.ratio, 1))
const teeth = computed(() => [45, 90, 135, 180, 225, 270, 315].filter((a) => {
  const reach = (spot.size / 2) * 0.93
  const px = spot.x * w.value + Math.cos((a * Math.PI) / 180) * reach
  const py = spot.y * h.value + Math.sin((a * Math.PI) / 180) * reach
  return px > 0 && px < w.value && py > 0 && py < h.value
}).length)

function shuffle() {
  turn.value++
  Object.assign(spot, spots[turn.value % spots.length])
}
const clamp = (n: number) => Math.min(1.3, Math.max(-0.3, n))
function move(dx: number, dy: number) {
  spot.x = clamp(spot.x + dx)
  spot.y = clamp(spot.y + dy)
}
function grab(e: PointerEvent) { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
function drag(e: PointerEvent) {
  if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return
  const r = frame.value!.getBoundingClientRect()
  move(e.movementX / r.width, e.movementY / r.height)
}
const keys: Record<string, [number, number]> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }
function key(e: KeyboardEvent) {
  const k = keys[e.key]
  if (!k) return
  e.preventDefault()
  move(...k)
}
</script>

<template>
  <div class="bench">
    <div class="table">
      <div ref="frame" class="frame" :style="{ aspectRatio: format.ratio, width: `min(100%, ${26 * format.ratio}rem)`, background: look.back, '--crop-gear': look.gear }">
        <button
          type="button" class="grab" aria-label="The gear. Drag it, or use the arrow keys to move it."
          :style="{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${(spot.size / w) * 100}%` }"
          @pointerdown="grab" @pointermove="drag" @keydown="key"
        ><MachGear /></button>
      </div>
    </div>
    <div class="control">
      <fieldset>
        <legend>Format</legend>
        <label v-for="f in formats" :key="f.name"><input v-model="format" type="radio" name="mach-format" :value="f">{{ f.name }}</label>
      </fieldset>
      <button type="button" class="again" @click="shuffle">Try another crop</button>
      <div class="verdict" aria-live="polite"><MachStamp :pass="teeth >= 3" /> <span><b>{{ teeth }} of 7 teeth showing.</b> It needs 3.</span></div>
    </div>
  </div>
</template>

<style scoped>
.table { min-height: 28rem; display: grid; place-items: center; }
.frame { position: relative; overflow: hidden; border-radius: 0.6rem; box-shadow: var(--edge); transition: background 0.25s; }
.grab { position: absolute; translate: -50% -50%; cursor: grab; touch-action: none; border-radius: 50%; }
.grab:active { cursor: grabbing; }
.grab:focus-visible { outline-offset: -0.6rem; }
.grab svg { width: 100%; fill: var(--crop-gear); }
.again { min-height: 2.75rem; padding: 0 1.25rem; border-radius: 99px; background: var(--ink); color: var(--on-ink); font-weight: 550; }
@media (max-width: 900px) { .table { min-height: 0; } }
</style>
