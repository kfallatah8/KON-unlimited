import { chromium } from 'playwright-core'
const url = process.argv[2]
const out = process.argv[3]
const width = Number(process.argv[5] || 1440), height = Number(process.argv[6] || 900)
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width, height } })
const logs = []
page.on('console', m => { if (m.type() === 'error' || m.type()==='warning') logs.push(m.type()+': '+m.text()) })
page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message))
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(4000)
const stops = JSON.parse(process.argv[4] || "[\"#top\"]")
let i = 0
for (const s of stops) {
  if (s.startsWith('#')) await page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({behavior:'instant', block: 'start'}), s)
  else if (s.startsWith('click:')) await page.click(s.slice(6))
  else if (s.startsWith('sel:')) await page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({behavior:'instant', block: 'start'}), s.slice(4))
  else await page.evaluate(y => window.scrollTo(0, Number(y)), s)
  await page.waitForTimeout(3500)
  await page.screenshot({ path: `${out}-${i++}.png` })
}
console.log(logs.slice(0, 20).join('\n'))
await browser.close()
