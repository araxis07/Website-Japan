import fs from 'node:fs/promises'
import { readStorage, test, expect } from './fixtures'
import {
  emptyTrip,
  mergeTrips,
  parseTrip,
  publicTrip,
  tripKey,
  type Trip,
} from '../src/lib/trip'
import { reportContext } from '../src/lib/report-context'
import { prefectures } from '../src/data/prefectures'
import { prefecturePlaces } from '../src/data/prefecture-places'
import { places, placePath } from '../src/data/places'
import { travelNotices } from '../src/data/travel-notices'
import en from '../src/i18n/dictionaries/en.json'
import ja from '../src/i18n/dictionaries/ja.json'
import th from '../src/i18n/dictionaries/th.json'

const privateTrip: Trip = {
  ...emptyTrip,
  days: 2,
  items: [
    { id: 'gion', day: 1, entryId: 'PrivateBooking_123', note: 'Private note' },
    { id: 'gion', day: 2, entryId: 'PrivateHotel_ABC' },
    { id: 'kiyomizu', day: 0 },
  ],
}

test('public copies replace imported visit identifiers while preserving repeated visits and private backups', () => {
  const original = JSON.stringify(privateTrip)
  const trip = parseTrip(original)!
  const clean = publicTrip(trip)
  expect(JSON.stringify(clean)).not.toMatch(
    /PrivateBooking|PrivateHotel|Private note/,
  )
  expect(clean.items.map(({ id, day }) => ({ id, day }))).toEqual(
    privateTrip.items.map(({ id, day }) => ({ id, day })),
  )
  expect(clean.items[0].entryId).toBeTruthy()
  expect(clean.items[1].entryId).toBeTruthy()
  expect(clean.items[0].entryId).not.toBe(clean.items[1].entryId)
  expect(clean.items[2]).not.toHaveProperty('entryId')
  expect(parseTrip(JSON.stringify(clean))).toEqual(clean)
  const other = publicTrip({
    ...emptyTrip,
    items: [{ id: 'kiyomizu', day: 0, entryId: 'PrivateBooking_123' }],
  })
  expect(mergeTrips(clean, other)?.items).toHaveLength(4)
  expect(JSON.stringify(trip)).toBe(original)
})

test('report URLs retain all public prefectures and place anchors without carrying private URL content', () => {
  expect(new Set(prefecturePlaces.map((place) => place.prefecture))).toEqual(
    new Set(prefectures.map((prefecture) => prefecture.slug)),
  )
  for (const lang of ['en', 'ja', 'th'] as const) {
    for (const prefecture of prefectures) {
      const path = `/${lang}/prefectures/${prefecture.slug}`
      expect(reportContext(`${path}?hotel=PRIVATE#private-booking`, lang)).toBe(
        path,
      )
    }
    for (const place of places) {
      const path = placePath(place, lang)
      const [page, hash] = path.split('#')
      expect(reportContext(`${page}?hotel=PRIVATE#${hash}`, lang)).toBe(path)
    }
    for (const path of [
      `/${lang}/prefectures/undefined`,
      `/${lang}/prefectures/not-a-prefecture`,
      `/${lang}/destinations/not-a-guide`,
      `/${lang}/my-trip/private`,
      `https://evil.test/${lang}/prefectures/kyoto`,
    ])
      expect(reportContext(path, lang)).toBe(`/${lang}/about`)
  }
})

test('returning from a direct map or a removed result restores focus to visible search results', async ({
  page,
}) => {
  for (const path of [
    '/en/explore',
    '/en/explore?scope=places&view=map',
    '/en/explore?scope=prefectures&view=map',
  ]) {
    await page.goto(path)
    await page
      .locator('.prefecture-preview')
      .getByRole('button', { name: en.tools.returnResults, exact: true })
      .click()
    await expect(page.locator('#search-results-heading')).toBeFocused()
    await expect(page.locator('#search-results-heading')).toBeInViewport()
    await expect(page.locator('#explore-map')).toBeHidden()
  }
  await page.goto('/en/explore?scope=places&view=list')
  const show = page
    .locator('.place-search-results li')
    .first()
    .getByRole('button', { name: `${en.explorer.show}: Odori Park, Sapporo`, exact: true })
  await show.click()
  await page
    .locator('.prefecture-preview')
    .getByRole('button', { name: en.tools.returnResults, exact: true })
    .click()
  await expect(show).toBeFocused()
  await show.click()
  await page.getByRole('searchbox').fill('Gion')
  await expect(page.locator('.place-search-results li')).toHaveCount(1)
  await page
    .locator('.prefecture-preview')
    .getByRole('button', { name: en.tools.returnResults, exact: true })
    .click()
  await expect(page.locator('#search-results-heading')).toBeFocused()
  await expect(page.locator('#search-results-heading')).toBeInViewport()
})

