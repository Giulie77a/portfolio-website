<template>
  <div>
    <HomeHero />
    <PenMarquee />

    <section class="wrap statement">
      <WordFill text="I design apps and websites people get on the first try. Mostly that means listening, sketching, and taking things away until it feels obvious.">
        <StickerPill class="a" tone="pop" :tilt="-5">Asks why a lot</StickerPill>
        <StickerPill class="b" tone="ink" :tilt="4">Names every layer</StickerPill>
        <StickerPill class="c" tone="pop" :tilt="-3">Pro white space</StickerPill>
      </WordFill>
    </section>

    <section id="work" class="wrap block">
      <h2 class="display">Selected work</h2>
      <WorkGrid :limit="6" />
    </section>

    <section class="wrap block">
      <h2 class="display">How we’d get there</h2>
      <UserFlow />
    </section>
  </div>
</template>

<style scoped>
.statement { padding-block: clamp(6rem, 12vw, 11rem) 0; }
.block { margin-top: var(--gap-section); }
.block > h2 { margin-bottom: clamp(2rem, 4vw, 3.5rem); }
.a, .b, .c { position: absolute; }
.a { top: -1.9rem; right: 12%; } .b { top: 46%; left: -1%; } .c { bottom: -2.4rem; right: 18%; }
@media (max-width: 900px) { .b { display: none; } }
</style>
