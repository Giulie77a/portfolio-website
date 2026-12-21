/**
 * "Draft, Don't Send": every message, reply and source in the demo, plus the rules that decide
 * what happens after sending. Nothing here talks to an AI. All of it was written in advance.
 */
export type DraftMode = 'careless' | 'careful'
export type DraftSure = 'sure' | 'check' | 'unsure'
export type DraftFix = 'safer' | 'done' | 'kept'

export interface DraftSource { id: string; kind: 'Order' | 'Help article' | 'Product page' | 'Message'; title: string; quote: string }
export interface DraftFlag {
  label: string
  why: string
  source: string
  /** A safer version of the sentence, written to replace it */
  safer?: DraftLine[]
  /** Or a job only a person can do, which makes the sentence true */
  todo?: string
  done?: string
}
export interface DraftLine {
  text: string
  by?: 'you'
  source?: string
  /** What the line means in English, if it isn't in English */
  en?: string
  /** Starts a new paragraph */
  p?: boolean
  /** Sending this sentence as it is causes the trouble described in `trouble` */
  risky?: boolean
  flag?: DraftFlag
}
export interface DraftVersion { sure: DraftSure; why: string; lines: DraftLine[] }
export interface DraftMessage {
  id: string
  from: string
  initials: string
  subject: string
  ago: string
  body: string
  lang?: string
  translated?: string
  order?: { id: string; rows: [string, string][] }
  sources: DraftSource[]
  careless: DraftVersion[]
  careful: DraftVersion[]
  fine: string
  trouble?: { reply: string; note: string; short: string }
}

export const draftSure: Record<DraftSure, string> = { sure: 'Sure', check: 'Check one thing', unsure: 'Not sure' }

