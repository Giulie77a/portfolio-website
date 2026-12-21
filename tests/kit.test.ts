// Run with: node --test tests/kit.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { brands, closestPassing, contrast, difference, fixFor, isHex, luminance, pages, ratioText, runChecks, strongest, tokenFile, tokensOf, type Theme } from '../app/utils/kit.ts'

const near = (a: number, b: number, e = 0.005) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`)
// A spread of colours that covers the whole range, with black and white included
const steps = ['00', '33', '66', '99', 'cc', 'ff']
const all = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))

test('black on white is 21, a colour on itself is 1, order does not matter', () => {
  near(contrast('#000000', '#ffffff'), 21)
  assert.equal(luminance('#ffffff'), 1)
  assert.equal(luminance('#000000'), 0)
  for (const c of all) assert.equal(contrast(c, c), 1)
  assert.equal(contrast('#ffcc00', '#003366'), contrast('#003366', '#ffcc00'))
})
test('known values: #767676 just passes on white, #777777 just fails', () => {
  near(contrast('#767676', '#ffffff'), 4.54)
  near(contrast('#777777', '#ffffff'), 4.48)
  near(contrast('#ff0000', '#ffffff'), 4.0)
})
test('numbers are rounded down, so a fail never looks like a pass', () => {
  assert.equal(ratioText(4.4999), '4.4:1')
  assert.equal(ratioText(4.5), '4.5:1')
  assert.equal(ratioText(21), '21.0:1')
})
test('black or white always reads on any colour', () => {
  for (const c of all) assert.ok(contrast(strongest(c), c) >= 4.5, c)
})
test('Fix it always passes: 216 colours against 5 others, both thresholds', () => {
  for (const c of all) for (const other of ['#ffffff', '#000000', '#767676', pages.warm.page, pages.dark.page]) for (const need of [3, 4.5]) {
    const out = closestPassing(c, other, need)
    assert.ok(isHex(out) && contrast(out, other) >= need, `${c} on ${other} gave ${out}`)
  }
})
test('Fix it leaves a colour that already passes alone', () => {
  assert.equal(closestPassing('#003366', '#ffffff', 4.5), '#003366')
  assert.equal(closestPassing('#000000', '#ffffff', 4.5), '#000000')
})
test('Fix it with the same colour twice, white on white and black on black', () => {
  for (const c of ['#ffffff', '#000000', '#808080', '#ffd400']) assert.ok(contrast(closestPassing(c, c, 4.5), c) >= 4.5)
})
test('Fix it is close: only just over the limit, and nearer than plain black', () => {
  for (const c of ['#ffd400', '#ff5a5f', '#7ad7f0', '#c4f000']) {
    const out = closestPassing(c, '#ffffff', 4.5)
    assert.ok(contrast(out, '#ffffff') < 4.7, `${c} went too far: ${out}`)
    assert.ok(difference(c, out) < difference(c, '#000000'))
  }
})
test('the three brands arrive with every check passing', () => {
  for (const b of brands) assert.deepEqual(runChecks(b.theme).filter((c) => c.state !== 'pass').map((c) => `${b.id} ${c.id}`), [])
})
test('every failure can be fixed, for any brand colour on any page', () => {
  for (const brand of all) for (const page of ['white', 'warm', 'dark'] as const) for (const onButton of ['white', 'black'] as const) {
    let t: Theme = { brand, page, onButton, font: 'plain', round: 0, size: 18, fixed: {} }
    for (const c of runChecks(t).filter((x) => x.state === 'fail')) {
      const f = fixFor(t, c.id)
      assert.ok(f, `${c.id} fails for ${brand} on ${page} and has no fix`)
      t = { ...t, ...f.patch }
    }
    assert.deepEqual(runChecks(t).filter((x) => x.state !== 'pass').map((x) => x.id), [])
    assert.equal(t.brand, brand)
  }
})
test('buttons: the words change first, and keeping the words moves the colour instead', () => {
  const t: Theme = { ...brands[0]!.theme, brand: '#ffd400', onButton: 'white' }
  assert.deepEqual(fixFor(t, 'button')!.patch, { onButton: 'black' })
  const kept = fixFor(t, 'button', true)!
  assert.ok(contrast(kept.to!, '#ffffff') >= 4.5)
  assert.equal(kept.patch.onButton, undefined)
})
test('no single colour can carry white words and be a link on the dark page', () => {
  for (const c of all) assert.ok(!(contrast(c, '#ffffff') >= 4.5 && contrast(c, pages.dark.page) >= 4.5), c)
  // Not only for the samples: the lightest colour under white text is still too dark for the page
  assert.ok(1.05 / 4.5 - 0.05 < 4.5 * (luminance(pages.dark.page) + 0.05) - 0.05)
})
test('size: 23 fails, 24 is allowed, 44 is comfortable', () => {
  const at = (size: number) => runChecks({ ...brands[0]!.theme, size }).find((c) => c.id === 'size')!.state
  assert.deepEqual([23, 24, 43, 44].map(at), ['fail', 'advice', 'advice', 'pass'])
})
test('one change reaches every component, and a fixed token stops following the brand', () => {
  const t = tokensOf({ ...brands[0]!.theme, brand: '#112233' })
  assert.deepEqual([t.button, t.link, t.selected, t.focus], Array(4).fill('#112233'))
  const f = tokensOf({ ...brands[0]!.theme, brand: '#112233', fixed: { link: '#445566' } })
  assert.deepEqual([f.button, f.link], ['#112233', '#445566'])
})
test('the token file: one set, every token has a value and a type, links point at real tokens', () => {
  const file = tokenFile({ ...brands[1]!.theme, fixed: { button: '#556600' } }, 'one-kit')
  assert.deepEqual(Object.keys(file), ['one-kit'])
  const set = file['one-kit']!
  const seen: string[] = []
  const walk = (o: Record<string, any>, path: string[]) => {
    if ('$value' in o) { assert.ok(o.$type); seen.push(path.join('.')); return }
    for (const k in o) walk(o[k], [...path, k])
  }
  walk(set, [])
  for (const m of JSON.stringify(set).matchAll(/\{([a-z.-]+)\}/g)) assert.ok(seen.includes(m[1]!), m[1])
  assert.equal(set.colour.button.$value, '#556600')
  assert.equal(set.colour.link.$value, '{colour.brand}')
})
