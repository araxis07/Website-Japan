import type { Page } from '@playwright/test'
import { readStorage, test, expect, openDetails } from './fixtures'
import { dayLabel, emptyTrip, tripKey, type Trip } from '../src/lib/trip'
import { canonicalPlaceId, places } from '../src/data/places'
import plans from '../src/data/prefecture-plans.json'
import en from '../src/i18n/dictionaries/en.json'
import ja from '../src/i18n/dictionaries/ja.json'
import th from '../src/i18n/dictionaries/th.json'
import vi from '../src/i18n/dictionaries/vi.json'

const gion = places.find((place) => place.id === 'gion')!
const castle = places.find((place) => place.id === 'pref:aomori:hirosaki-castle')!
const kyoto = places.find((place) => place.id === 'destination:kyoto')!

const storedTrip = async (page: Page) =>
  (JSON.parse((await readStorage(page, tripKey))!) as Trip)

for (const base of ['tokyo', 'kyoto', 'osaka', 'hokkaido', 'okinawa'] as const) {
  test(`${base}: starter previews retain published days, categories and canonical places without saving`, async ({ page }) => {
    await page.goto('/en/my-trip')
    const starter = page.locator('.trip-starter')
    await openDetails(starter)
    await starter.getByRole('combobox', { name: en.tools.arrivalBase, exact: true }).selectOption(base)
    const duration = starter.getByRole('combobox', { name: en.tools.planLength, exact: true })
    await expect(duration.locator('option')).toHaveText(plans[base].groups.map((_, index) => String(index + 1)))
    await expect(starter).toContainText(plans[base].note.en)
    for (let days = 1; days <= plans[base].groups.length; days++) {
      await duration.selectOption(String(days))
      for (const category of ['all', 'culture', 'museum', 'city', 'nature']) {
        await starter.getByRole('combobox', { name: en.tools.category, exact: true }).selectOption(category)
        const entries = plans[base].groups.slice(0, days).flatMap((group, index) =>
          group.filter((id) => category === 'all' || places.find((place) => place.id === id)?.category === category)
            .map((id) => ({ id: canonicalPlaceId(id), day: index + 1 })),
        )
        const apply = starter.getByRole('button', { name: en.tools.apply, exact: true })
        if (!entries.length) {
          await expect(apply).toHaveCount(0)
          continue
        }
        await apply.click()
        const preview = starter.locator('.import-preview')
        await expect(preview.locator('ol > li')).toHaveText(entries.map((entry) =>
          `${places.find((place) => place.id === entry.id)!.names.en} · ${dayLabel(entry.day, 'en', en.trip.day)}`,
        ))
        await preview.getByRole('button', { name: en.tools.cancel, exact: true }).click()
      }
    }
    expect(await readStorage(page, tripKey)).toBeNull()
  })
}