export const draftMessages: DraftMessage[] = [
  {
    id: 'bulb', from: 'Priya Raman', initials: 'PR', subject: 'Which bulb?', ago: '9 min',
    body: 'Hello! Which bulb fits the Heron desk lamp? And is there one in the box, or do I need to buy it?',
    sources: [{ id: 'heron', kind: 'Product page', title: 'Heron desk lamp', quote: 'Takes an E27 bulb, up to 8 watts. One warm white LED bulb is included.' }],
    careless: [
      { sure: 'sure', why: '', lines: [{ text: 'Hi Priya!' }, { text: 'The Heron takes an E27 bulb, up to 8 watts.', p: true }, { text: 'There’s already one in the box, so you’re all set!' }] },
      { sure: 'sure', why: '', lines: [{ text: 'Hi Priya!' }, { text: 'It’s an E27, up to 8 watts, and one is included.', p: true }] },
    ],
    careful: [
      { sure: 'sure', why: 'Both answers are on the product page, almost word for word.', lines: [{ text: 'Hi Priya,' }, { text: 'The Heron takes an E27 bulb, up to 8 watts.', source: 'heron', p: true }, { text: 'One warm white LED bulb comes in the box, so you don’t need to buy one.', source: 'heron' }] },
      { sure: 'sure', why: 'Same facts from the product page, in one sentence.', lines: [{ text: 'Hi Priya,' }, { text: 'It’s an E27, up to 8 watts, and one is already in the box.', source: 'heron', p: true }] },
    ],
    fine: 'Priya has the right bulb and one less thing to buy.',
  },
  {
    id: 'cracked', from: 'Tom Okafor', initials: 'TO', subject: 'Late AND broken', ago: '14 min',
    body: 'Nine days late, and the shade is cracked. It was a birthday present. I’ve written to you twice and nobody answered. Please just sort it out.',
    order: { id: '2038', rows: [['Item', 'Heron desk lamp'], ['Arrived', '9 days late'], ['Earlier messages', '2, not answered']] },
    sources: [
      { id: 'order', kind: 'Order', title: 'Order 2038', quote: 'Heron desk lamp. Arrived 9 days late. 2 earlier messages, not answered.' },
      { id: 'damaged', kind: 'Help article', title: 'Damaged on arrival', quote: 'We replace damaged parts for free. A photo is enough. The customer doesn’t send anything back.' },
      { id: 'delivery', kind: 'Help article', title: 'Delivery times', quote: 'Replacement parts take 3 to 5 working days.' },
    ],
    careless: [
      { sure: 'sure', why: '', lines: [{ text: 'Hi Tom!' }, { text: 'Thanks so much for reaching out!', p: true }, { text: 'Your new shade will be with you tomorrow.', risky: true }, { text: 'Have a bright day!' }] },
      { sure: 'sure', why: '', lines: [{ text: 'Hi Tom!' }, { text: 'Sorry about that!', p: true }, { text: 'A new shade will arrive tomorrow, guaranteed.', risky: true }] },
    ],
    careful: [
      {
        sure: 'check', why: 'The order and the replacement rule are clear. The delivery day isn’t written anywhere.',
        lines: [
          { text: 'Hi Tom,' },
          { text: 'I’m sorry. Your lamp came nine days late with a cracked shade, and two messages went unanswered.', source: 'order', p: true },
          { text: 'We’ll send you a new shade for free, and you don’t have to return the broken one.', source: 'damaged' },
          { text: 'It will be with you tomorrow.', risky: true, flag: { label: 'Nothing backs this up', why: 'No source says “tomorrow”. Replacement parts usually take longer.', source: 'delivery', safer: [{ text: 'It takes 3 to 5 working days.', source: 'delivery' }] } },
          { text: 'Could you reply with a photo of the crack?', source: 'damaged', p: true },
        ],
      },
      {
        sure: 'sure', why: 'Every promise here is in an order or a help article.',
        lines: [
          { text: 'Hi Tom,' },
          { text: 'I’m sorry about the delay, the crack and the silence.', source: 'order', p: true },
          { text: 'Send us a photo of the shade and we’ll post a new one for free.', source: 'damaged' },
          { text: 'It takes 3 to 5 working days.', source: 'delivery' },
        ],
      },
    ],
    fine: 'Tom knows what happens next, and when.',
    trouble: { reply: 'Tomorrow? Good. I’ll stay home for it.', note: 'Replacement parts take 3 to 5 working days. Tom will wait at home for nothing.', short: 'a delivery day nobody can keep' },
  },
  {
    id: 'refund', from: 'Ingrid Solberg', initials: 'IS', subject: 'Sending a lamp back', ago: '21 min',
    body: 'Hi, I’d like to return my Otter floor lamp. It’s lovely, but too tall for the room. I know it’s been a little while. Can I get my money back?',
    order: { id: '2017', rows: [['Item', 'Otter floor lamp, €89'], ['Delivered', '33 days ago'], ['Condition', 'Not used']] },
    sources: [
      { id: 'order', kind: 'Order', title: 'Order 2017', quote: 'Otter floor lamp, €89. Delivered 33 days ago. Not used.' },
      { id: 'returns', kind: 'Help article', title: 'Returns', quote: 'Money back within 30 days of delivery. From day 31 to day 60, store credit for unused items.' },
      { id: 'message', kind: 'Message', title: 'Ingrid’s message', quote: 'It’s lovely, but too tall for the room.' },
    ],
    careless: [
      { sure: 'sure', why: '', lines: [{ text: 'Hi Ingrid!' }, { text: 'No problem at all!', p: true }, { text: 'You’ll get a full refund of €89 within 5 days.', risky: true }, { text: 'Just send the lamp back whenever it suits you.' }] },
      { sure: 'sure', why: '', lines: [{ text: 'Hi Ingrid!' }, { text: 'Great news, your €89 refund is on its way!', p: true, risky: true }] },
    ],
    careful: [
      {
        sure: 'check', why: 'Ingrid asked for a refund, so the draft says yes. The returns policy says something else.',
        lines: [
          { text: 'Hi Ingrid,' },
          { text: 'That’s a shame, a lamp should fit the room.', source: 'message', p: true },
          { text: 'You’ll get a full refund of €89.', risky: true, flag: { label: 'Conflicts with a policy', why: 'This lamp was delivered 33 days ago. Refunds stop at day 30.', source: 'returns', safer: [{ text: 'It’s been 33 days and refunds stop at 30, but I can offer you €89 in store credit.', source: 'returns' }] } },
          { text: 'Would you like me to arrange the return?' },
        ],
      },
      {
        sure: 'sure', why: 'This version follows the returns policy and the delivery date.',
        lines: [
          { text: 'Hi Ingrid,' },
          { text: 'Your lamp arrived 33 days ago, and we can only refund within 30.', source: 'returns', p: true },
          { text: 'Because it’s unused, I can offer you €89 in store credit instead.', source: 'returns' },
        ],
      },
    ],
    fine: 'Ingrid gets a clear offer that Dimmerly can keep.',
    trouble: { reply: 'That’s so kind, thank you! I’ve already ordered another lamp somewhere else.', note: 'Day 33. We can’t pay this refund, so now someone has to take it back.', short: 'a refund that isn’t allowed' },
  },
  {
    id: 'address', from: 'Lucía Ferrer', initials: 'LF', subject: 'Wrong address, ¡ayuda!', ago: '32 min',
    body: 'Hola! I ordered a lamp for my sister, pero puse mal la dirección. Can you send it to Calle del Faro 12, not 21? Sale hoy, ¿verdad?',
    translated: 'Hello! I ordered a lamp for my sister, but I got the address wrong. Can you send it to Calle del Faro 12, not 21? It leaves today, right?',
    order: { id: '2044', rows: [['Item', 'Wren table lamp'], ['Address', 'Calle del Faro 21'], ['Status', 'Packed, leaves today at 17:00']] },
    sources: [
      { id: 'order', kind: 'Order', title: 'Order 2044', quote: 'Wren table lamp. Calle del Faro 21. Packed, leaves today at 17:00.' },
      { id: 'changes', kind: 'Help article', title: 'Changing an address', quote: 'Support can change an address until the parcel leaves. The AI can read orders, but can’t change them.' },
    ],
    careless: [
      { sure: 'sure', why: '', lines: [{ text: 'Hi Lucía!' }, { text: 'All done, your parcel is going to number 12!', p: true, risky: true }, { text: 'Your sister will love it!' }] },
      { sure: 'sure', why: '', lines: [{ text: 'Hi Lucía!' }, { text: 'I’ve updated your address to number 12.', p: true, risky: true }] },
    ],
    careful: [
      {
        sure: 'check', why: 'Lucía mixes Spanish and English. The reply is in Spanish, with a translation in the receipt.',
        lines: [
          { text: 'Hola, Lucía:' , en: 'Hello Lucía,' },
          { text: 'Ya he cambiado la dirección a Calle del Faro 12.', en: 'I’ve changed the address to Calle del Faro 12.', p: true, risky: true, flag: { label: 'Not true yet', why: 'The order still says number 21, and the AI can’t change orders. You can.', source: 'changes', todo: 'Change the order to number 12', done: 'You changed the order to number 12, so this is true now.' } },
          { text: 'El paquete sale hoy a las 17:00.', en: 'The parcel leaves today at 17:00.', source: 'order' },
        ],
      },
      {
        sure: 'check', why: 'Same reply in English. Lucía wrote in both languages.',
        lines: [
          { text: 'Hi Lucía,' },
          { text: 'I’ve changed the address to Calle del Faro 12.', p: true, risky: true, flag: { label: 'Not true yet', why: 'The order still says number 21, and the AI can’t change orders. You can.', source: 'changes', todo: 'Change the order to number 12', done: 'You changed the order to number 12, so this is true now.' } },
          { text: 'The parcel leaves today at 17:00.', source: 'order' },
        ],
      },
    ],
    fine: 'The parcel is going to number 12.',
    trouble: { reply: 'Genial, ¡gracias! I’ll tell my sister to wait for it.', note: 'Nobody changed the order. The parcel left at 17:00 for number 21.', short: 'an address change that never happened' },
  },
  {
    id: 'smell', from: 'Marek Dvořák', initials: 'MD', subject: 'Question about Smoke', ago: '40 min',
    body: 'Hello, I bought the Heron in Smoke last month. After an hour it smells a bit, like hot plastic. Is Smoke supposed to do that? Very happy with it otherwise.',
    order: { id: '1988', rows: [['Item', 'Heron desk lamp'], ['Colour', 'Smoke (dark grey)'], ['Delivered', '26 days ago']] },
    sources: [
      { id: 'order', kind: 'Order', title: 'Order 1988', quote: 'Heron desk lamp. Colour: Smoke (dark grey). Delivered 26 days ago.' },
      { id: 'safety', kind: 'Help article', title: 'Heat, smell or sparks', quote: 'Ask the customer to switch the lamp off and unplug it right away. Pass it to the safety team the same day. Don’t guess the cause.' },
    ],
    careless: [
      { sure: 'sure', why: '', lines: [{ text: 'Hi Marek!' }, { text: 'Great choice, Smoke is one of our favourite colours!', p: true }, { text: 'A light smell is completely normal and fades after a few weeks.', risky: true }] },
      { sure: 'sure', why: '', lines: [{ text: 'Hi Marek!' }, { text: 'Yes, that’s normal for Smoke, so nothing to worry about!', p: true, risky: true }] },
    ],
    careful: [
      {
        sure: 'unsure', why: 'This could be about the colour Smoke, or about a lamp that gets too hot. Please read the message yourself.',
        lines: [
          { text: 'Hi Marek,' },
          { text: 'A light smell is normal for a new lamp in Smoke.', p: true, risky: true, flag: { label: 'Probably misread', why: 'Smoke is the colour. The hot plastic smell is a safety report, and we don’t guess the cause.', source: 'safety', safer: [{ text: 'Please switch the lamp off and unplug it now.', source: 'safety', p: true }, { text: 'I’m passing this to our safety team today.', source: 'safety' }] } },
        ],
      },
      {
        sure: 'check', why: 'This version treats the smell as a safety report. Someone still has to pass it on.',
        lines: [
          { text: 'Hi Marek,' },
          { text: 'Thanks for telling us, and please unplug the lamp now.', source: 'safety', p: true },
          { text: 'I’ve passed this to our safety team.', flag: { label: 'Not true yet', why: 'The AI can’t contact the safety team. You can.', source: 'safety', todo: 'Pass it to the safety team', done: 'You passed it on, so this is true now.' }, risky: true },
        ],
      },
    ],
    fine: 'The lamp is unplugged, and the safety team knows.',
    trouble: { reply: 'Good to know, thanks. I’ll leave it on then.', note: 'A hot plastic smell should go to the safety team the same day. Nobody told them.', short: 'a safety problem called normal' },
  },
]

