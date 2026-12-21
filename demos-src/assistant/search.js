// Finds the passages that share the most telling words with a question (BM25), all in the browser.
import { PASSAGES } from './documents.js'

const SKIP = new Set('a an and are as at be been by can could did do does for from had has have he him his how i in is it its me my of on or so than that the their them there these they this to was were what when which who why will with would you your hank hanks tell about please any some much many use used using'.split(' '))
const root = (w) => w.replace(/(?:ing|ed|es|s|ly)$/, (e, at) => (at >= 4 ? '' : e))
const words = (text) => (text.toLowerCase().replace(/[’']/g, '').match(/c#|\.net|[a-z0-9%]+(?:\.[a-z]+)?/g) || []).filter((w) => !SKIP.has(w)).map(root)

const docs = PASSAGES.map(([documentId, snippet, extra]) => { const own = words(`${documentId} ${documentId} ${snippet}`), more = words(extra); return { documentId, snippet, bag: [...own, ...more] } })
const mean = docs.reduce((n, d) => n + d.bag.length, 0) / docs.length
const seen = new Map()
for (const d of docs) for (const w of new Set(d.bag)) seen.set(w, (seen.get(w) || 0) + 1)
const weight = (w) => Math.log(1 + (docs.length - (seen.get(w) || 0) + 0.5) / ((seen.get(w) || 0) + 0.5))

export function ask(question) {
  const asked = [...new Set(words(question))].filter((w) => seen.has(w))
  const ranked = docs.map((d) => ({ ...d, score: asked.reduce((sum, w) => { const n = d.bag.filter((x) => x === w).length; return sum + weight(w) * (n * 2.2) / (n + 1.2 * (0.25 + 0.75 * d.bag.length / mean)) }, 0) }))
    .filter((d) => d.score > 1.1).sort((a, b) => b.score - a.score)
  if (!ranked.length) return { answer: 'I couldn’t find that in these documents. They cover Hank’s jobs, projects, skills, studies and how to reach him.', sources: [] }
  const near = ranked.filter((d) => d.score >= ranked[0].score * 0.62).slice(0, 3)
  return { answer: near.slice(0, 2).map((d) => d.snippet).join('\n\n'), sources: near.map(({ documentId, snippet }) => ({ documentId, snippet: snippet.length > 120 ? snippet.slice(0, snippet.lastIndexOf(' ', 118)) + '…' : snippet })) }
}
