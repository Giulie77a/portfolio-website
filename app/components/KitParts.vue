<script setup lang="ts">
/** The reference: eight components, their states, and what they promise. */
const parts = [
  { id: 'button', name: 'Button', states: ['Normal', 'Hover', 'Focus', 'Disabled'], use: 'For doing something, like continuing or paying. To go somewhere else, use a link.', keys: 'Tab to reach it, Enter or Space to press it.', says: 'Continue, button' },
  { id: 'field', name: 'Text field', states: ['Normal', 'Hover', 'Focus', 'Error', 'Disabled'], use: 'For short answers. The label sits above and never disappears.', keys: 'Tab to reach it, then type.', says: 'Email, edit text, required, For your receipt' },
  { id: 'select', name: 'Select', states: ['Normal', 'Hover', 'Focus', 'Error', 'Disabled'], use: 'For one answer from a long, familiar list. With four options or fewer, use radio buttons.', keys: 'Tab to reach it, arrow keys or the first letter to choose.', says: 'Country, pop-up button, required, Choose one' },
  { id: 'checkbox', name: 'Checkbox', states: ['Normal', 'Ticked', 'Hover', 'Focus', 'Disabled'], use: 'For a yes or no that can wait until the form is sent. Never ticked in advance.', keys: 'Tab to reach it, Space to tick it.', says: 'Email me when there’s something new, checkbox, not ticked' },
  { id: 'radio', name: 'Radio buttons', states: ['Normal', 'Chosen', 'Hover', 'Focus', 'Disabled'], use: 'For one answer from a few, when it helps to compare them side by side.', keys: 'Tab to reach the group, arrow keys to move the choice.', says: 'Delivery, group. Standard, 3 to 5 days, Free, radio button, selected, 1 of 2' },
  { id: 'error', name: 'Error message', states: ['On a field', 'Summary'], use: 'Only after someone presses Continue. It says what to do, not what they did wrong.', keys: 'Focus jumps to the summary. Enter on a line goes to that field.', says: '2 things need your attention, group. Enter your email address, link' },
  { id: 'steps', name: 'Step indicator', states: ['Start', 'Halfway', 'End'], use: 'For three to five steps. It shows where you are and doesn’t pretend to be a menu.', keys: 'Nothing to press, so Tab skips it.', says: 'Checkout steps, list, 3 items. Contact, done. Delivery, current step' },
  { id: 'summary', name: 'Order summary', states: ['Before delivery', 'With delivery'], use: 'On every step, so the total is never a surprise.', keys: 'Nothing to press, so Tab skips it.', says: 'Delivery, €9. Total, €27' },
] as const
const at = ref<(typeof parts)[number]['id']>('button')
const part = computed(() => parts.find((p) => p.id === at.value)!)
const show = (s: string) => (s === 'Hover' ? 'hover' : s === 'Focus' ? 'focus' : undefined)
const countries = ['Brazil', 'Japan', 'Netherlands']
</script>