for (const scope of ['places', 'prefectures'] as const)
test(`${scope} map handoffs reveal the selected filtered result page without overriding manual paging or Back`, async ({ page }) => {
  const type = scope === 'places' ? 'museum' : 'culture'
  const rows = page.locator(scope === 'places' ? '.place-search-results li' : '.prefecture-card')
  const titles = rows.locator(scope === 'places' ? ':scope > a' : 'h3 > a')
  await page.goto(`/en/explore?scope=${scope}&view=list&type=${type}&page=2`)
  await expect(page.locator('.results-pagination [role="status"]')).toContainText('Page 2 /')
  const href = (await titles.first().getAttribute('href'))!
  const name = (await titles.first().textContent())!
  const selection = scope === 'places'
    ? places.find((place) => placePath(place, 'en') === href)!.id
    : href.slice(href.lastIndexOf('/') + 1)
  const initialURL = page.url()
  const params = new URL(initialURL).searchParams
  params.set('view', 'map')
  params.set('page', '1')
  params.set('place', selection)
  const mapURL = `/en/explore?${params}`
  const selectedLink = titles.filter({ hasText: name })

  for (const handoff of ['return', 'list'] as const) {
    await page.goto(mapURL)
    await expect(page.locator('.prefecture-preview h2')).toHaveText(name)
    const action = handoff === 'return'
      ? page.locator('.prefecture-preview').getByRole('button', { name: en.tools.returnResults, exact: true })
      : page.getByRole('button', { name: en.tools.list, exact: true })
    await action.click()
    await expect(selectedLink).toBeFocused()
    await expect(selectedLink).toBeInViewport()
    const returned = new URL(page.url()).searchParams
    expect(Object.fromEntries(['scope', 'view', 'type', 'page', 'place'].map((key) => [key, returned.get(key)]))).toEqual({
      scope, view: 'list', type, page: '2', place: selection,
    })
    if (handoff === 'return') {
      const returnedURL = page.url()
      await page.getByRole('button', { name: en.tools.previousPage, exact: true }).click()
      await expect(page.locator('#search-results-heading')).toBeFocused()
      await expect(page.locator('.results-pagination [role="status"]')).toContainText('Page 1 /')
      await page.goBack()
      await expect(page).toHaveURL(returnedURL)
      await expect(selectedLink).toBeVisible()
      await page.goBack()
      await expect(page).toHaveURL(initialURL)
    }
  }

  params.set('page', '2')
  params.set('place', 'not-a-catalog-selection')
  await page.goto(`/en/explore?${params}`)
  await page.locator('.prefecture-preview').getByRole('button', { name: en.tools.returnResults, exact: true }).click()
  await expect(page.locator('#search-results-heading')).toBeFocused()
  expect(new URL(page.url()).searchParams.get('page')).toBe('2')
  await expect(page.locator('.results-pagination [role="status"]')).toContainText('Page 2 /')
})

