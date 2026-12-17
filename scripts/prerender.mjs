// Renders the «هدوء» hero to static HTML and puts it inside #root of dist/index.html, so the headline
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
      import { QuietHeroView } from './src/components/QuietHero'
      import { quiet } from './src/content/quiet'
      export const html = renderToStaticMarkup(createElement(QuietHeroView, { q: quiet.ar, lang: 'ar' }))
    `,
    resolveDir: process.cwd(),
    loader: 'tsx',
  },
  bundle: true, platform: 'node', format: 'esm', outfile: tmp, jsx: 'automatic', logLevel: 'error',
  external: ['react', 'react-dom'],
})
const { html } = await import(pathToFileURL(tmp).href)
rmSync(tmp)
const file = 'dist/index.html'
const page = readFileSync(file, 'utf8')
if (!page.includes('<!--hero-shell-->')) throw new Error('prerender: marker <!--hero-shell--> missing in index.html')
writeFileSync(file, page.replace('<!--hero-shell-->', `<div class="app app-shell rv-home qm-home"><main id="main">${html}</main></div>`))
console.log(`prerender: hero shell ${html.length} chars`)
