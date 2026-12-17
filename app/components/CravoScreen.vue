<script setup lang="ts">
import type { Seat } from '~/components/CravoTable.vue'
/** The four redesigned key screens, as still pictures. They are drawn in code, so they stay sharp at any size. */
const props = defineProps<{ name: 'home' | 'book' | 'remind' | 'rewards' }>()
const labels = {
  home: 'Redesigned home screen. It asks Where tonight, and lists three restaurants with the times that are still free.',
  book: 'Redesigned booking screen. A round table with two seats filled in, three times to choose from, and the note This table is held just for you.',
  remind: 'Redesigned reminder. It asks Still coming at 19:30, with two equally big buttons: I’ll be there, and I can’t make it.',
  rewards: 'Redesigned rewards screen. Each restaurant is a table, and every visit fills a seat. Three of five seats are filled at Nonna Pia.',
}
const seats = (total: number, filled: number, as: Seat = 'taken'): Seat[] => Array.from({ length: total }, (_, i) => (i < filled ? as : 'free'))
const places = [
  { name: 'Nonna Pia', about: 'Italian, 8 min away', times: ['18:30', '19:30', '20:45'], bg: 'var(--c-apricot)', table: seats(4, 2) },
  { name: 'Kade 12', about: 'Seafood, 12 min away', times: ['19:00', '21:15'], bg: 'var(--c-leaf)', table: seats(6, 4) },
  { name: 'Little Ember', about: 'Grill, 15 min away', times: ['18:00', '20:30'], bg: 'var(--c-sand)', table: seats(3, 1) },
]
</script>

<template>
  <CravoPhone role="img" :aria-label="labels[props.name]" :night="name === 'remind'" :time="name === 'remind' ? '15:00' : '17:05'">
    <div v-if="name === 'home'" class="cp-page">
      <p class="cp-title">Where tonight?</p>
      <p class="find">Place, dish or mood</p>
      <div v-for="p in places" :key="p.name" class="place" :style="{ background: p.bg }">
        <div><p class="cp-name">{{ p.name }}</p><p class="cp-small">{{ p.about }}</p></div>
        <CravoTable :seats="p.table" :turn="20" />
        <div class="cp-chips times"><span v-for="t in p.times" :key="t" class="cp-chip">{{ t }}</span></div>
      </div>
    </div>

    <div v-else-if="name === 'book'" class="cp-page">
      <p class="cp-title">Nonna Pia</p>
      <div class="pick"><i>−</i><CravoTable :seats="seats(8, 2, 'yours')" label="2" /><i>+</i></div>
      <div class="cp-chips"><span class="cp-chip">18:30</span><span class="cp-chip on">19:30</span><span class="cp-chip">20:45</span></div>
      <p class="cp-note"><b>This table is held just for you.</b>If plans change, tell us and someone else can enjoy it.</p>
      <span class="cp-btn hot cp-push">Save our seats</span>
    </div>

    <div v-else-if="name === 'remind'" class="cp-page">
      <p class="cp-small">Today</p>
      <div class="cp-sheet">
        <p class="cp-title">Still coming at 19:30?</p>
        <p>Table for 2 at Nonna Pia. They’re starting to prep.</p>
        <span class="cp-btn hot">I’ll be there</span>
        <span class="cp-btn line">I can’t make it</span>
      </div>
    </div>

    <div v-else class="cp-page">
      <p class="cp-title">Your tables</p>
      <div class="big">
        <CravoTable :seats="seats(5, 3, 'yours')" label="3/5" />
        <p class="cp-name">Nonna Pia</p>
        <p class="cp-small">Two more visits and dessert is on them.</p>
      </div>
      <div v-for="r in [{ n: 'Kade 12', t: 'Four to go for a free starter', s: seats(6, 2, 'yours') }, { n: 'Little Ember', t: 'Next visit: a drink on the house', s: seats(4, 3, 'yours') }]" :key="r.n" class="row">
        <CravoTable :seats="r.s" /><div><p class="cp-name">{{ r.n }}</p><p class="cp-small">{{ r.t }}</p></div>
      </div>
    </div>
  </CravoPhone>
</template>

<style scoped>
.find { padding: 0.75em 1.1em; border-radius: 99px; box-shadow: inset 0 0 0 1.5px var(--c-night); }
.place { display: grid; grid-template-columns: 1fr 4.2em; gap: 0.35em 0.6em; padding: 0.8em 0.9em; border-radius: 1.5em; box-shadow: var(--edge); }
.times { grid-column: 1 / -1; }
.times .cp-chip { background: var(--c-cream); min-height: 2.3em; }
.pick { display: grid; grid-template-columns: 2.9em 1fr 2.9em; align-items: center; gap: 0.5em; padding: 0.6em 0.2em; --c-top: var(--c-apricot); }
.pick i { display: grid; place-items: center; height: 2.9em; border-radius: 50%; background: var(--c-sand); font: 600 1.1em var(--body); box-shadow: var(--edge); }
.big { display: grid; justify-items: center; text-align: center; gap: 0.35em; padding: 0.8em 1em 1em; border-radius: 1.8em; background: var(--c-apricot); box-shadow: var(--edge); }
.big .table { width: 11.5em; }
.row { display: grid; grid-template-columns: 4.6em 1fr; gap: 1em; align-items: center; padding: 0.8em 1em; border-radius: 1.5em; background: var(--c-sand); box-shadow: var(--edge); }
</style>
