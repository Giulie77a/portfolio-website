<script setup lang="ts">
import { isDark, skyAt, type Mood } from '~/utils/overlap'
/** One room, built from shared parts: bed, window, desk, lamp, a person and a pet or plant. The light follows the local time. */
const props = defineProps<{ look: number; mood: Mood; minutes: number }>()

const kits = [
  { wall: '#ffb9b4', bed: '#6b2c91', shirt: '#2a8f87', pet: 'cat', hobby: 'water', art: 'leaf' },
  { wall: '#a8e0d8', bed: '#ff7f73', shirt: '#ffcf33', pet: 'plant', hobby: 'guitar', art: 'record' },
  { wall: '#f9bfe0', bed: '#2a8f87', shirt: '#ff7f73', pet: 'fish', hobby: 'juggle', art: 'shapes' },
  { wall: '#d8bdf3', bed: '#ff7f73', shirt: '#ffcf33', pet: 'plant', hobby: 'dance', art: 'mountain' },
  { wall: '#b9e6c4', bed: '#3d9ad1', shirt: '#6b2c91', pet: 'fish', hobby: 'water', art: 'shapes' },
  { wall: '#b9dff5', bed: '#e5508a', shirt: '#2a8f87', pet: 'cat', hobby: 'guitar', art: 'mountain' },
]
const kit = computed(() => kits[props.look]!)
const night = computed(() => isDark(props.minutes))
const low = computed(() => props.minutes < 450 || props.minutes >= 1050)
// One tint laid over everything is what makes it day, evening or night
const light = computed(() => (props.mood === 'asleep' ? (night.value ? '#7468cc' : '#a79fe0') : night.value ? '#ffe2cf' : low.value ? '#fff0f0' : '#ffffff'))
const lampOn = computed(() => props.mood !== 'asleep' && (night.value || low.value))
// Daylight slides along the wall from morning to evening
const beam = computed(() => Math.round(250 - ((props.minutes - 360) / 825) * 240))
const orb = computed(() => {
  const k = night.value ? (props.minutes >= 1185 ? props.minutes - 1185 : props.minutes + 255) / 615 : (props.minutes - 360) / 825
  return { x: Math.round(158 + k * 64), y: Math.round(98 - Math.sin(k * Math.PI) * 38) }
})
</script>

