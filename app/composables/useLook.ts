export const flavours = [
  { id: 'pistachio', label: 'Pistachio', tint: '#CDE59B', pop: '#CF1B59' },
  { id: 'blueberry', label: 'Blueberry', tint: '#BCD0FF', pop: '#3A2BD9' },
  { id: 'mango', label: 'Mango', tint: '#FFC94A', pop: '#0B6B4C' },
] as const

export type Flavour = (typeof flavours)[number]['id']

/** The two site-wide switches: colour flavour, and wireframe vs final. */
export function useLook() {
  const flavour = useState<Flavour>('flavour', () => 'pistachio')
  const wireframe = useState('wireframe', () => false)

  function setFlavour(id: Flavour) {
    flavour.value = id
    document.documentElement.dataset.flavour = id
    try { localStorage.setItem('flavour', id) } catch { /* private mode */ }
  }

  function setWireframe(on: boolean) {
    wireframe.value = on
    document.documentElement.toggleAttribute('data-wireframe', on)
  }

  /** Match state to whatever the inline head script restored. */
  function syncLook() {
    const saved = document.documentElement.dataset.flavour
    const match = flavours.find((f) => f.id === saved)
    if (match) flavour.value = match.id
  }

  return { flavour, wireframe, setFlavour, setWireframe, syncLook }
}
