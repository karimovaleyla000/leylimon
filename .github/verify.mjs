import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { createServer } from 'node:http'
import { chromium } from 'playwright'

const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://localhost').pathname
    const files = { '/': 'index.html', '/hero.webp': 'hero.webp', '/workspace.webp': 'workspace.webp' }
    if (!Object.hasOwn(files, path)) { response.writeHead(404).end(); return }
    response.writeHead(200, { 'Content-Type': path === '/' ? 'text/html; charset=utf-8' : 'image/webp' })
    response.end(await readFile(files[path]))
  } catch { response.writeHead(404).end() }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const origin = process.env.VERIFY_URL || 'http://127.0.0.1:' + server.address().port
if (process.env.VERIFY_URL) {
  const expected = await readFile('index.html')
  let matched = false
  for (let attempt = 0; attempt < 48; attempt++) {
    try {
      const response = await fetch(new URL('?release-check=' + attempt, origin), { cache: 'no-store', signal: AbortSignal.timeout(8000) })
      if (response.ok && expected.equals(Buffer.from(await response.arrayBuffer()))) {
        console.log('LIVE: HTTP ' + response.status + ' and exact release HTML bytes')
        matched = true
        break
      }
    } catch (error) { if (attempt === 47) console.log(String(error)) }
    await wait(5000)
  }
  assert.ok(matched, 'Render did not serve the expected release')
  for (const asset of ['hero.webp', 'workspace.webp']) {
    const response = await fetch(new URL(asset, origin))
    const expectedAsset = await readFile(asset)
    assert.ok(response.ok && /image\/webp/i.test(response.headers.get('content-type')) && expectedAsset.equals(Buffer.from(await response.arrayBuffer())), 'Render asset ' + asset)
    console.log('LIVE asset: ' + asset + ' (' + expectedAsset.length + ' bytes)')
  }
}
const browser = await chromium.launch()
await mkdir('captures', { recursive: true })
const errors = []
function watch(page) { page.on('pageerror', error => errors.push(error.message)); return page }
function amount(text) { return Number(text.replace(/[^0-9,.-]/g, '').replace(/\.(?=.*[.,])/g, '').replace(',', '.')) }
async function capture(page, name) {
  const jpg = await page.screenshot({ path: 'captures/' + name + '.jpg', quality: 65 })
  const data = jpg.toString('base64')
  for (let i = 0; i < data.length; i += 4000) console.log('SHOT-' + name + ' ' + data.slice(i,i+4000))
}
async function noOverflow(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'horizontal overflow at ' + page.viewportSize().width)
}
try {
  const page = watch(await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', acceptDownloads: true }))
  const modalText = []
  page.on('dialog', async dialog => { modalText.push(dialog.message()); await dialog.accept() })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.locator('html.cinema-intro').waitFor({ state: 'attached' })
  await page.locator('html.cinema-intro').waitFor({ state: 'detached' })
  await page.locator('img[fetchpriority=high]').evaluate(image => image.decode())
  await capture(page, 'desktop')
  assert.match(await page.locator('#hero-title').innerText(), /Hər manatın[\s\n]+hekayəsini bilin/)
  await noOverflow(page)
  await page.mouse.move(1030, 425)
  await page.waitForFunction(() => document.querySelector('.pointer-orbit').classList.contains('visible'))
  const tilt = await page.locator('.hero-ledger').evaluate(el => getComputedStyle(el).transform)
  await page.mouse.move(550, 525)
  await page.waitForFunction(previous => getComputedStyle(document.querySelector('.hero-ledger')).transform !== previous, tilt)
  await page.locator('.hero-primary').hover()
  await page.waitForFunction(() => Boolean(document.querySelector('.hero-primary').style.translate))
  await page.locator('.hero-bottom a').click()
  await page.waitForFunction(() => scrollY > 500 && !document.querySelector('#imkanlar .landing-wrap').classList.contains('pending-reveal'))
  await page.locator('#demoIncome').fill('150,25')
  await page.locator('#demoExpense').fill('49,95')
  assert.equal(amount(await page.locator('#demoResult').innerText()), 100.30)
  await page.locator('#demoExpense').fill('-5')
  assert.match(await page.locator('#demoError').innerText(), /Mənfi olmayan/)
  await page.locator('#landingTheme').click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.locator('.hero-primary').click()
  await page.locator('#calculator').waitFor()
  assert.equal(await page.locator(':focus').getAttribute('id'), 'overview')
  await page.locator('#add').click()
  await page.locator('#amount').fill('0')
  await page.locator('#form button[type=submit]').click()
  assert.match(await page.locator('#error').innerText(), /Müsbət/)
  await page.locator('#cancel').click()
  assert.equal(await page.locator('#dialog').isVisible(), false)
  async function add(type, value, note, category = null) {
    await page.locator('#add').click()
    await page.locator('#type').selectOption(type)
    if (category) await page.locator('[data-category="' + category + '"]').click()
    await page.locator('#amount').fill(value)
    await page.locator('#note').fill(note)
    await page.locator('#form button[type=submit]').click()
  }
  await add('income', '120,35', 'Test maaş')
  await add('expense', '83,12', 'Test bazarlıq')
  await page.waitForTimeout(480)
  assert.equal(amount(await page.locator('#cards .card:first-child strong').innerText()), 37.23)
  assert.match(await page.locator('#breakdown').innerText(), /Ərzaq.*83[.,]12.*100/s)
  await page.locator('#search').fill('BAZARLIQ')
  assert.equal(await page.locator('#transactions .transaction').count(), 1)
  await page.locator('#filterType').selectOption('income')
  assert.equal(await page.locator('#transactions .transaction').count(), 0)
  await page.locator('#filterType').selectOption('')
  await page.locator('#search').clear()
  await page.locator('#transactions .transaction').filter({ hasText: 'Test bazarlıq' }).getByRole('button', { name: 'Dəyiş' }).click()
  await page.locator('#amount').fill('90,50')
  await page.locator('#form button[type=submit]').click()
  await page.locator('a[href="#settings"]').click()
  await page.locator('#opening').fill('10,05')
  await page.locator('#saveOpening').click()
  await page.locator('[data-limit="Ərzaq"]').fill('100')
  await page.locator('#saveLimits').click()
  assert.match(await page.locator('#budgets').innerText(), /80%/)
  await page.locator('#catName').fill('__proto__')
  await page.locator('#addCat').click()
  await add('expense', '2,50', 'Prototype name category', '__proto__')
  await page.locator('[data-limit="__proto__"]').fill('2')
  await page.locator('#saveLimits').click()
  assert.match(await page.locator('#budgets').innerText(), /Limit keçilib/)
  await page.locator('[data-rename="__proto__"]').click()
  assert.equal(await page.locator('[data-limit="__proto__"]').inputValue(), '2')
  await page.locator('[data-catdelete="__proto__"]').click()
  assert.match(await page.locator('#transactions .transaction').filter({ hasText: 'Prototype name category' }).innerText(), /Digər/)
  await page.locator('#transactions .transaction').filter({ hasText: 'Prototype name category' }).getByRole('button', { name: 'Sil' }).click()
  assert.equal(await page.locator('#transactions .transaction').count(), 2)
  assert.equal(await page.locator('#month').inputValue().then(Boolean), true)
  await page.locator('#prev').click()
  assert.equal(await page.locator('#month').inputValue().then(Boolean), true)
  await page.locator('#next').click()
  await page.locator('#month').fill('')
  await page.locator('#month').dispatchEvent('change')
  assert.match(await page.locator('#month').inputValue(), /^\d{4}-\d{2}$/)
  const backupEvent = page.waitForEvent('download')
  await page.locator('#backup').click()
  const backup = await backupEvent
  const snapshot = JSON.parse(await readFile(await backup.path(), 'utf8'))
  assert.equal(snapshot.version, 1)
  assert.equal(snapshot.opening, 1005)
  assert.equal(snapshot.transactions.length, 2)
  const csvEvent = page.waitForEvent('download')
  await page.locator('#csv').click()
  const csv = await csvEvent
  assert.match(await readFile(await csv.path(), 'utf8'), /90,50/)
  await page.locator('#file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await page.waitForFunction(() => document.querySelector('#file').value === '')
  assert.match(modalText.at(-1), /düzgün deyil/)
  await page.locator('#file').setInputFiles(await backup.path())
  await page.waitForFunction(() => document.querySelector('#file').value === '')
  assert.match(modalText.at(-1), /bərpa edildi/)
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  assert.equal(await page.locator('#transactions .transaction').count(), 2)
  assert.equal(amount(await page.locator('#cards .card:first-child strong').innerText()), 39.90)
  await page.evaluate(() => scrollTo({top:0, behavior:'instant'}))
  await page.waitForTimeout(500)
  await capture(page, 'dashboard')
  await page.locator('#showLanding').click()
  assert.equal(await page.locator(':focus').getAttribute('id'), 'hero-title')
  await page.close()

  for (const width of [320, 390, 640, 768, 899, 900, 1024]) {
    const mobile = watch(await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce', isMobile: width <= 640, hasTouch: width <= 899 }))
    await mobile.goto(origin)
    await noOverflow(mobile)
    assert.equal(await mobile.locator('.intro-loader').isVisible(), false)
    assert.equal(await mobile.locator('.hero-ledger').evaluate(el => getComputedStyle(el).transform), 'none')
    if (width === 390) await capture(mobile, 'mobile')
    if (width < 900) {
      await mobile.locator('#menuTrigger').click()
      assert.equal(await mobile.locator('#menuTrigger').getAttribute('aria-expanded'), 'true')
      await mobile.keyboard.press('Escape')
      assert.equal(await mobile.locator('#menuTrigger').getAttribute('aria-expanded'), 'false')
    }
    await mobile.locator('.hero-primary').click()
    await noOverflow(mobile)
    const addButton = mobile.locator(width < 900 ? '#quickAdd' : '#add')
    await addButton.click()
    await mobile.locator('#amount').fill('25,24')
    await mobile.locator('#form button[type=submit]').click()
    assert.match(await mobile.locator('#transactions').innerText(), /25[.,]24/)
    await mobile.close()
  }

  const legacy = watch(await browser.newPage({ reducedMotion: 'reduce' }))
  await legacy.addInitScript(() => {
    if (!localStorage.getItem('hesabim-v1')) localStorage.setItem('hesabim-v1', JSON.stringify({
      version:1, opening:12300, categories:{income:['Maaş','Digər'],expense:['Ərzaq','Digər']},
      transactions:[{id:'legacy-1',date:'2026-01-15',type:'expense',amount:3400,note:'Köhnə qeyd',category:'Ərzaq'}],
      limits:{'2026-01':{'Ərzaq':5000}}
    }))
  })
  await legacy.goto(origin, { waitUntil: 'domcontentloaded' })
  assert.equal(await legacy.locator('#landing').isVisible(), false)
  assert.match(await legacy.locator('#transactions').innerText(), /Köhnə qeyd/)
  await legacy.locator('#month').fill('2026-01')
  await legacy.locator('#month').dispatchEvent('change')
  assert.match(await legacy.locator('#monthLabel').innerText(), /yanvar.*2026|2026.*yanvar/i)
  assert.match(await legacy.locator('#month').getAttribute('aria-label'), /yanvar/i)
  assert.match(await legacy.locator('#budgets').innerText(), /68%/)
  assert.equal(amount(await legacy.locator('#cards .card:first-child strong').innerText()), 89)
  assert.deepEqual(errors, [], 'no JS exceptions')
  console.log('PASS: desktop, seven viewport sizes, liquidity math, storage v1, editing, deletion, limits, categories, backup, restore, CSV, menu, reduced motion and interactive motion')
} finally { await browser.close(); server.close() }
