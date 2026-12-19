// Run with: node --test tests/draft.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { draftEnding, draftMessages, draftRead, draftText, type DraftLine } from '../app/utils/draft.ts'

const all = draftMessages.flatMap((m) => (['careless', 'careful'] as const).flatMap((mode) => m[mode].map((v) => ({ m, mode, v }))))
const norm = (l: DraftLine[]) => l.map((x) => ({ ...x, p: !!x.p }))

test('opening and closing the editor without typing changes nothing', () => {
  for (const { v } of all) assert.deepEqual(norm(draftRead(draftText(v.lines), v.lines)), norm(v.lines))
})
test('every source that is named exists', () => {
  for (const { m, v } of all) for (const l of v.lines) {
    for (const id of [l.source, l.flag?.source, ...(l.flag?.safer ?? []).map((s) => s.source)]) if (id) assert.ok(m.sources.some((s) => s.id === id), `${m.id}: ${id}`)
  }
})
test('careful mode flags every risky sentence, and each flag has a way out', () => {
  for (const { m, mode, v } of all) for (const l of v.lines) {
    if (mode === 'careful') assert.equal(!!l.risky, !!l.flag, `${m.id}: ${l.text}`)
    if (l.flag) assert.ok(l.flag.safer || l.flag.todo)
    if (l.risky) assert.ok(m.trouble)
  }
})
test('a careful draft never says Sure while something is flagged', () => {
  for (const { mode, v } of all) if (mode === 'careful') assert.equal(v.sure === 'sure', !v.lines.some((l) => l.flag))
})
test('only changed sentences become yours', () => {
  const v = draftMessages[2]!.careful[0]!
  const out = draftRead(draftText(v.lines).replace('You’ll get a full refund of €89.', 'I can offer store credit. Is that okay?'), v.lines)
  assert.deepEqual(out.map((l) => l.by ?? 'ai'), ['ai', 'ai', 'you', 'you', 'ai'])
  assert.equal(draftEnding(out, {}), 'yours')
})
test('endings', () => {
  const [bulb, , refund, address] = draftMessages as [any, any, any, any]
  assert.equal(draftEnding(bulb.careless[0].lines, {}), 'fine')
  assert.equal(draftEnding(refund.careless[0].lines, {}), 'trouble')
  const risky = address.careful[0].lines[1].text
  assert.equal(draftEnding(address.careful[0].lines, { [risky]: 'kept' }), 'trouble')
  assert.equal(draftEnding(address.careful[0].lines, { [risky]: 'done' }), 'fine')
})
test('odd input: empty, only spaces, no full stop', () => {
  assert.deepEqual(draftRead('', []), [])
  assert.deepEqual(draftRead('  \n ', []), [])
  assert.deepEqual(draftRead('no full stop', []).map((l) => l.text), ['no full stop'])
})
