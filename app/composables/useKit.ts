import type { InjectionKey } from 'vue'
import { brands, fixFor, fonts, isHex, runChecks, strongest, tokenFile, tokensOf, type Brand, type Theme } from '~/utils/kit'

// Three ways to go wrong, all of them common
const mistakes: Partial<Theme>[] = [
  { brand: '#ffd400', onButton: 'white', page: 'white' },
  { size: 20 },
  { brand: '#ffb3c7', onButton: 'white', page: 'warm' },
]

/** One theme, shared by every part of the page. Nothing is stored or sent. */
function createKit() {
  const { wireframe } = useLook()
  const brandId = ref(brands[0]!.id)
  const theme = ref<Theme>({ ...brands[0]!.theme, fixed: {} })
  const brand = computed<Brand>(() => brands.find((b) => b.id === brandId.value)!)
  const said = ref('')
  /** The smallest control measured on screen. Until then the size token stands in for it. */
  const measured = ref<number>()

  const tokens = computed(() => tokensOf(theme.value))
  const checks = computed(() => runChecks(theme.value, measured.value))
  const problems = computed(() => checks.value.filter((c) => c.state === 'fail'))
  const advice = computed(() => checks.value.filter((c) => c.state === 'advice'))
  const passing = computed(() => checks.value.length - problems.value.length)
  /** How far the bubble drifts: 0 is level, 1 is the end of the tube. */
  const lean = computed(() => (problems.value.length ? Math.min(1, 0.5 + problems.value.length * 0.12) : advice.value.length ? 0.2 : 0))

  const vars = computed(() => {
    const t = tokens.value
    const grey = wireframe.value
    const f = fonts[theme.value.font]
    const c = grey
      ? { brand: '#e6e6e6', 'on-brand': '#1b1b1b', button: '#1b1b1b', 'on-button': '#ffffff', link: '#1b1b1b', selected: '#1b1b1b', 'on-selected': '#ffffff', focus: '#1b1b1b', page: '#ffffff', raised: '#f3f3f3', ink: '#1b1b1b', soft: '#4a4a4a', border: '#1b1b1b', error: '#1b1b1b' }
      : { brand: t.brand, 'on-brand': t.onBrand, button: t.button, 'on-button': t.onButton, link: t.link, selected: t.selected, 'on-selected': t.onSelected, focus: t.focus, page: t.page, raised: t.raised, ink: t.ink, soft: t.soft, border: t.border, error: t.error }
    return {
      ...Object.fromEntries(Object.entries(c).map(([k, v]) => [`--kt-${k}`, v])),
      '--kt-round': `${t.round}px`, '--kt-size': `${t.size}px`, '--kt-gap': `${t.gap}px`, '--kt-px': String(t.size), '--kt-gap-px': String(t.gap),
      '--kt-head': `'${f.head}', sans-serif`, '--kt-text': `'${f.text}', sans-serif`,
      '--kt-weight': String(f.weight), '--kt-scale': String(f.scale),
    }
  })

  let wanted: Theme['font'] = theme.value.font
  /** Change anything. A new colour starts clean, because old fixes belonged to the old colour. */
  function set(patch: Partial<Theme>) {
    const { font, ...rest } = patch
    const colour = 'brand' in rest || 'onButton' in rest || 'page' in rest
    theme.value = { ...theme.value, ...(colour ? { fixed: {} } : {}), ...rest }
    said.value = ''
    if (font) setFont(font)
  }
  /** Fetch the font first, so words don't jump twice. */
  async function setFont(font: Theme['font']) {
    wanted = font
    const f = fonts[font]
    await Promise.race([
      Promise.all([document.fonts.load(`${f.weight} 1rem '${f.head}'`), document.fonts.load(`1rem '${f.text}'`)]).catch(() => {}),
      new Promise((r) => setTimeout(r, 700)),
    ])
    if (wanted === font) theme.value = { ...theme.value, font }
  }
  function setBrand(id: string) {
    brandId.value = id
    set({ ...brand.value.theme, fixed: {} })
  }
  function setHex(v: string) {
    const hex = v.trim().replace(/^#?/, '#').toLowerCase()
    if (isHex(hex)) set({ brand: hex })
    return isHex(hex)
  }

  function fix(id: string) {
    const f = fixFor(theme.value, id)
    if (!f) return
    theme.value = { ...theme.value, ...f.patch }
    said.value = f.said
  }
  function fixAll() {
    const n = problems.value.length
    for (const c of problems.value) fix(c.id)
    said.value = `${n} ${n === 1 ? 'thing' : 'things'} fixed. The brand colour itself didn’t change.`
  }
  /** Often the kinder fix: keep the colour and change the words on it. */
  const otherWords = computed(() => {
    const t = theme.value
    const other = t.onButton === 'white' ? 'black' : 'white'
    const works = strongest(tokens.value.button) === (other === 'white' ? '#ffffff' : '#000000')
    return checks.value.find((c) => c.id === 'button')!.state === 'fail' && works ? other : null
  })
  function swapWords() {
    const to = otherWords.value
    if (!to) return
    theme.value = { ...theme.value, onButton: to }
    said.value = `Button text is now ${to}, and the colour stays.`
  }

  let next = 0
  function breakIt() {
    set(mistakes[next++ % mistakes.length]!)
  }

  function download() {
    const name = `one-kit-${brand.value.id}`
    const url = URL.createObjectURL(new Blob([JSON.stringify(tokenFile(theme.value, name), null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `${name}.tokens.json` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    said.value = 'Your tokens are downloaded.'
  }

  return { theme, brand, brandId, tokens, checks, problems, advice, passing, lean, vars, said, measured, otherWords, set, setBrand, setHex, fix, fixAll, swapWords, breakIt, download }
}

export type Kit = ReturnType<typeof createKit>
const key: InjectionKey<Kit> = Symbol('kit')
export function provideKit() {
  const k = createKit()
  provide(key, k)
  return k
}
export const useKit = () => inject(key)!