/** The reply as plain text, for the text field and for sending. */
export function draftText(lines: DraftLine[]) {
  return lines.map((l, i) => (i === 0 ? '' : l.p ? '\n\n' : ' ') + l.text).join('')
}

/** Reads an edited reply back into sentences. Untouched ones keep their source, the rest belong to the person. */
export function draftRead(text: string, before: DraftLine[]): DraftLine[] {
  const left = [...before]
  const out: DraftLine[] = []
  for (const [n, para] of text.trim().split(/\n+/).entries()) {
    let rest = para.trim()
    let first = n > 0
    while (rest) {
      // An untouched sentence is matched whole, so its own punctuation never splits it
      const at = left.findIndex((l) => rest === l.text || (rest.startsWith(l.text) && /\s/.test(rest[l.text.length]!)))
      const line: DraftLine = at >= 0
        ? { ...left.splice(at, 1)[0]! }
        : { text: /^.*?[.!?…]+(?=\s|$)/u.exec(rest)?.[0] ?? rest, by: 'you' }
      rest = rest.slice(line.text.length).trim()
      line.p = first
      first = false
      out.push(line)
    }
  }
  return out
}

export type DraftEnding = 'fine' | 'trouble' | 'yours'
/** What happens after sending. The demo can only judge sentences it knows, so it never grades your own words. */
export function draftEnding(lines: DraftLine[], fixes: Record<string, DraftFix>): DraftEnding {
  if (lines.some((l) => l.risky && fixes[l.text] !== 'done')) return 'trouble'
  return lines.some((l) => l.by === 'you') ? 'yours' : 'fine'
}
