<script setup lang="ts">
const flag = useId()
</script>

<!-- Test 4: the redrawn set. Contact details are samples. -->
<template>
  <div class="set">
    <div class="spot cards" role="img" aria-label="Two business cards: a black one with a cropped green gear, and a white one with sample contact details and the logo">
      <div class="card front piece"><MachGear /></div>
      <div class="card back piece"><MachLogo /><p><b>Name Surname</b>Role</p><p>name@machfactory.com<br>+39 000 000 0000</p></div>
    </div>
    <div class="spot web" role="img" aria-label="The agency website on a phone: the logo, a large cropped gear, the line Ideas that connect, solutions that last, and a button">
      <div class="phone piece">
        <div class="screen">
          <div class="top"><MachLogo /><i /></div>
          <div class="pic"><MachGear /></div>
          <div class="copy"><strong>Ideas that connect, solutions that last</strong><p>A design and consulting agency in Rome.</p><span>See what we do</span></div>
        </div>
      </div>
    </div>
    <div class="spot flagbox" role="img" aria-label="A tall event flag, green with the black logo and a cropped black gear">
      <svg class="flag piece" viewBox="-20 0 220 560">
        <clipPath :id="flag"><path d="M22 470V190C22 80 90 14 178 14V470z" /></clipPath>
        <path d="M20 540V190C20 78 88 11 178 11" fill="none" stroke="var(--m-ink)" stroke-width="5" stroke-linecap="round" />
        <path d="M-12 548h64" stroke="var(--m-ink)" stroke-width="9" stroke-linecap="round" />
        <g :clip-path="`url(#${flag})`" style="--m-green: var(--m-ink); --logo-gear: var(--m-ink)">
          <path class="cloth" d="M0 0h200v480H0z" />
          <MachGear x="18" y="292" width="250" height="250" />
          <MachLogo x="50" y="150" width="112" height="50.4" />
        </g>
      </svg>
    </div>
    <div class="spot slides" role="img" aria-label="Two presentation slides: a white cover with the logo and a green gear running off the edge, and a black chapter slide">
      <div class="slide cover piece"><MachLogo /><MachGear class="g" /><b>2025</b></div>
      <div class="slide chapter piece"><strong>What we do</strong><MachGear class="g" /></div>
    </div>
    <div class="spot paper" role="img" aria-label="A blank letterhead with the logo at the top and half a gear at the bottom edge">
      <div class="letter piece"><MachLogo /><i v-for="n in 6" :key="n" /><MachGear class="g" /></div>
    </div>
  </div>
</template>

<style scoped>
.set { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1rem; font-family: 'Montserrat Variable', sans-serif; color: var(--m-ink); }
.spot { position: relative; overflow: hidden; border-radius: calc(var(--radius) * 1.4); box-shadow: var(--edge); background: var(--tint); container-type: inline-size; height: clamp(22rem, 42vw, 38rem); }
.cards { grid-column: span 7; background: var(--m-mint); }
.web { grid-column: span 5; background: var(--m-ink); display: grid; place-items: end center; }
.flagbox { grid-column: span 4; display: grid; place-items: center; }
.slides { grid-column: span 8; background: var(--m-deep); }
.paper { grid-column: span 12; background: var(--m-green); display: grid; justify-items: center; height: clamp(20rem, 34vw, 32rem); }

.card { position: absolute; width: 56cqi; aspect-ratio: 85 / 55; border-radius: 1cqi; overflow: hidden; box-shadow: 0 1.2cqi 3cqi rgb(16 20 19 / 0.18); }
.front { background: var(--m-ink); left: 8%; top: 12%; rotate: -5deg; }
.front .gear { position: absolute; width: 78%; right: -22%; top: -20%; }
.back { background: var(--m-white); right: 7%; bottom: 11%; rotate: 3deg; padding: 4cqi; display: grid; align-content: space-between; font-size: max(0.6rem, 1.75cqi); line-height: 1.5; }
.back .mach-logo { width: 17cqi; } .back b { display: block; font-size: 1.35em; }

.phone { width: min(80cqi, 19rem); background: #2a302e; border-radius: 2.6rem 2.6rem 0 0; padding: 0.6rem 0.6rem 0; }
.screen { background: var(--m-white); border-radius: 2.05rem 2.05rem 0 0; overflow: hidden; }
.top { display: flex; justify-content: space-between; align-items: center; padding: 1.3rem 1.25rem 1rem; } .top .mach-logo { width: 5.2rem; }
.top i { width: 1.5rem; height: 0.6rem; border-block: 2.5px solid; }
.pic { position: relative; height: 10.5rem; background: var(--m-green); overflow: hidden; --m-green: var(--m-ink); }
.pic { background: #00bf63; } :root[data-wireframe] .pic { background: #c4c4c4; }
.pic .gear { position: absolute; width: 19rem; left: 24%; top: -2.6rem; }
.copy { padding: 1.3rem 1.25rem 1.6rem; display: grid; gap: 0.7rem; justify-items: start; font-size: 0.85rem; line-height: 1.4; }
.copy strong { font-size: 1.5rem; line-height: 1.08; letter-spacing: -0.02em; }
.copy span { background: var(--m-deep); color: #fff; padding: 0.7rem 1.1rem; border-radius: 99px; font-weight: 600; }

.flag { position: absolute; inset: 5% 0 4%; width: 100%; height: 91%; } .cloth { fill: #00bf63; } :root[data-wireframe] .cloth { fill: #c4c4c4; }

.slide { position: absolute; width: 62cqi; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 0.8cqi; box-shadow: 0 1.2cqi 3cqi rgb(16 20 19 / 0.28); }
.cover { background: var(--m-white); left: 6%; top: 10%; } .cover .mach-logo { position: absolute; width: 36%; left: 8%; top: 12%; }
.cover .g { position: absolute; width: 62%; right: -16%; top: 6%; } .cover b { position: absolute; left: 8%; bottom: 9%; font-size: 2.2cqi; }
.chapter { background: var(--m-ink); color: #fff; right: 6%; bottom: 10%; } .chapter strong { position: absolute; left: 8%; bottom: 10%; font-size: 5.6cqi; line-height: 1; letter-spacing: -0.03em; }
.chapter .g { position: absolute; width: 46%; right: 6%; top: -38%; }

.letter { position: relative; overflow: hidden; width: min(70cqi, 34rem); height: 120%; margin-top: 3rem; background: var(--m-white); padding: 3rem; } .letter .mach-logo { width: 9rem; margin-bottom: 2.5rem; }
.letter i { display: block; height: 0.4rem; border-radius: 9px; background: var(--m-ink); opacity: 0.14; margin-bottom: 0.9rem; } .letter i:nth-of-type(4) { width: 55%; }
.letter .g { position: absolute; width: 11rem; right: -4.5rem; top: -3rem; }

@media (max-width: 900px) {
  .spot { grid-column: 1 / -1; height: auto; }
  .cards { aspect-ratio: 1.2; } .slides { aspect-ratio: 1.25; } .web { padding-top: 2.5rem; } .flagbox { height: 30rem; } .paper { height: 22rem; }
  .letter { padding: 1.75rem; margin-top: 2rem; } .letter .mach-logo { width: 6.5rem; } .letter .g { width: 7.5rem; right: -3.2rem; top: -2rem; }
}
</style>
