import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const targets = {
  leylimon: 'https://leylimon.onrender.com/',
  active: 'https://activetheory.net/',
  lando: 'https://landonorris.com/'
}
await mkdir('captures', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
await Promise.all(Object.entries(targets).map(async ([name, url]) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 35000 })
    await page.waitForTimeout(2800)
    const info = await page.evaluate(() => ({
      title: document.title, url: location.href, theme: getComputedStyle(document.body).backgroundColor,
      text: document.body.innerText.slice(0, 2600),
      canvases: [...document.querySelectorAll('canvas')].map(c => [c.width, c.height]),
      images: [...document.images].slice(0, 8).map(i => [i.alt, i.naturalWidth, i.naturalHeight]),
      headings: [...document.querySelectorAll('h1,h2')].slice(0, 12).map(h => [h.textContent, getComputedStyle(h).fontSize]),
      videoCount: document.querySelectorAll('video').length
    }))
    console.log(name, response?.status(), JSON.stringify(info))
    await page.screenshot({ path: 'captures/' + name + '.jpg', quality: 58 })
    await page.mouse.move(1050, 380)
    await page.mouse.wheel(0, 760)
    await page.waitForTimeout(850)
    console.log(name, 'after scroll', await page.evaluate(() => [scrollY, document.body.innerText.slice(0, 900)]))
    await page.screenshot({ path: 'captures/' + name + '-scroll.jpg', quality: 58 })
  } catch (error) { console.log(name, error.message) }
  await page.close()
}))
await browser.close()
