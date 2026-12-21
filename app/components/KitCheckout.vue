<script setup lang="ts">
/** A real, working checkout made only of kit components. It has no payment, and nothing leaves the page. */
const props = defineProps<{ measure?: boolean }>()
const kit = useKit()
const uid = useId()
const step = ref(0)
const names = ['Contact', 'Delivery', 'Review']
const titles = ['How can we reach you?', 'Where should it go?', 'Does this look right?', 'That’s it, you’re done']
const form = reactive({ email: '', name: '', news: false as boolean | string, country: '', address: '', city: '', postcode: '', speed: 'standard' as boolean | string })
const errors = ref<Record<string, string>>({})
const countries = ['Australia', 'Brazil', 'Canada', 'France', 'Germany', 'India', 'Italy', 'Japan', 'Mexico', 'Netherlands', 'Nigeria', 'South Africa', 'Spain', 'United Kingdom', 'United States', 'Somewhere else']
const speeds = [{ id: 'standard', label: 'Standard, 3 to 5 days', cost: 0 }, { id: 'express', label: 'Express, 1 to 2 days', cost: 9 }]
const cost = computed(() => (step.value ? speeds.find((s) => s.id === form.speed)!.cost : undefined))
const id = (k: string) => `${uid}-${k}`

const rules: Record<string, () => string> = {
  email: () => (!form.email.trim() ? 'Enter your email address' : /^\S+@\S+\.\S+$/.test(form.email.trim()) ? '' : 'Enter an email address like name@example.com'),
  name: () => (form.name.trim() ? '' : 'Enter your full name'),
  country: () => (form.country ? '' : 'Choose a country'),
  address: () => (form.address.trim() ? '' : 'Enter your street and number'),
  city: () => (form.city.trim() ? '' : 'Enter your town or city'),
}
const perStep = [['email', 'name'], ['country', 'address', 'city'], []]
// A message disappears as soon as the problem is solved
watch(form, () => {
  for (const k in errors.value) if (!rules[k]!()) delete errors.value[k]
})

const root = ref<HTMLElement>()
const focusOn = async (sel: string) => {
  await nextTick()
  const el = root.value?.querySelector<HTMLElement>(sel)
  el?.focus({ preventScroll: true })
  el?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
}
function go(to: number) {
  step.value = to
  errors.value = {}
  focusOn('.title')
}
function submit() {
  const found = Object.fromEntries((perStep[step.value] ?? []).map((k) => [k, rules[k]!()]).filter(([, m]) => m))
  errors.value = found
  if (Object.keys(found).length) focusOn('.problems')
  else go(step.value + 1)
}
function again() {
  Object.assign(form, { email: '', name: '', news: false, country: '', address: '', city: '', postcode: '', speed: 'standard' })
  go(0)
}
const jump = (k: string) => document.getElementById(id(k))?.focus()

// Measure the real controls after every change, instead of trusting the numbers in the theme
async function measure() {
  if (!props.measure) return
  await nextTick()
  const all = [...(root.value?.querySelectorAll<HTMLElement>('[data-target]') ?? [])]
  if (all.length) kit.measured.value = Math.min(...all.map((e) => Math.min(e.offsetHeight, e.offsetWidth)))
}
onMounted(measure)
watch([() => kit.theme.value.size, () => kit.theme.value.font, step, errors], measure)
onUnmounted(() => { if (props.measure) kit.measured.value = undefined })
</script>