<template>
  <section class="wrap" aria-labelledby="kit-parts">
    <h2 id="kit-parts" class="display">Eight parts, no spares</h2>
    <p class="lead">This is everything the checkout is made of, dressed in the brand you made.</p>
    <div class="ref">
      <div class="pick" role="group" aria-label="Pick a component"><button v-for="p in parts" :key="p.id" type="button" :aria-pressed="at === p.id" @click="at = p.id">{{ p.name }}</button></div>
      <div class="sheet">
        <KitSurface class="states" :class="{ wide: ['steps', 'summary', 'error', 'radio'].includes(at) }">
          <figure v-for="(s, i) in part.states" :key="at + s">
            <figcaption>{{ s }}</figcaption>
            <!-- Samples are pictures of a state. Only the text next to them is read out. -->
            <div inert aria-hidden="true">
              <KitButton v-if="at === 'button'" :show="show(s)" :disabled="s === 'Disabled'">Continue</KitButton>
              <KitField v-else-if="at === 'field'" :id="`part-${i}`" label="Email" :show="show(s)" :disabled="s === 'Disabled'" :error="s === 'Error' ? 'Enter your email address' : undefined" />
              <KitField v-else-if="at === 'select'" :id="`part-${i}`" label="Country" :options="countries" :show="show(s)" :disabled="s === 'Disabled'" :error="s === 'Error' ? 'Choose a country' : undefined" />
              <KitChoice v-else-if="at === 'checkbox'" type="checkbox" label="Email me" :model-value="s === 'Ticked'" :show="show(s)" :disabled="s === 'Disabled'" />
              <KitChoice v-else-if="at === 'radio'" type="radio" :name="`part-${i}`" label="Standard" note="Free" value="a" :model-value="s === 'Chosen' ? 'a' : ''" :show="show(s)" :disabled="s === 'Disabled'" />
              <KitField v-else-if="at === 'error' && i === 0" id="part-e" label="Email" error="Enter your email address" />
              <div v-else-if="at === 'error'" class="problems"><b>2 things need your attention</b><span>Enter your email address</span><span>Enter your full name</span></div>
              <KitSteps v-else-if="at === 'steps'" :steps="['Contact', 'Delivery', 'Review']" :at="i === 2 ? 3 : i" />
              <KitSummary v-else :delivery="i ? 9 : undefined" />
            </div>
          </figure>
        </KitSurface>
        <dl aria-live="polite">
          <div><dt>When to use it</dt><dd>{{ part.use }}</dd></div>
          <div><dt>With a keyboard</dt><dd>{{ part.keys }}</dd></div>
          <div><dt>What a screen reader should say</dt><dd>“{{ part.says }}”</dd></div>
        </dl>
      </div>
    </div>
    <p class="fine">The spoken text is what the code provides. The exact words and order differ between screen readers, and I haven’t tested with one yet.</p>
  </section>
</template>

<style scoped>
.lead { margin-top: 1.5rem; font-size: clamp(1.25rem, 2.5vw, 3rem); line-height: 1.22; font-weight: 500; text-wrap: pretty; }
.ref { display: grid; grid-template-columns: 13rem minmax(0, 1fr); gap: 1.5rem; margin-top: clamp(2.5rem, 5vw, 4.5rem); }
.pick { display: grid; gap: 0.3rem; align-content: start; }
.pick button { min-height: 3rem; padding: 0 1.1rem; border-radius: 0.8rem; text-align: left; font-weight: 600; box-shadow: var(--edge); } .pick button:hover { background: var(--shade); }
.pick [aria-pressed='true'], .pick [aria-pressed='true']:hover { background: var(--ink); color: var(--on-ink); }
.sheet { display: grid; grid-template-rows: 1fr auto; box-shadow: 0 0 0 1.5px var(--ink); border-radius: var(--radius); overflow: hidden; min-height: 32rem; }
.states { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); align-content: center; gap: 2rem 1.75rem; padding: clamp(1.25rem, 3vw, 2.5rem); box-shadow: none; } .states.wide { grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); }
figcaption { font-weight: 600; margin-bottom: 0.7rem; padding-bottom: 0.35rem; border-bottom: 1.5px solid currentColor; }
.problems { display: grid; gap: 0.4rem; padding: 0.8rem 1rem; border: 3px solid var(--kt-error); border-radius: min(var(--kt-round), 16px); } .problems span { color: var(--kt-error); font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }
dl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: var(--shade); border-top: 1.5px solid var(--ink); }
dl div { padding: 1.25rem 1.5rem 1.5rem; min-height: 10.5rem; } dl div + div { border-left: 1.5px solid var(--ink); } dt { font-weight: 650; } dd { margin-top: 0.3rem; font-size: 1.05rem; text-wrap: pretty; }
.fine { margin-top: 1rem; font-size: 0.95rem; }
@media (max-width: 900px) {
  .ref { grid-template-columns: minmax(0, 1fr); } .pick { grid-template-columns: 1fr 1fr; } .pick button { box-shadow: inset 0 0 0 1.5px var(--ink); }
  dl { grid-template-columns: minmax(0, 1fr); } dl div { min-height: 0; } dl div + div { border-left: 0; border-top: 1.5px solid var(--ink); }
}
</style>
