<script setup lang="ts">
/** The whole problem in one sentence, shown the way each design shows it. */
</script>

<template>
  <section class="wrap" aria-labelledby="same-title">
    <h2 id="same-title" class="display">Same sentence, same mistake</h2>
    <p class="lead">Ingrid wants to return a lamp after 33 days. Refunds stop at 30. In both designs the AI gets it wrong, but only one of them tells you.</p>
    <div class="two">
      <figure>
        <p class="top"><DraftIcon name="check" />Perfect reply, 99% match</p>
        <p class="line">You’ll get a full refund of €89.</p>
        <figcaption><b>Careless AI</b>It looks finished, so you send it. Now someone has to write to Ingrid and take the money back.</figcaption>
      </figure>
      <figure class="careful">
        <p class="top"><DraftIcon name="eye" />Check one thing</p>
        <p class="line"><mark>You’ll get a full refund of €89.</mark></p>
        <p class="why"><DraftIcon name="warn" /><span><b>Conflicts with a policy.</b> This lamp was delivered 33 days ago. Refunds stop at day 30.</span></p>
        <figcaption><b>Careful AI</b>It points at the sentence, shows the rule and offers a safer one. You decide, and it takes one click.</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
figure { display: flex; flex-direction: column; gap: 1.5rem; padding: clamp(1.5rem, 3.4vw, 3.25rem); border-radius: calc(var(--radius) * 1.6); background: var(--d-sheet); border: 1.5px solid var(--ink); }
.careful { background: var(--tint); }
.top { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; font-size: 1.15rem; }
.line { font: 800 clamp(2.4rem, 5vw, 5.25rem)/1.12 var(--display); font-variation-settings: 'wdth' 78; letter-spacing: -0.015em; text-wrap: balance; }
mark { color: inherit; background: var(--d-ai); padding: 0 0.12em; border-radius: 0.12em; box-decoration-break: clone; -webkit-box-decoration-break: clone; box-shadow: 0 0 0 3px var(--ink); }
.why { display: flex; gap: 0.6rem; padding: 0.9rem 1.1rem; background: var(--d-sheet); border: 2px solid var(--ink); border-radius: 0.9rem; font-size: 1.1rem; } .why svg { margin-top: 0.25em; }
figcaption { margin-top: auto; font-size: clamp(1.1rem, 1.3vw, 1.3rem); text-wrap: pretty; } figcaption b { display: block; font-weight: 650; }
@media (max-width: 800px) { .two { grid-template-columns: minmax(0, 1fr); } }
</style>