test('mobile place sheets save the selected canonical place and Undo restores the prior plan in every language', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const [lang, copy] of [
    ['en', en],
    ['ja', ja],
    ['th', th],
  ] as const) {
    await page.goto(`/${lang}/explore?scope=places&view=map&q=Gion`)
    await page.locator('.street-map').scrollIntoViewIfNeeded()
    const marker = page.locator('.street-marker')
    await expect(marker).toHaveCount(1)
    await marker.click()
    const sheet = page.locator('.map-sheet')
    await expect(sheet).toBeVisible()
    await expect(sheet.locator('p')).toHaveAttribute('lang', 'ja')
    const save = sheet.getByRole('button', {
      name: `${copy.trip.save}: ${places.find((p) => p.id === 'gion')!.names[lang]}`,
      exact: true,
    })
    const saveBox = await save.boundingBox()
    const guideBox = await sheet
      .getByRole('link', { name: `${copy.tools.readTopic} ↗`, exact: true })
      .boundingBox()
    expect(guideBox!.y - saveBox!.y - saveBox!.height).toBeGreaterThanOrEqual(
      12,
    )
    await save.click()
    await expect
      .poll(async () =>
        (JSON.parse((await readStorage(page, tripKey))!).items),
      )
      .toEqual([{ id: 'gion', day: 0 }])
    await expect(sheet).toHaveAttribute('open', '')
    await expect(sheet.locator('.trip-feedback')).toContainText(copy.trip.added)
    const undo = sheet.getByRole('button', { name: copy.tools.undo, exact: true })
    await undo.focus()
    await page.keyboard.press('Enter')
    await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).items).toEqual([])
    await expect(sheet.locator('.trip-feedback')).toBeFocused()
    await expect(sheet).toHaveAttribute('open', '')
    await save.click()
    await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).items).toEqual([{ id: 'gion', day: 0 }])
    await sheet
      .getByRole('button', { name: copy.tools.closeMap, exact: true })
      .click()
    await expect(marker).toBeFocused()
    await page
      .locator('.trip-feedback')
      .getByRole('button', { name: copy.tools.undo, exact: true })
      .click()
    await expect
      .poll(async () =>
        (JSON.parse((await readStorage(page, tripKey))!).items),
      )
      .toEqual([])
  }
})

test('closing a mobile prefecture sheet returns keyboard focus to the replacement selected marker after zooming', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en/explore?scope=prefectures&view=map')
  const map = page.locator('#explore-map .street-map')
  await map.scrollIntoViewIfNeeded()
  const marker = map.getByRole('button', { name: /^\d+\. Okinawa$/ })
  await expect(marker).toHaveCount(1)
  const original = await marker.elementHandle()
  await marker.focus()
  await page.keyboard.press('Enter')
  const sheet = page.locator('.map-sheet')
  await expect(sheet).toHaveAttribute('open', '')
  await expect.poll(() => original!.evaluate((element) => element.isConnected)).toBe(false)
  const replacement = map.locator('.street-marker[aria-pressed="true"]')
  await expect(replacement).toHaveAccessibleName(/^\d+\. Okinawa$/)
  await page.keyboard.press('Escape')
  await expect(sheet).not.toHaveAttribute('open')
  await expect(replacement).toBeFocused()
  await expect(replacement).toBeInViewport()
  const params = new URL(page.url()).searchParams
  expect(params.get('scope')).toBe('prefectures')
  expect(params.get('view')).toBe('map')
  expect(params.get('place')).toBe('okinawa')
  expect(params.get('q')).toBeNull()
  await original!.dispose()
  const back = page.locator('.prefecture-preview').getByRole('button', { name: en.tools.returnResults, exact: true })
  await back.focus()
  await page.keyboard.press('Enter')
  const result = page.locator('.prefecture-card[data-selected="true"] h3 > a')
  await expect(result).toHaveAttribute('href', '/en/prefectures/okinawa')
  await expect(result).toBeFocused()
  await expect(result).toBeInViewport()
  const returned = new URL(page.url()).searchParams
  expect(returned.get('scope')).toBe('prefectures')
  expect(returned.get('view')).toBe('list')
  expect(returned.get('page')).toBe('4')
})

