// Renders the «الكشف» hero to static HTML and puts it inside #root of dist/site.html, so the headline
// shows from the HTML itself (fast LCP) before the JavaScript has downloaded. React then
// replaces it with the same markup. Arabic only (the default); English visitors get the shell
// hidden by a tiny inline script and see the app as before.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const tmp = 'node_modules/.cache/hero-ssr.mjs'
await build({
  stdin: {
    contents: `
      import { renderToStaticMarkup } from 'react-dom/server'
      import { createElement } from 'react'
      import { RevealHeroView } from './src/components/RevealHero'
      import { reveal } from './src/content/reveal'
      export const html = renderToStaticMarkup(createElement(RevealHeroView, { r: reveal.ar.hero }))
    `,
    resolveDir: process.cwd(),
    loader: 'tsx',
  },
  bundle: true, platform: 'node', format: 'esm', outfile: tmp, jsx: 'automatic', logLevel: 'error',
  external: ['react', 'react-dom'],
})
const { html: raw } = await import(pathToFileURL(tmp).href)
const { arClean } = await import('./arclean.mjs')
const html = arClean(raw)
rmSync(tmp)
const file = 'dist/site.html'
const page = readFileSync(file, 'utf8')
if (!page.includes('<!--hero-shell-->')) throw new Error('prerender: marker <!--hero-shell--> missing in index.html')
writeFileSync(file, page.replace('<!--hero-shell-->', `<div class="app app-shell"><main id="main">${html}</main></div>`))
console.log(`prerender: hero shell ${html.length} chars`)

// The stylesheet is the one thing that blocks the first paint: put it inside the HTML, so the page
// paints after a single round trip instead of two.
{
  const out = readFileSync(file, 'utf8')
  const m = out.match(/<link rel="stylesheet"[^>]*href="\.?\/?(assets\/(?:index|site)-[^"]+\.css)"[^>]*>/)
  if (m) {
    // round 30: drop rules that can never match before inlining (see scripts/purge.mjs)
    const { purgeCss } = await import('./purge.mjs')
    const full = readFileSync(`dist/${m[1]}`, 'utf8')
    const pr = purgeCss(full, process.cwd())
    writeFileSync(`dist/${m[1]}`, pr.css)
    console.log(`prerender: css ${full.length} -> ${pr.css.length} chars (${pr.removed} dead rules dropped)`)
    const css = pr.css.replace(/<\/style/gi, '<\\/style')
      // Asset urls in the stylesheet are relative to /assets/; inside the page they must say so.
      .replace(/url\((['"]?)\.\//g, 'url($1/assets/')
    // The hero's cloud sea is a CSS background, so the browser finds it late; announce it early,
    // one size per screen, so it paints with the text instead of after it.
    const sea = (n) => (css.match(new RegExp(`/assets/(${n}-[\\w-]+\\.webp)`)) || [])[1]
    const big = sea('clouds')
    const small = sea('clouds-s')
    const photo = out.includes('hx-media')
    const pre = photo ? [
      // round 30: the first frame of the intro (9 KB) is what paints first; the 4K still follows at low priority
      '<link rel="preload" as="image" type="image/webp" href="/hero/morph-poster.webp" fetchpriority="high">',
    ].join('') : [
      small && `<link rel="preload" as="image" href="/assets/${small}" media="(max-width: 700px)" fetchpriority="high">`,
      big && `<link rel="preload" as="image" href="/assets/${big}" media="(min-width: 701px)" fetchpriority="high">`,
    ].filter(Boolean).join('')
    writeFileSync(file, out.replace(m[0], () => `${pre}<style>${css}</style>`))
    if (pre) console.log('prerender: preloading the cloud sea')
    console.log(`prerender: inlined ${m[1]} (${css.length} chars)`)
  }
}
