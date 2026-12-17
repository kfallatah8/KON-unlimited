import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: Number(process.argv[3]||1440), height: 900 } })
await page.goto(process.argv[2], { waitUntil: 'load' })
await page.waitForTimeout(3000)
console.log(await page.evaluate(() => {
  const W = document.documentElement.clientWidth
  const out = [`scrollW=${document.documentElement.scrollWidth} clientW=${W} scrollX=${scrollX}`]
  const c = document.querySelector('canvas'); if (c) out.push('canvas ' + JSON.stringify(c.getBoundingClientRect()))
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect()
    if ((r.right > W + 1 || r.left < -1) && r.width > 0) out.push(el.tagName + '.' + el.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right))
  }
  return out.slice(0, 25).join('\n')
}))
await browser.close()