test('navigation current states agree across desktop, mobile tasks and the menu for routes and hashes', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    for (const [path, main, task] of [
      ['/en/first-visit', '/en/first-visit', null],
      ['/en/first-visit#help', '/en/first-visit#help', '/en/first-visit#help'],
      ['/en/explore', '/en/explore', '/en/explore?scope=places&view=list'],
      ['/en/prefectures/kyoto', '/en/explore', '/en/explore?scope=places&view=list'],
      ['/en#journeys', '/en#journeys', null],
      ['/en/explore#journeys', '/en/explore', '/en/explore?scope=places&view=list'],
      ['/en/my-trip#travel-day', null, '/en/my-trip'],
    ] as const) {
      await page.goto(path)
      for (const [selector, expected] of [
        ['.desktop-navigation', main],
        ['.mobile-task-nav', task],
        ['#mobile-navigation', main],
      ] as const) {
        const current = page.locator(`${selector} a[aria-current]`)
        await expect(current).toHaveCount(expected ? 1 : 0)
        if (expected) {
          await expect(current).toHaveAttribute('href', expected)
          await expect(current).toHaveAttribute('aria-current', expected.includes('#') ? 'location' : 'page')
        }
      }
      const trip = page.locator('.header-trip')
      if (path.startsWith('/en/my-trip')) await expect(trip).toHaveAttribute('aria-current', 'page')
      else await expect(trip).not.toHaveAttribute('aria-current')
    }
  }
  await page.goto('/en/first-visit')
  const menu = page.locator('.menu-toggle')
  await menu.click()
  const help = page.locator('#mobile-navigation a[href="/en/first-visit#help"]')
  await help.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('.mobile-task-nav a[href="/en/first-visit#help"]')).toHaveAttribute('aria-current', 'location')
  await page.goBack()
  await expect(page.locator('.mobile-task-nav a[aria-current]')).toHaveCount(0)
  await page.goForward()
  await expect(page.locator('.mobile-task-nav a[href="/en/first-visit#help"]')).toHaveAttribute('aria-current', 'location')
  await page.goto('/en#journeys')
  await expect(page.locator('.desktop-navigation a[href="/en#journeys"]')).toHaveAttribute('aria-current', 'location')
  await page.locator('.site-header .brand').click()
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('')
  await expect(page.locator('.desktop-navigation a[aria-current], #mobile-navigation a[aria-current]')).toHaveCount(0)
  await page.goBack()
  await expect(page).toHaveURL('/en#journeys')
  await expect(page.locator('.desktop-navigation a[href="/en#journeys"]')).toHaveAttribute('aria-current', 'location')
  await page.goForward()
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('')
  await expect(page.locator('.desktop-navigation a[aria-current], #mobile-navigation a[aria-current]')).toHaveCount(0)
})