for (const [lang, copy] of [
  ['en', en],
  ['ja', ja],
  ['th', th],
] as const) {
  test(`${lang}: a fresh trip opens the travel-day target from StartHere and a direct link without creating a saved plan`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 844 })
      for (const direct of [false, true]) {
        await page.goto(`/${lang}`)
        if (direct) await page.goto(`/${lang}/my-trip#travel-day`)
        else {
          await page.locator(`.start-here a[href="/${lang}/my-trip#travel-day"]`).click()
        }
        await expect(page).toHaveURL(`/${lang}/my-trip#travel-day`)
        const travel = page.locator('#travel-day')
        await expect(travel).toHaveCount(1)
        await expect(travel).toHaveAttribute('open', '')
        const summary = travel.locator(':scope > summary')
        await expect(summary).toBeFocused()
        await expect(summary).toBeInViewport()
        await expect.poll(() => summary.evaluate((element) =>
          element.getBoundingClientRect().y - document.querySelector('.site-header')!.getBoundingClientRect().bottom,
        )).toBeGreaterThanOrEqual(-1)
        await expect(travel).toContainText(copy.trip.emptyDay)
        await expect(page.locator('.trip-empty-intro')).toHaveCount(1)
        expect(await readStorage(page, tripKey)).toBeNull()
      }
    }
  })

  test(`${lang}: a first saved place leads to scheduling, and Undo retains the unscheduled visit`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/destinations/kyoto#place-gion`)
    const schedule = page.getByRole('link', {
      name: `${copy.trip.schedule}: ${gion.names[lang]}`,
      exact: true,
    })
    await expect(schedule).toHaveCount(0)
    await page
      .getByRole('button', {
        name: `${copy.trip.save}: ${gion.names[lang]}`,
        exact: true,
      })
      .click()
    await expect.poll(async () => (await storedTrip(page)).items).toEqual([
      { id: 'gion', day: 0 },
    ])
    await expect(schedule).toHaveAttribute('href', `/${lang}/my-trip#trip-day-0`)
    await expect(
      page.getByRole('button', {
        name: `${copy.trip.remove}: ${gion.names[lang]}`,
        exact: true,
      }),
    ).toHaveAttribute('aria-pressed', 'true')
    await schedule.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/${lang}/my-trip#trip-day-0`)
    const unscheduled = page.locator('.trip-day').filter({
      has: page.locator('#trip-day-0'),
    })
    await expect(unscheduled.locator('li[data-place-id="gion"]')).toBeVisible()
    await expect(unscheduled.locator('.trip-visit-editor')).not.toHaveAttribute('open')
    await expect(unscheduled.getByRole('combobox', {
      name: `${copy.trip.assign}: ${gion.names[lang]}`,
      exact: true,
    })).toBeVisible()
    await unscheduled
      .getByRole('combobox', {
        name: `${copy.trip.assign}: ${gion.names[lang]}`,
        exact: true,
      })
      .selectOption('2')
    await expect(page.locator('#trip-day-2')).toBeFocused()
    await expect.poll(async () => (await storedTrip(page)).items).toEqual([
      { id: 'gion', day: 2 },
    ])
    await expect(
      page
        .locator('.trip-day')
        .filter({ has: page.locator('#trip-day-2') })
        .locator('li[data-place-id="gion"]'),
    ).toBeVisible()
    await page
      .locator('.trip-feedback')
      .getByRole('button', { name: copy.tools.undo, exact: true })
      .click()
    await expect.poll(async () => (await storedTrip(page)).items).toEqual([
      { id: 'gion', day: 0 },
    ])
    await expect(unscheduled.locator('li[data-place-id="gion"]')).toBeVisible()
    await page.reload()
    await expect(unscheduled.locator('li[data-place-id="gion"]')).toBeVisible()
  })

  test(`${lang}: travel-day names open canonical guides while a personal stop remains plain text`, async ({
    page,
  }) => {
    const trip: Trip = {
      ...emptyTrip,
      days: 2,
      items: [
        { id: 'gion', day: 1 },
        { id: castle.id, day: 1 },
        { id: 'destination:kyoto', day: 1 },
        {
          id: `custom-${'a'.repeat(32)}`,
          day: 1,
          custom: { name: 'Example private hotel', address: 'Example address' },
        },
      ],
    }
    await page.addInitScript(
      ({ key, trip }) => localStorage.setItem(key, JSON.stringify(trip)),
      { key: tripKey, trip },
    )
    await page.goto(`/${lang}/my-trip#travel-day`)
    const travel = page.locator('.trip-on-the-go')
    await expect(travel).toHaveAttribute('open', '')
    const guide = travel.getByRole('link', {
      name: gion.names[lang],
      exact: true,
    })
    await expect(guide).toHaveAttribute(
      'href',
      `/${lang}/destinations/kyoto#place-gion`,
    )
    await expect(
      travel.getByRole('link', { name: castle.names[lang], exact: true }),
    ).toHaveAttribute(
      'href',
      `/${lang}/prefectures/aomori#place-pref:aomori:hirosaki-castle`,
    )
    const center = travel.getByRole('link', {
      name: kyoto.names[lang],
      exact: true,
    })
    await expect(center).toHaveAttribute(
      'href',
      `/${lang}/destinations/kyoto#place-destination:kyoto`,
    )
    const personal = travel.locator('ol > li').filter({
      has: page.locator('strong', { hasText: 'Example private hotel' }),
    })
    await expect(personal.locator('strong')).toHaveText(
      '— · Example private hotel',
    )
    await expect(personal.locator('strong a')).toHaveCount(0)
    await expect(
      travel.getByRole('link', { name: 'Example private hotel', exact: true }),
    ).toHaveCount(0)
    const directions = personal.locator('.trip-directions > a')
    const destination = new URL((await directions.getAttribute('href'))!)
    expect(destination.origin).toBe('https://www.google.com')
    expect(destination.searchParams.get('destination')).toContain(
      'Example address',
    )
    expect(await storedTrip(page)).toEqual(trip)
    await guide.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`/${lang}/destinations/kyoto#place-gion`)
    await expect(page.locator('#place-gion')).toBeVisible()
    expect(await storedTrip(page)).toEqual(trip)
    await page.goBack()
    await expect(travel).toHaveAttribute('open', '')
    await center.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(
      `/${lang}/destinations/kyoto#place-destination:kyoto`,
    )
    const centerTarget = page.locator('[id="place-destination:kyoto"]')
    await expect(centerTarget).toBeVisible()
    await expect(centerTarget).toBeInViewport()
    expect(await storedTrip(page)).toEqual(trip)
  })

  test(`${lang}: one empty-trip introduction preserves starter, import, list discovery and personal-stop paths`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/my-trip`)
    const intro = page.locator('.trip-empty-intro')
    await expect(intro).toHaveCount(1)
    await expect(
      page.getByRole('heading', { name: copy.trip.empty, exact: true }),
    ).toHaveCount(1)
    await expect(page.locator('.planner-page .empty-state')).toHaveCount(0)
    const emptyDiscovery = [
      intro.locator('.trip-empty-choices a').filter({ hasText: copy.tools.manualStart }),
      page.locator('.planner-explore'),
    ]
    for (const link of emptyDiscovery) {
      await expect(link).toHaveCount(1)
      await expect(link).toHaveAttribute(
        'href',
        `/${lang}/explore?scope=places&view=list`,
      )
    }

    const starter = intro.locator('.trip-starter')
    await openDetails(starter)
    await starter
      .getByRole('button', { name: copy.tools.apply, exact: true })
      .click()
    const preview = starter.locator('.import-preview')
    await expect(preview).toBeVisible()
    await expect(preview.locator('li').first()).toBeVisible()
    await preview
      .getByRole('button', { name: copy.tools.cancel, exact: true })
      .click()
    expect(await readStorage(page, tripKey)).toBeNull()

    const choices = intro.locator('.trip-empty-choices')
    await choices
      .getByRole('link', { name: `${copy.tools.manualStart} ↗`, exact: true })
      .click()
    await expect(page).toHaveURL(`/${lang}/explore?scope=places&view=list`)
    await expect(page.locator('.place-search-results li').first()).toBeVisible()
    await page.goBack()
    await expect(intro).toBeVisible()
    const importLink = choices.getByRole('link', {
      name: `${copy.tools.importStart} ↓`,
      exact: true,
    })
    await expect(importLink).toHaveAttribute('href', '#trip-import')
    await importLink.click()
    await expect(page.locator('#trip-import input[type=file]')).toBeInViewport()

    const personal = page.locator('.personal-stop')
    await openDetails(personal)
    await personal
      .getByLabel(copy.tools.personalName, { exact: true })
      .fill('Example hotel')
    await personal
      .getByLabel(copy.tools.personalAddress, { exact: true })
      .fill('Example address')
    await personal
      .getByRole('button', { name: copy.tools.addPersonal, exact: true })
      .click()
    await expect(intro).toHaveCount(0)
    await expect.poll(async () => (await storedTrip(page)).items).toEqual([
      {
        id: expect.stringMatching(/^custom-/),
        day: 0,
        custom: { name: 'Example hotel', address: 'Example address' },
      },
    ])
    const discovery = page
      .locator('.trip-task-links a, .planner-explore')
      .filter({ hasText: copy.trip.explore })
    await expect(discovery).toHaveCount(2)
    for (const link of await discovery.all())
      await expect(link).toHaveAttribute(
        'href',
        `/${lang}/explore?scope=places&view=list`,
      )
  })
}

async function expectFreshNarrowStart(page: Page, lang: 'th' | 'vi', copy: typeof th, fallbackFonts = false) {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(`/${lang}/my-trip`)
  await expect(page.locator('.trip-empty-intro')).toBeVisible()
  if (fallbackFonts)
    await page.addStyleTag({ content: ':root { --serif: serif; --sans: sans-serif; } .site-header .brand strong, .planner-heading h1 { letter-spacing: .04em; }' })
  await page.evaluate(() => document.fonts.ready)
  expect(await readStorage(page, tripKey)).toBeNull()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)

  const starts = page.locator(
    `.trip-starter > summary, .trip-empty-intro a[href="/${lang}/explore?scope=places&view=list"]`,
  )
  // Check the untouched first screen before Playwright can scroll a control into view.
  await expect.soft.poll(() => starts.evaluateAll((elements) => {
    const header = document.querySelector('.site-header')!.getBoundingClientRect()
    const boxes = elements.map((element) => {
      const rect = element.getBoundingClientRect()
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, width: rect.width, height: rect.height }
    })
    const lines = (selector: string) => {
      const element = document.querySelector(selector)!
      return element.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(element).lineHeight)
    }
    return {
      startVisible: boxes.some((rect) => rect.width > 0 && rect.height > 0 &&
        rect.left >= 0 && rect.right <= window.innerWidth &&
        rect.top >= header.bottom && rect.bottom <= window.innerHeight),
      headerBottom: header.bottom,
      brandLines: lines('.brand strong'),
      titleLines: lines('.planner-heading h1'),
      starts: boxes,
    }
  }), { message: 'An existing start choice fits fully below the header on the initial screen' }).toMatchObject({ startVisible: true })
  await expect.soft(page.getByText(copy.tools.savedLocal, { exact: true })).toHaveCount(0)
  await expect(page.getByText(copy.trip.local, { exact: true })).toHaveCount(1)
}

test('a fresh narrow Vietnamese trip exposes a start choice before scrolling without claiming a save', async ({ page }) => {
  await expectFreshNarrowStart(page, 'vi', vi)
})

test('Vietnamese fallback typography preserves a fresh start and enlarged text remains usable', async ({ page }) => {
  await expectFreshNarrowStart(page, 'vi', vi, true)
  // Enlarged text may need scrolling; retain reflow and native controls rather than a fixed fold.
  await page.addStyleTag({ content: 'html { font-size: 20px; } .site-header .brand strong { font-size: 24px; }' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const summary = page.locator('.trip-starter > summary')
  await expect(summary).toHaveAccessibleName(vi.tools.starter)
  await summary.scrollIntoViewIfNeeded()
  const box = await summary.boundingBox()
  expect(Number(box!.height.toFixed(3))).toBeGreaterThanOrEqual(44)
  await summary.focus()
  await page.keyboard.press('Enter')
  const starter = page.locator('.trip-starter')
  await expect(starter).toHaveAttribute('open', '')
  await expect(starter.getByRole('combobox', { name: vi.tools.arrivalBase, exact: true })).toBeVisible()
  expect(await readStorage(page, tripKey)).toBeNull()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('a fresh narrow Thai trip exposes a start choice before scrolling and preserves unsaved entry paths', async ({ page }) => {
  await expectFreshNarrowStart(page, 'th', th)

  const starter = page.locator('.trip-starter')
  await starter.locator(':scope > summary').focus()
  await page.keyboard.press('Enter')
  await expect(starter).toHaveAttribute('open', '')
  await starter.getByRole('button', { name: th.tools.apply, exact: true }).click()
  const starterPreview = starter.locator('.import-preview')
  await expect(starterPreview).toBeVisible()
  await starterPreview.getByRole('button', { name: th.tools.cancel, exact: true }).click()
  expect(await readStorage(page, tripKey)).toBeNull()

  const choices = page.locator('.trip-empty-choices')
  await choices.locator('a[href="/th/explore?scope=places&view=list"]').click()
  await expect(page).toHaveURL('/th/explore?scope=places&view=list')
  await expect(page.locator('.place-search-results li').first()).toBeVisible()
  await page.goBack()
  await expect(page.locator('.trip-empty-intro')).toBeVisible()
  await expect(page.locator('.mobile-task-nav a[href="/th/first-visit#help"]')).toHaveAccessibleName(th.tools.emergency)

  await choices.locator('a[href="#trip-import"]').click()
  const input = page.locator('#trip-import input[type=file]')
  await expect(input).toBeInViewport()
  await input.focus()
  await input.setInputFiles({
    name: 'example-plan.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...emptyTrip, title: 'Example incoming plan' })),
  })
  const imported = page.locator('.trip-tools > .import-preview')
  await expect(imported).toContainText('Example incoming plan')
  await expect(imported.getByRole('heading', { name: th.tools.preview, exact: true })).toBeFocused()
  expect(await readStorage(page, tripKey)).toBeNull()
  const cancel = imported.getByRole('button', { name: th.tools.cancel, exact: true })
  await cancel.focus()
  await page.keyboard.press('Enter')
  await expect(input).toBeFocused()
  await expect(imported).toHaveCount(0)
  expect(await readStorage(page, tripKey)).toBeNull()
})

test('keyboard starter preview and Cancel retain focus, then commit selects the first added day and Undo restores the plan', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/en/my-trip')
  const starter = page.locator('.trip-starter')
  await starter.locator(':scope > summary').focus()
  await page.keyboard.press('Enter')
  await starter.getByRole('combobox', { name: en.tools.category, exact: true }).selectOption('museum')
  const apply = starter.getByRole('button', { name: en.tools.apply, exact: true })
  const preview = starter.locator('.import-preview')
  await apply.focus()
  await page.keyboard.press('Enter')
  await expect(preview.getByRole('heading', { name: en.tools.preview, exact: true })).toBeFocused()
  await preview.getByRole('button', { name: en.tools.cancel, exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(preview).toHaveCount(0)
  await expect(apply).toBeFocused()
  await expect(apply).toBeInViewport({ ratio: 1 })
  expect(await readStorage(page, tripKey)).toBeNull()

  await page.keyboard.press('Enter')
  await preview.getByRole('combobox', { name: en.tools.startDay, exact: true }).selectOption('2')
  await expect(preview.locator('ol > li')).toHaveText(['Tokyo National Museum · Day 3'])
  await preview.getByRole('button', { name: en.tools.applyConfirm, exact: true }).focus()
  await page.keyboard.press('Enter')
  const day = page.locator('#trip-day-3')
  await expect(day).toBeFocused()
  await expect.poll(() => day.evaluate((heading) =>
    heading.getBoundingClientRect().top >=
    document.querySelector('.site-header')!.getBoundingClientRect().bottom,
  )).toBe(true)
  await expect(page.getByRole('combobox', { name: en.tools.editDay, exact: true })).toHaveValue('3')
  await expect.poll(async () => (await storedTrip(page)).items).toEqual([{ id: 'tokyo-museum', day: 3 }])
  await page.locator('.trip-feedback').getByRole('button', { name: en.tools.undo, exact: true }).click()
  await expect(page.locator('.trip-empty-intro')).toBeVisible()
  expect(await storedTrip(page)).toEqual(emptyTrip)
})

test('keyboard guide application returns to its opener and preserves existing visits, stays and Undo', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const original: Trip = {
    ...emptyTrip,
    title: 'Example plan',
    items: [{ id: 'gion', day: 2, note: 'Keep this visit' }],
    stays: [{ id: 'example-stay', name: 'Example hotel', from: 1, to: 2 }],
  }
  await page.goto('/en/prefectures/kyoto#suggested-plan')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: original })
  const apply = page.locator('#suggested-plan .apply-plan > button')
  const preview = page.locator('#suggested-plan .apply-plan > .import-preview')
  await apply.focus()
  await page.keyboard.press('Enter')
  await expect(preview.getByRole('heading', { name: en.tools.preview, exact: true })).toBeFocused()
  await preview.getByRole('button', { name: en.tools.applyConfirm, exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(preview).toHaveCount(0)
  await expect(apply).toBeFocused()
  await expect(apply).toBeInViewport({ ratio: 1 })
  await expect(page).toHaveURL('/en/prefectures/kyoto#suggested-plan')
  const saved = await storedTrip(page)
  expect(saved.items.length).toBeGreaterThan(original.items.length)
  expect(saved.items.find((item) => item.id === 'gion')).toEqual(original.items[0])
  expect(saved.stays).toEqual(original.stays)
  await page.locator('.trip-feedback').getByRole('button', { name: en.tools.undo, exact: true }).click()
  await expect.poll(() => storedTrip(page)).toEqual(original)
})
