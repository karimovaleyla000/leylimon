import { chromium, devices } from 'playwright'
import { mkdir } from 'node:fs/promises'
await mkdir('captures', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const targets = [
  ['active-mobile', 'https://activetheory.net/', devices['iPhone 13']],
  ['active-markup', 'https://activetheory.net/', { javaScriptEnabled: false }],
  ['active-awwwards', 'https://www.awwwards.com/sites/active-theory-v6', {}],
  ['active-awwwards-alt', 'https://www.awwwards.com/active-theory/', {}],
  ['lando', 'https://landonorris.com/', { viewport: { width: 1280, height: 900 } }],
]
await Promise.all(targets.map(async ([name,url,options]) => {
  const page = await browser.newPage(options)
  try {
    const response = await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000})
    if (name === 'lando') {
      await page.waitForTimeout(2000)
      const load = page.getByRole('button',{ name:/load norris/i }).first()
      if (await load.isVisible()) await load.click({timeout:2500}).catch(()=>null)
    }
    await page.waitForTimeout(2200)
    console.log('REF',name,response?.status(),JSON.stringify(await page.evaluate(() => ({
      title:document.title,url:location.href,text:document.body.innerText.slice(0,2500),
      metadata:[...document.querySelectorAll('meta[property^="og:"]')].map(meta=>[meta.getAttribute('property'),meta.content]),
      scripts:[...document.scripts].map(script=>script.getAttribute('src')).filter(x=>x).slice(0,15),
      canvas:document.querySelectorAll('canvas').length
    }))))
    const screenshot=await page.screenshot({path:'captures/'+name+'.jpg',quality:52,timeout:10000})
    if (name==='lando'||name==='active-mobile'||name==='active-awwwards') {
      const data=screenshot.toString('base64')
      for (let i=0;i<data.length;i+=4000) console.log('SHOT-'+name+' '+data.slice(i,i+4000))
    }
  } catch (error) { console.log('REF-ERROR',name,String(error)) }
  await page.close()
}))
await browser.close()