<template>
  <KitSurface class="shop">
    <div ref="root" class="inner">
      <p class="brand">{{ kit.brand.value.name }}</p>
      <form novalidate @submit.prevent="submit">
        <KitSteps :steps="names" :at="step" />
        <h3 class="title" tabindex="-1">{{ titles[step] }}</h3>

        <div v-if="Object.keys(errors).length" class="problems" tabindex="-1" role="group" :aria-labelledby="id('problems')">
          <p :id="id('problems')"><b>{{ Object.keys(errors).length === 1 ? 'One thing needs' : `${Object.keys(errors).length} things need` }} your attention</b></p>
          <ul><li v-for="(m, k) in errors" :key="k"><a :href="`#${id(String(k))}`" data-target @click.prevent="jump(String(k))">{{ m }}</a></li></ul>
        </div>

        <template v-if="step === 0">
          <KitField :id="id('email')" v-model="form.email" label="Email" hint="For your receipt. This demo sends nothing." type="email" autocomplete="email" :error="errors.email" />
          <KitField :id="id('name')" v-model="form.name" label="Full name" autocomplete="name" :error="errors.name" />
          <KitChoice v-model="form.news" type="checkbox" label="Email me when there’s something new" />
        </template>
        <template v-else-if="step === 1">
          <KitField :id="id('country')" v-model="form.country" label="Country" :options="countries" autocomplete="country-name" :error="errors.country" />
          <KitField :id="id('address')" v-model="form.address" label="Street and number" autocomplete="street-address" :error="errors.address" />
          <div class="two">
            <KitField :id="id('city')" v-model="form.city" label="Town or city" autocomplete="address-level2" :error="errors.city" />
            <KitField :id="id('postcode')" v-model="form.postcode" label="Postcode" optional autocomplete="postal-code" />
          </div>
          <fieldset>
            <legend>Delivery</legend>
            <KitChoice v-for="s in speeds" :key="s.id" v-model="form.speed" type="radio" :name="id('speed')" :value="s.id" :label="s.label" :note="s.cost ? `€${s.cost}` : 'Free'" />
          </fieldset>
        </template>
        <dl v-else-if="step === 2" class="review">
          <div><dt>Contact</dt><dd>{{ form.name }}<br>{{ form.email }}</dd><dd><button type="button" class="link" data-target @click="go(0)">Change<span class="sr-only"> contact details</span></button></dd></div>
          <div><dt>Delivery</dt><dd>{{ form.address }}<br>{{ [form.postcode, form.city].filter(Boolean).join(' ') }}, {{ form.country }}</dd><dd><button type="button" class="link" data-target @click="go(1)">Change<span class="sr-only"> delivery address</span></button></dd></div>
        </dl>
        <p v-else>No money moved and no parcel is coming. This is a demo, and your details disappear when you leave.</p>

        <KitSummary class="sum" :delivery="cost" />
        <div class="actions">
          <KitButton v-if="step === 1 || step === 2" quiet @click="go(step - 1)">Back</KitButton>
          <KitButton v-if="step < 3" type="submit" class="main">{{ step === 2 ? 'Place demo order' : 'Continue' }}</KitButton>
          <KitButton v-else class="main" @click="again">Start again</KitButton>
        </div>
      </form>
    </div>
  </KitSurface>
</template>

<style scoped>
.shop { border-radius: var(--radius); overflow: clip; }
.inner { height: 100%; display: flex; flex-direction: column; container-type: inline-size; }
.brand { padding: 0.85rem clamp(1rem, 3vw, 1.75rem); background: var(--kt-brand); color: var(--kt-on-brand); font: var(--kt-weight) calc(1.5rem * var(--kt-scale))/1.1 var(--kt-head); transition: background 0.25s, color 0.25s; }
form { flex: 1; display: flex; flex-direction: column; gap: var(--kt-gap); padding: 1rem clamp(1rem, 3vw, 1.75rem) 1.25rem; }
.title { font: var(--kt-weight) calc(clamp(1.5rem, 5.6cqi, 2rem) * var(--kt-scale))/1.15 var(--kt-head); text-wrap: balance; }
.title:focus { outline: none; }
.problems { padding: 0.8rem 1rem; border: 3px solid var(--kt-error); border-radius: min(var(--kt-round), 16px); }
.problems li a { display: inline-flex; align-items: center; min-height: var(--kt-size); color: var(--kt-error); text-decoration: underline; text-underline-offset: 0.2em; font-weight: 600; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--kt-gap) 1rem; align-items: end; }
fieldset { border: 0; padding: 0; min-width: 0; display: grid; gap: 0.5rem; } legend { font-weight: 600; margin-bottom: 0.3rem; }
.review { display: grid; gap: 0.75rem; } .review > div { display: grid; grid-template-columns: 5rem minmax(0, 1fr) auto; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 1.5px solid var(--kt-border); overflow-wrap: anywhere; }
.review dt { font-weight: 600; }
.link { min-height: var(--kt-size); min-width: var(--kt-size); color: var(--kt-link); font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }
.sum { margin-top: auto; }
.actions { display: flex; gap: 0.75rem; } .main { flex: 1; }
/* Keep the focused control clear of the header, and of the controls bar on a phone */
.shop :deep(:is([data-target], .title, .problems)) { scroll-margin-block: 6rem; }
@container (max-width: 380px) { .two { grid-template-columns: minmax(0, 1fr); } }

/* Wireframe view: a blueprint. The hatching is the spacing token, and the number is the control height. */
:root[data-wireframe] form { background: repeating-linear-gradient(135deg, #1b1b1b26 0 1.5px, #fff 1.5px 8px); }
:root[data-wireframe] form > :not(.actions) { background: #fff; outline: 1px dashed #8d8d8d; }
:root[data-wireframe] .main { position: relative; counter-reset: h var(--kt-px); }
:root[data-wireframe] .main::after { content: counter(h) ' px high'; position: absolute; right: 0.75rem; top: 50%; translate: 0 -50%; font: 600 0.875rem/1 var(--body); }
</style>
