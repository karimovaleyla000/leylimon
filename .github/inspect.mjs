import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
await mkdir('captures', { recursive: true })
const browser = await chromium.launch({ args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
function emit(name, buffer) {
  const data = buffer.toString('base64')
  for (let i = 0; i < data.length; i += 3000) console.log('B64-' + name + ' ' + data.slice(i,i+3000))
}
await Promise.all([
  ...Object.entries({"hero":"https://images.unsplash.com/photo-1554224155-6726b3ff858f?fit=crop&w=1600&q=76&fm=webp","workspace":"https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?fit=crop&w=1100&q=74&fm=webp"}).map(async ([name,url]) => {
    try {
      const response = await fetch(url)
      console.log('PHOTO',name,response.status,response.headers.get('content-type'))
      if (response.ok) emit(name,Buffer.from(await response.arrayBuffer()))
    } catch(error) { console.log('photo error',name,String(error)) }
  }),
  ...['mcp-server','deploys','health-checks'].map(async name => {
    try {
      const response = await fetch('https://render.com/docs/' + name + '.md')
      const content = await response.text()
      console.log('RENDER-DOC', name, response.status, content.slice(0,130))
      console.log(content.split('\n').filter(line => /auto.?deploy|linked branch|readiness|MCP server|static sites|^## /.test(line)).slice(0,14).join('\n'))
    } catch(error) {console.log('render ref error',name,String(error))}
  }),
  ...[['active','https://activetheory.net/'],['lando','https://landonorris.com/']].map(async ([name,url]) => {
    const page = await browser.newPage({viewport:{width:1280,height:800},userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36'})
    try {
      await page.goto(url, {waitUntil:'domcontentloaded',timeout:25000})
      await page.waitForTimeout(4000)
      console.log('REFERENCE',name,await page.evaluate(() => ({
        url:location.href, title:document.title, text:document.body.innerText.slice(0,750),
        canvas:document.querySelectorAll('canvas').length, renderer:(() => {const gl=document.createElement('canvas').getContext('webgl2');return gl?.getParameter(gl.RENDERER)})(),
        styles:[...document.querySelectorAll('h1,h2')].slice(0,12).map(h=>[h.textContent,getComputedStyle(h).fontSize,getComputedStyle(h).fontFamily]),
        background:getComputedStyle(document.body).backgroundColor,
        resources:performance.getEntriesByType('resource').slice(0,20).map(r=>r.name)
      })))
      await page.screenshot({path:'captures/'+name+'-reference.jpg',quality:57,timeout:12000})
      await page.mouse.move(990,399)
      await page.mouse.wheel(0,650)
      await page.waitForTimeout(900)
      console.log('REFERENCE-SCROLL',name,await page.evaluate(()=>[scrollY,document.body.innerText.slice(0,280)]))
    } catch(error) {console.log('reference error',name,String(error))}
    await page.close()
  })
])
await browser.close()