<template>
  <svg class="room" :class="[mood, { night }]" viewBox="0 0 360 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true" :style="{ '--wall': kit.wall, '--bed': kit.bed, '--shirt': kit.shirt, '--light': light, '--pane': skyAt(minutes) }">
    <rect class="wall" x="-40" y="-80" width="440" height="290" />
    <rect class="floor" x="-40" y="208" width="440" height="60" />

    <!-- Window, with the local sky in it -->
    <g class="window">
      <rect class="pane" x="149" y="40" width="82" height="80" rx="40" />
      <circle class="orb" :cx="orb.x" :cy="orb.y" r="10" />
      <g v-if="night" class="stars"><circle cx="172" cy="60" r="1.6" /><circle cx="206" cy="54" r="1.6" /><circle cx="214" cy="88" r="1.6" /><circle cx="166" cy="92" r="1.6" /></g>
      <path class="bar" d="M190 40V120M149 80H231" />
      <rect class="sill" x="138" y="118" width="104" height="7" rx="3.5" />
    </g>

    <!-- Picture -->
    <g class="art" transform="translate(322 60) scale(0.8)">
      <rect class="paper" x="-26" y="-24" width="52" height="44" rx="3" />
      <path v-if="kit.art === 'leaf'" class="a" d="M0 14V-4M0 4Q-18 2-14-14Q2-12 0 4M0-2Q16-2 13-16Q-1-13 0-2" />
      <g v-else-if="kit.art === 'record'"><circle class="a" r="15" cy="-2" /><circle class="b" r="5" cy="-2" /></g>
      <g v-else-if="kit.art === 'shapes'"><circle class="b" cx="-9" cy="-8" r="9" /><rect class="a" x="1" y="-6" width="17" height="17" /></g>
      <g v-else><circle class="b" cx="9" cy="-11" r="6" /><path class="a" d="M-22 16-6-10 4 4 9-2 22 16Z" /></g>
    </g>

    <!-- Plant or pet on the floor -->
    <g v-if="kit.pet === 'plant'" class="plant" transform="translate(212 214)"><g class="sway"><path class="leaf" d="M0-20Q-24-30-22-56Q-2-48 0-20Q2-58 20-66Q28-36 0-20" /></g><path class="pot" d="M-13-20H13L9 4H-9Z" /></g>
    <g v-if="kit.pet === 'fish'" class="fish" transform="translate(212 196)"><path class="pot" d="M-15 6H15V22H-15Z" /><circle class="bowl" cy="-8" r="17" /><path class="swim" d="M-8-8Q0-16 7-8L12-13V-3L7-8Q0 0-8-8Z" /></g>

    <!-- Bed -->
    <g class="bedding">
      <rect class="wood" x="8" y="132" width="11" height="86" rx="4" />
      <rect class="wood" x="12" y="190" width="140" height="14" rx="4" /><path class="wood" d="M140 200h10v18h-10z" />
      <rect class="sheet" x="18" y="172" width="134" height="22" rx="9" />
      <rect class="pillow" x="20" y="154" width="50" height="24" rx="12" />
    </g>

    <Transition name="pose">
      <g v-if="mood === 'asleep'" key="asleep">
        <g transform="translate(50 152) rotate(-78)"><OverlapHead :look="look" face="asleep" /></g>
        <path class="blanket breathe" d="M66 196V170Q72 142 100 146Q132 146 150 168Q156 176 156 196Z" />
      </g>
      <g v-else-if="mood === 'winding'" key="winding">
        <path class="shirt" d="M28 186V150Q28 128 54 128Q80 128 80 150V186Z" />
        <g transform="translate(54 108)"><OverlapHead :look="look" /></g>
        <path class="blanket" d="M18 196V178Q20 168 34 168H118Q156 168 156 196Z" />
        <g class="book"><path d="M74 168V138Q88 132 98 140Q108 132 122 138V168Q108 162 98 170Q88 162 74 168Z" /><path class="crease" d="M98 140V170" /></g>
        <path class="arm" d="M36 148Q44 168 76 160" />
      </g>
      <g v-else key="up"><path class="blanket" d="M84 196Q80 180 94 174Q104 162 120 168Q138 158 148 172Q158 178 156 196Z" /></g>
    </Transition>

    <!-- Person at the desk sits behind it -->
    <Transition name="pose">
      <g v-if="mood === 'working'" key="w">
        <path class="chair" d="M262 168V118Q262 106 274 106H312Q324 106 324 118V168Z" />
        <path class="shirt" d="M264 168V136Q264 114 293 114Q322 114 322 136V168Z" />
        <g transform="translate(293 94)"><g class="nod"><OverlapHead :look="look" /></g></g>
      </g>
    </Transition>

    <!-- Desk -->
    <g class="desk">
      <path class="wood" d="M242 168h8v48h-8zM338 168h8v48h-8z" /><rect class="wood" x="234" y="160" width="120" height="11" rx="4" />
      <g v-if="mood === 'working'" class="laptop"><path d="M268 130h50q4 0 4 4v26h-58v-26q0-4 4-4z" /><circle class="b" cx="293" cy="146" r="3.5" /></g>
      <rect v-else class="laptop" x="266" y="154" width="54" height="6" rx="3" />
      <g v-if="mood === 'waking'" class="kettle"><path d="M240 160v-18q0-9 9-9h6q9 0 9 9v18zM264 142l9-6M246 133q6-9 12 0" /><path class="steam" d="M274 130q-5-7 0-13t0-13M283 126q-5-7 0-13t0-13" /></g>
      <g v-else class="mug"><path d="M242 146h13v14h-13zM255 149q7 0 7 4t-7 4" /></g>
    </g>

    <!-- Lamp -->
    <g class="lamp">
      <Transition name="glow"><circle v-if="lampOn" class="glow" cx="338" cy="122" r="46" /></Transition>
      <path class="stem" d="M338 160V126" /><path class="lampshade" :class="{ on: lampOn }" d="M328 106h20l8 22h-36z" />
    </g>

    <!-- Someone standing in the middle -->
    <Transition name="pose">
      <g v-if="mood === 'waking' || mood === 'free'" :key="mood" transform="translate(172 0)">
        <g :class="{ groove: mood === 'free' && kit.hobby === 'dance' }">
          <path class="legs" d="M-14 170H14V224H3V186H-3V224H-14Z" />
          <path class="shirt" d="M-23 182V146Q-23 124 0 124Q23 124 23 146V182Z" />
          <g v-if="mood === 'waking'" class="stretch"><path class="arm" d="M-19 140Q-42 120-32 84M19 140Q42 120 32 84" /></g>
          <template v-else-if="kit.hobby === 'juggle'">
            <path class="arm" d="M-19 142Q-38 160-42 138M19 142Q38 160 42 138" />
            <g class="balls"><circle cx="-42" cy="126" r="7" /><circle class="b" cx="-6" cy="52" r="7" /><circle class="c" cx="42" cy="126" r="7" /></g>
          </template>
          <path v-else-if="kit.hobby === 'dance'" class="arm" d="M-19 142Q-44 140-44 112M19 142Q34 166 46 154" />
          <path v-else-if="kit.hobby === 'water'" class="arm" d="M-19 142Q-28 168-16 174M19 142Q30 156 42 150" />
          <g transform="translate(0 104)"><g :class="{ nod: mood === 'free' }"><OverlapHead :look="look" :face="mood === 'waking' ? 'yawn' : 'happy'" />
            <path v-if="mood === 'free' && kit.hobby === 'dance'" class="phones" d="M-25 2A25 27 0 0 1 25 2" /><g v-if="mood === 'free' && kit.hobby === 'dance'" class="cups"><rect x="-31" y="-4" width="10" height="17" rx="5" /><rect x="21" y="-4" width="10" height="17" rx="5" /></g></g></g>
          <g v-if="mood === 'free' && kit.hobby === 'guitar'" class="guitar"><path class="neck" d="M8 164 60 128" /><path class="bodyg" d="M-26 176Q-34 158-16 156Q-4 158 2 150Q20 148 18 166Q18 180 4 178Q-4 194-18 190Q-26 188-26 176Z" /><circle class="hole" cx="0" cy="168" r="5" /><path class="arm" d="M-20 142Q-36 160-8 172M19 142Q40 160 42 142" /></g>
          <g v-if="mood === 'free' && kit.hobby === 'water'" class="can"><path d="M34 144h24v24h-24zM58 160l16-16M40 144q6-12 13 0" /><path class="drops" d="M76 152v5M82 158v5M76 166v5" /></g>
        </g>
      </g>
    </Transition>

    <!-- The cat picks its own spot -->
    <g v-if="kit.pet === 'cat'" class="cat" :style="{ transform: mood === 'asleep' ? 'translate(132px, 152px)' : mood === 'working' ? 'translate(250px, 160px)' : mood === 'winding' ? 'translate(136px, 172px)' : 'translate(106px, 170px)' }">
      <path class="tail" d="M13-5Q27-8 22-21" /><path class="fur" d="M-15 0Q-17-21 0-21Q17-21 15 0Z" />
      <path class="fur" d="M-19-18-18-35-10-30H-2L6-35 7-18Q6-9-6-9Q-18-9-19-18Z" />
      <path v-if="mood === 'asleep'" class="whisk" d="M-13-20q2 2 4 0M-3-20q2 2 4 0" /><g v-else class="eye"><circle cx="-11" cy="-21" r="1.8" /><circle cx="-1" cy="-21" r="1.8" /></g>
    </g>

    <path class="beam" :style="{ transform: `translateX(${beam}px)`, opacity: night || mood === 'asleep' ? 0 : 0.34 }" d="M0 0H58L22 208H-36Z" />
    <rect class="tint" x="-40" y="-80" width="440" height="360" />
    <!-- Light sources stay bright above the tint -->
    <g v-if="mood === 'asleep'" class="zzz over"><path d="M66 112h9l-9 11h9" /><path d="M84 88h12l-12 15h12" /><path d="M106 58h15l-15 19h15" /></g>
  </svg>
