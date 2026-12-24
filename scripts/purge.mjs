// Round 30: drop CSS rules that can never match. The site carries 14 stylesheets from earlier rounds;
// most of their classes are no longer rendered anywhere, yet the browser still has to parse and match
// every rule on every style recalculation. A class counts as used if its name appears anywhere in
// src/ or index.html (a token ending in "-" counts as a prefix, for names built at runtime).
// Conservative: classes inside :not() are ignored, and inside :is()/:where()/:has() they never
// make a selector dead; @keyframes, @font-face and rules without classes are always kept.
import postcss from 'postcss'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (/\.(tsx?|mjs|js|html)$/.test(f)) out.push(p)
  }
  return out
}

export function usedTokens(root) {
  const files = [...walk(join(root, 'src')), join(root, 'index.html'), join(root, 'site.html'), join(root, 'scripts/prerender.mjs')]
  const words = new Set(), prefixes = []
  // classes some libraries add at runtime
  for (const w of ['lenis', 'lenis-smooth', 'lenis-stopped', 'lenis-scrolling', 'lenis-autoToggle', 'is-ready', 'grecaptcha-badge']) words.add(w)
  for (const f of files) {
    for (const t of readFileSync(f, 'utf8').split(/[^A-Za-z0-9_-]+/)) {
      if (!t) continue
      words.add(t)
      if (/[-_]$/.test(t) && t.length > 2) prefixes.push(t)
    }
  }
  return { has: (c) => words.has(c) || prefixes.some((p) => c.startsWith(p)) }
}

const stripNot = (sel) => {
  // remove :not(...), :is(...), :where(...), :has(...) bodies (balanced parentheses)
  let out = '', i = 0
  while (i < sel.length) {
    const m = sel.slice(i).match(/^:(not|is|where|has|-webkit-any|matches)\(/)
    if (m) {
      let depth = 1, j = i + m[0].length
      while (j < sel.length && depth) { if (sel[j] === '(') depth++; else if (sel[j] === ')') depth--; j++ }
      i = j; continue
    }
    out += sel[i++]
  }
  return out
}

export function purgeCss(css, root) {
  const used = usedTokens(root)
  const ast = postcss.parse(css)
  let removed = 0, kept = 0
  ast.walkRules((rule) => {
    if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
    const alive = rule.selectors.filter((sel) => {
      const classes = (stripNot(sel).match(/\.(-?[A-Za-z_][A-Za-z0-9_-]*)/g) || []).map((c) => c.slice(1))
      return classes.every((c) => used.has(c))
    })
    if (!alive.length) { rule.remove(); removed++; return }
    if (alive.length !== rule.selectors.length) rule.selectors = alive
    kept++
  })
  // at-rules left empty (media queries whose rules all went)
  ast.walkAtRules((at) => { if (at.nodes && at.nodes.length === 0 && !/font-face|keyframes/i.test(at.name)) at.remove() })
  return { css: ast.toString(), removed, kept }
}
