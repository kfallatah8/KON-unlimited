// khalid 2026-12-19: Arabic copy on the site shows no diacritics and no commas or full stops.
// The source copy stays as written; this cleans what ships (every .ts/.tsx module, index.html,
// and the prerendered hero). A comma becomes an en space and a full stop between sentences an
// em space, so the rhythm of the line survives without the marks. «كُن» keeps its damma (brand mark).
const TASH = /[\u064B-\u0652\u0670]/g
const KEEP = '\uE000'
export function arClean(s) {
  if (!/[\u0600-\u06FF]/.test(s)) return s
  return s
    .replace(/كُن/g, KEEP)
    .replace(TASH, '')
    .replace(new RegExp(KEEP, 'g'), 'كُن')
    .replace(/\s*[،؛]\s*/g, '\u2002')
    // a full stop right after Arabic text (or a closing quote/bracket after it): mid-line → em space, end → nothing
    .replace(/([\u0600-\u06FF»)])\.(?=[ \t]+[^\s'"`<,}\]])[ \t]+/g, '$1\u2003')
    .replace(/([\u0600-\u06FF»)])\.(?=\s*['"`<])/g, '$1')
    .replace(/([\u0600-\u06FF»)])\.$/gm, '$1')
}
export const arCleanPlugin = () => ({
  name: 'ar-clean',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/src\/.*\.(ts|tsx)$/.test(id)) return null
    const out = arClean(code)
    return out === code ? null : { code: out, map: null }
  },
  transformIndexHtml(html) { return arClean(html) },
})