</template>

<style scoped>
.room { width: 100%; height: 100%; overflow: hidden; isolation: isolate; }
.wall { fill: var(--wall); } .floor { fill: color-mix(in srgb, var(--wall) 62%, #6b2c62); }
.pane { fill: var(--pane); stroke: #fff6ef; stroke-width: 7; transition: fill 0.35s; }
.orb { fill: #ffcf33; transition: cx 0.2s linear, cy 0.2s linear; } .night .orb { fill: #fff1c4; }
.stars { fill: #fff1c4; } .bar { stroke: #fff6ef; stroke-width: 4; } .sill { fill: #fff6ef; }
.paper { fill: #fff6ef; } .a { fill: #2a8f87; } .b { fill: #ff7f73; } .c { fill: #6b2c91; }
.wood { fill: #7a3a52; } .sheet, .pillow { fill: #fff6ef; } .pillow { fill: #ffe3e6; }
.blanket { fill: var(--bed); } .shirt { fill: var(--shirt); } .legs { fill: #33206c; } .chair { fill: #33206c; }
.arm { fill: none; stroke: var(--shirt); stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; filter: brightness(0.9); }
.book path { fill: #fff6ef; stroke: #33206c; stroke-width: 3; stroke-linejoin: round; }
.laptop { fill: #33206c; }
.mug, .kettle, .can { fill: #ff7f73; stroke: #ff7f73; stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; }
.mug { fill: #fff6ef; stroke: #fff6ef; }
.steam, .drops { fill: none; stroke: #fff6ef; stroke-width: 3.5; stroke-linecap: round; } .drops { stroke: #3d9ad1; }
.leaf { fill: #2a8f87; } .pot { fill: #ff7f73; } .bowl { fill: #d9f1fb; stroke: #fff6ef; stroke-width: 3; } .swim { fill: #ff7f73; }
.stem { stroke: #33206c; stroke-width: 5; stroke-linecap: round; } .lampshade { fill: #b98bb5; transition: fill 0.2s; } .lampshade.on { fill: #ffcf33; } .glow { fill: #ffe27a; opacity: 0.6; }
.fur { fill: #33206c; } .tail { fill: none; stroke: #33206c; stroke-width: 6; stroke-linecap: round; } .eye { fill: #ffcf33; } .whisk { fill: none; stroke: #ffcf33; stroke-width: 1.8; stroke-linecap: round; }
.cat { transition: transform 0.7s var(--ease); }
.balls { fill: #3d9ad1; } .phones { fill: none; stroke: #33206c; stroke-width: 6; } .cups { fill: #33206c; }
.neck { stroke: #7a3a52; stroke-width: 7; stroke-linecap: round; } .bodyg { fill: #e08a3c; } .hole { fill: #33206c; }
.zzz.over { fill: none; stroke: #fff1c4; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.beam { fill: #fff; transition: opacity 0.5s, transform 0.2s linear; }
.tint { fill: var(--light); mix-blend-mode: multiply; transition: fill 0.5s; pointer-events: none; }

.pose-enter-active { transition: opacity 0.25s, translate 0.35s var(--ease); } .pose-leave-active { transition: opacity 0.12s; }
.pose-enter-from { opacity: 0; translate: 0 10px; } .pose-leave-to { opacity: 0; }
.glow-enter-active { animation: click 0.35s steps(2); } @keyframes click { 0% { opacity: 0; } 40% { opacity: 0.7; } 60% { opacity: 0.1; } }

.breathe { animation: breathe 3.6s ease-in-out infinite alternate; transform-origin: 110px 196px; }
.zzz.over path { animation: zed 3.2s ease-in-out infinite; } .zzz path:nth-child(2) { animation-delay: 0.35s; } .zzz path:nth-child(3) { animation-delay: 0.7s; }
.steam { animation: zed 2s ease-in-out infinite; }
.nod { animation: nod 2.8s ease-in-out infinite alternate; }
.stretch { animation: breathe 1.5s ease-in-out infinite alternate; transform-origin: 0 140px; }
.groove { animation: groove 0.9s ease-in-out infinite alternate; transform-origin: 0 224px; }
.balls circle { animation: toss 0.8s ease-in-out infinite alternate; } .balls circle:nth-child(2) { animation-direction: alternate-reverse; }
.tail { animation: tail 1.8s ease-in-out infinite alternate; transform-origin: 13px -5px; }
.swim { animation: swim 3s ease-in-out infinite alternate; }
.sway { animation: groove 4s ease-in-out infinite alternate; transform-origin: 0 -20px; }
.drops { animation: drip 0.9s linear infinite; }
@keyframes breathe { to { transform: scaleY(1.06); } }
@keyframes zed { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
@keyframes nod { to { transform: translateY(2.5px) rotate(2deg); } }
@keyframes groove { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
@keyframes toss { from { transform: translateY(6px); } to { transform: translateY(-26px); } }
@keyframes tail { to { transform: rotate(22deg); } }
@keyframes swim { from { transform: translateX(-3px); } to { transform: translateX(4px); } }
@keyframes drip { from { transform: translateY(-3px); opacity: 1; } to { transform: translateY(12px); opacity: 0; } }
.resting * { animation-play-state: paused !important; }

/* Wireframe: the same drawing, as lines */
:root[data-wireframe] .room :is(.wall, .floor, .pane, .orb, .sill, .paper, .a, .b, .c, .wood, .sheet, .pillow, .blanket, .shirt, .legs, .chair, .laptop, .mug, .kettle, .can, .leaf, .pot, .bowl, .swim, .lampshade, .fur, .balls, .cups, .bodyg, .hole, .book path) { fill: #fff; stroke: #1b1b1b; stroke-width: 2; }
:root[data-wireframe] .room :is(.bar, .stem, .neck, .phones, .tail, .steam, .drops, .whisk, .zzz.over) { stroke: #1b1b1b; stroke-width: 2; }
:root[data-wireframe] .room .arm { stroke: #1b1b1b; stroke-width: 2; filter: none; fill: none; }
:root[data-wireframe] .room :is(.stars, .eye) { fill: #1b1b1b; }
:root[data-wireframe] .room .lampshade.on { fill: #e6e6e6; }
:root[data-wireframe] .room .glow { fill: none; stroke: #1b1b1b; stroke-dasharray: 3 7; opacity: 1; }
:root[data-wireframe] .room :is(.tint, .beam) { display: none; }
:root[data-wireframe] .room.night .pane { fill: #d2d2d2; }
</style>