test('a short mobile map sheet reveals save, retry and Undo feedback without moving focus', async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const place = places.find(({ id }) => id === 'pref:niigata:marinepia-nihonkai')!
  const original: Trip = { ...emptyTrip, items: [{ id: 'gion', day: 1, note: 'Private note remains local' }] }
  await page.addInitScript(({ key, trip }) => localStorage.setItem(key, JSON.stringify(trip)), { key: tripKey, trip: original })
  await page.goto(`/th/explore?scope=places&view=map&q=${encodeURIComponent(place.names.th)}`)
  await page.locator('.street-map').scrollIntoViewIfNeeded()
  const marker = page.locator('.street-marker')
  await expect(marker).toHaveCount(1)
  await marker.scrollIntoViewIfNeeded()
  await marker.click()
  const sheet = page.locator('.map-sheet')
  await expect(sheet.getByRole('heading', { name: place.names.th, exact: true })).toBeVisible()
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    Object.assign(window, { realCheckpointPut: put })
    IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError') }
  })
  const save = sheet.getByRole('button', { name: `${th.trip.save}: ${place.names.th}`, exact: true })
  await save.focus()
  await page.keyboard.press('Enter')
  const alert = sheet.getByRole('alert')
  await expect(alert).toContainText(th.trip.error)
  await expect(alert).toBeInViewport({ ratio: 1 })
  await expect(sheet).toHaveAttribute('open', '')
  await expect(page.locator('.trip-notices')).toHaveCount(1)
  await expect(sheet.locator('.trip-notices')).toHaveCount(1)
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual(original)
  await save.focus()
  await sheet.evaluate((dialog) => { dialog.scrollTop = 0 })
  await expect(alert).not.toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Enter')
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual(original)
  await expect(alert).toBeInViewport({ ratio: 1 })
  await expect(sheet).toHaveAttribute('open', '')
  await page.keyboard.press('Escape')
  await expect(sheet).not.toHaveAttribute('open')
  await expect(marker).toBeFocused()
  await expect(page.locator('.trip-error-toast')).toContainText(th.trip.error)
  await marker.click()
  await expect(alert).toContainText(th.trip.error)
  await expect(page.locator('.trip-error-toast')).toHaveCount(1)
  const dismiss = alert.getByRole('button', { name: th.trip.dismiss, exact: true })
  await dismiss.focus()
  await page.keyboard.press('Enter')
  await expect(alert).toHaveCount(0)
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = (window as unknown as { realCheckpointPut: typeof IDBObjectStore.prototype.put }).realCheckpointPut
  })
  if (isMobile) await save.tap()
  else await save.click()
  const feedback = sheet.locator('.trip-feedback')
  await expect(feedback).toContainText(th.trip.added)
  await expect(feedback).toBeInViewport({ ratio: 1 })
  const undo = feedback.getByRole('button', { name: th.tools.undo, exact: true })
  await expect(undo).toBeInViewport({ ratio: 1 })
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual({ ...original, items: [...original.items, { id: place.id, day: 0 }] })
  await undo.focus()
  await page.evaluate((key) => new Promise<void>((acquired) => {
    let release!: () => void
    const held = new Promise<void>((resolve) => { release = resolve })
    Object.assign(window, { releaseTestUndo: release })
    void navigator.locks.request(`japan-travel:storage:${key}`, async () => {
      acquired()
      await held
    })
  }), tripKey)
  await page.keyboard.press('Enter')
  await expect(undo).toBeDisabled()
  const close = sheet.getByRole('button', { name: th.tools.closeMap, exact: true })
  await close.focus()
  await page.evaluate(() => (window as unknown as { releaseTestUndo: () => void }).releaseTestUndo())
  await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!)).toEqual(original)
  await expect(close).toBeFocused()
  const bounds = await sheet.boundingBox()
  const header = await page.locator('.site-header').boundingBox()
  expect(bounds!.x).toBeGreaterThanOrEqual(0)
  expect(bounds!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1)
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320)
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(569)
  await page.keyboard.press('Escape')
  await expect(sheet).not.toHaveAttribute('open')
  await expect(marker).toBeFocused()
})

test('downloaded public JSON removes imported private visit identifiers and leaves the full backup unchanged', async ({
  page,
}) => {
  await page.addInitScript(
    ({ key, trip }) => localStorage.setItem(key, JSON.stringify(trip)),
    { key: tripKey, trip: privateTrip },
  )
  await page.goto('/en/my-trip')
  const backup = page.getByRole('button', {
    name: en.tools.backup,
    exact: true,
  })
  const fullDownload = page.waitForEvent('download')
  await backup.click()
  expect(
    JSON.parse(await fs.readFile((await (await fullDownload).path())!, 'utf8')),
  ).toEqual(privateTrip)
  await page.getByLabel(en.tools.sanitized, { exact: true }).check()
  const publicDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: en.tools.shareDownload, exact: true }).click()
  const raw = await fs.readFile((await (await publicDownload).path())!, 'utf8')
  expect(raw).not.toMatch(/PrivateBooking|PrivateHotel|Private note/)
  expect(
    parseTrip(raw)?.items.filter((item) => item.id === 'gion'),
  ).toHaveLength(2)
  expect(
    (JSON.parse((await readStorage(page, tripKey))!)),
  ).toEqual(privateTrip)
})

test('server-supplied travel notice areas retain every localized province name', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-10-29T03:00:00Z'))
  for (const lang of ['en', 'ja', 'th'] as const) {
    await page.goto(`/${lang}/first-visit`)
    const notices = page.locator('.travel-notices')
    await notices.locator(':scope > summary').click()
    for (const area of new Set(
      travelNotices.flatMap((notice) => notice.areas),
    )) {
      const prefecture = prefectures.find((p) => p.slug === area)
      expect(prefecture).toBeDefined()
      await expect(notices).toContainText(prefecture!.names[lang])
    }
  }
})
