import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { quietPalette } from './scripts/palette.mjs'
import { arCleanPlugin } from './scripts/arclean.mjs'

// `vite build` → normal code-split build (lazy 3D chunks) for real hosting.
// `vite build --mode single` → one self-contained HTML file for previews.
// Starts downloading the 3D chunk alongside the main bundle instead of after it has run,
// so the gems are ready sooner after the page opens.
// Was a modulepreload for the 3D chunk; removed 2026-12-15 so the gems no longer compete with the
// first screen for bandwidth (they now load after paint, see useAfterPaint in App.tsx).
export const preload3d: Plugin = {
  name: 'preload-3d',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(_html, ctx) {
      const chunk = Object.values(ctx.bundle ?? {}).find((c) => c.type === 'chunk' && c.name === 'GemField')
      return chunk ? [{ tag: 'link', attrs: { rel: 'modulepreload', href: './' + chunk.fileName, crossorigin: '' }, injectTo: 'head' }] : []
    },
  },
}

export default defineConfig(({ mode }) => ({
  plugins: [arCleanPlugin(), quietPalette(), react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  base: './',
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 1600,
    // index.html is the journey home (src/journey); site.html is the full site with the sector pages.
    ...(mode === 'single' ? {} : { rollupOptions: { input: { main: 'index.html', site: 'site.html' } } }),
  },
}))
