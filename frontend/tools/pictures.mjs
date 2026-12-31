// Run "npx vite" first, then: node tools/pictures.mjs <output folder>
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
page.on('pageerror', (error) => console.log(error.message))
await page.goto('http://localhost:5173/tools/studio.html')
await page.waitForFunction(() => window.names, null, { timeout: 60000 })
for (const name of await page.evaluate(() => window.names)) {
  const picture = await page.evaluate((n) => window.shoot(n), name)
  writeFileSync(`${process.argv[2]}/${name.toLowerCase()}.png`, Buffer.from(picture.split(',')[1], 'base64'))
}
await browser.close()
