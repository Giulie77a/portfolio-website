import type { DraftEnding, DraftFix, DraftLine, DraftMode } from '~/utils/draft'

interface Snapshot { v: number; lines: DraftLine[]; fixes: Record<string, DraftFix> }
export interface DraftTask extends Snapshot {
  phase: 'ready' | 'generating' | 'editing' | 'sent'
  before?: Snapshot
  /** Careful replies wait here until the agent moves on, so undo has no countdown */
  held: boolean
  undone: boolean
  bySelf: boolean
  ending?: DraftEnding
}

/** One inbox with its own memory. The hero and the shift each create one. */
export function useDraft(start: DraftMode, firstId: string) {
  const mode = ref<DraftMode>(start)
  const openId = ref(firstId)
  const said = ref('')
  const fresh = (m: DraftMode, id: string): DraftTask => ({
    v: 0, lines: draftMessages.find((x) => x.id === id)![m][0]!.lines.map((l) => ({ ...l })), fixes: {},
    phase: 'ready', held: false, undone: false, bySelf: false,
  })
  const all = (m: DraftMode) => Object.fromEntries(draftMessages.map((x) => [x.id, fresh(m, x.id)])) as Record<string, DraftTask>
  const tasks = reactive({ careless: all('careless'), careful: all('careful') })

  const message = computed(() => draftMessages.find((m) => m.id === openId.value)!)
  const task = computed(() => tasks[mode.value][openId.value]!)
  const version = computed(() => message.value[mode.value][task.value.v]!)
  const careful = computed(() => mode.value === 'careful')
  const flags = computed(() => (careful.value ? task.value.lines.filter((l) => l.flag) : []))
  const open = computed(() => flags.value.filter((l) => !task.value.fixes[l.text]))
  const edited = computed(() => task.value.lines.some((l) => l.by === 'you'))
  const next = computed(() => {
    const at = draftMessages.findIndex((m) => m.id === openId.value)
    return [...draftMessages.slice(at + 1), ...draftMessages.slice(0, at)].find((m) => tasks[mode.value][m.id]!.phase !== 'sent')
  })
  const handled = (m: DraftMode) => draftMessages.filter((x) => tasks[m][x.id]!.phase === 'sent').length
  const wrong = (m: DraftMode) => draftMessages.filter((x) => tasks[m][x.id]!.ending === 'trouble')

  let timer: ReturnType<typeof setTimeout> | undefined
  const snap = (t: DraftTask): Snapshot => ({ v: t.v, lines: t.lines.map((l) => ({ ...l })), fixes: { ...t.fixes } })

  function release() { for (const t of Object.values(tasks.careful)) t.held = false }
  function show(id: string) {
    if (id === openId.value) return
    release()
    openId.value = id
  }
  function setMode(m: DraftMode) {
    if (m === mode.value) return
    mode.value = m
    said.value = m === 'careful' ? 'Careful mode. The draft now shows its sources and what to check.' : 'Careless mode. The sources and warnings are gone.'
  }
  function redraft() {
    const t = task.value
    if (t.phase !== 'ready') return
    const m = message.value
    const w = mode.value
    if (w === 'careful') t.before = snap(t)
    t.phase = 'generating'
    t.undone = false
    said.value = 'Writing a new draft.'
    clearTimeout(timer)
    timer = setTimeout(() => {
      t.v = (t.v + 1) % m[w].length
      t.lines = m[w][t.v]!.lines.map((l) => ({ ...l }))
      t.fixes = {}
      t.phase = 'ready'
      // Careless mode doesn't mention that your edits are gone. That's the point.
      said.value = w === 'careful' ? `New draft ready. ${draftSure[m.careful[t.v]!.sure]}. Your last version is kept.` : 'New draft ready.'
    }, 1400)
  }
  /** Leaving the page mid-draft must not leave a draft stuck halfway */
  onUnmounted(() => clearTimeout(timer))

  function edit() { if (task.value.phase === 'ready') task.value.phase = 'editing' }
  function save(text: string) {
    const t = task.value
    if (t.phase !== 'editing') return
    t.phase = 'ready'
    if (text.trim() === draftText(t.lines).trim()) { said.value = 'Nothing changed.'; return }
    if (careful.value) t.before = snap(t)
    t.lines = draftRead(text, t.lines)
    t.undone = false
    const n = t.lines.filter((l) => l.by === 'you').length
    said.value = careful.value ? `Saved. ${n} ${n === 1 ? 'sentence is' : 'sentences are'} yours now.` : 'Saved.'
  }
  function fix(line: DraftLine, how: DraftFix) {
    const t = task.value
    t.before = snap(t)
    if (how === 'safer' && line.flag?.safer) {
      const at = t.lines.indexOf(line)
      t.lines.splice(at, 1, ...line.flag.safer.map((s, i) => ({ ...s, p: i ? s.p : line.p })))
      said.value = 'Replaced with the safer wording.'
    } else {
      t.fixes[line.text] = how
      said.value = how === 'done' ? line.flag!.done! : 'Kept. It’s your call.'
    }
  }
  function back() {
    const t = task.value
    if (!t.before) return
    Object.assign(t, t.before, { before: undefined })
    said.value = 'Went back to your last version.'
  }
  function send(bySelf = false) {
    const t = task.value
    if (t.phase !== 'ready' || open.value.length || !t.lines.length) return false
    t.phase = 'sent'
    t.bySelf = bySelf
    t.undone = false
    t.held = careful.value
    t.ending = draftEnding(t.lines, t.fixes)
    said.value = t.held ? 'On hold. It leaves when you open the next message.' : bySelf ? 'The AI sent this reply by itself.' : 'Sent.'
    return true
  }
  function undo() {
    const t = task.value
    if (!t.held) return
    Object.assign(t, { phase: 'ready', held: false, undone: true, ending: undefined })
    said.value = 'Undone. Nothing reached the customer.'
  }
  function restart(m: DraftMode) {
    tasks[m] = all(m)
    mode.value = m
    openId.value = draftMessages[0]!.id
    said.value = 'New shift. Five messages are waiting.'
  }
  return { mode, openId, said, tasks, message, task, version, careful, flags, open, edited, next, handled, wrong, show, setMode, redraft, edit, save, fix, back, send, undo, restart, release }
}
export type DraftState = ReturnType<typeof useDraft>
