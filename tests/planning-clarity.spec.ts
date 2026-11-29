import fs from 'node:fs/promises'
import type { Download, Page } from '@playwright/test'
import { readStorage, test, expect, openDetails, expectElementBeforeText, getTestDictionary } from './fixtures'
import { emptyTrip, tripKey, type Trip } from '../src/lib/trip'
import { fieldReview, visitDetails, visitSource, type Visit } from '../src/data/visit-details'
import { i18n } from '../src/i18n/config'
import en from '../src/i18n/dictionaries/en.json'
import ja from '../src/i18n/dictionaries/ja.json'
import th from '../src/i18n/dictionaries/th.json'

const languages = [
  ['en', en],
  ['ja', ja],
  ['th', th],
] as const
const libraryKey = 'japan-travel-library-v1'
const fixture: Trip = {
  ...emptyTrip,
  days: 3,
  title: 'Example / 旅 / ทริป',
  startDate: '2026-11-01',
  base: 'Example base address',
  travelers: 2,
  notes: { 1: 'Private day note / 予約 / บันทึก' },
  budget: { stay: 30000, food: 5000 },
  fx: { currency: 'THB', rate: 0.25, date: '2026-10-31' },
  preparation: ['documents'],
  stays: [
    { id: 'old', name: 'Old hotel', address: 'Tokyo Station', from: 1, to: 2 },
    { id: 'new', name: 'New hotel', address: 'Kyoto Station', from: 2, to: 4 },
  ],
  items: [
    { id: 'gion', day: 2, time: '10:00', note: 'Private visit note' },
    { id: 'kiyomizu', day: 2 },
    { id: 'sensoji', day: 0 },
    {
      id: `custom-${'b'.repeat(32)}`,
      day: 1,
      custom: {
        name: 'Example personal hotel',
        address: 'Example personal address',
        coordinates: [34.9858, 135.7588],
      },
    },
  ],
}

const storedTrip = async (page: Page) =>
  (JSON.parse((await readStorage(page, tripKey))!) as Trip)

async function seed(page: Page, trip: Trip) {
  await page.evaluate(
    async ({ key, trip }) => {
      await window.seedTestStorage(key, JSON.stringify(trip))
      dispatchEvent(new Event('trip-change'))
    },
    { key: tripKey, trip },
  )
}

async function downloadText(download: Download) {
  return fs.readFile((await download.path())!, 'utf8')
}

test('event validity is inclusive and distinct from review age without changing sibling provenance or unknown fields', () => {
  const text = {
    en: 'Example fact', ja: 'Example fact', th: 'Example fact', ko: 'Example fact',
    'zh-CN': 'Example fact', vi: 'Example fact', fr: 'Example fact', es: 'Example fact',
  }
  const visit: Visit = {
    source: 'https://example.test/visit',
    reviewedAt: '2030-01-01',
    booking: text,
    hours: text,
    accessibility: text,
    fieldSources: {
      booking: {
        source: 'https://example.test/event',
        reviewedAt: '2030-01-01',
        validThrough: '2030-02-01',
        applicablePeriods: [{ from: '2030-01-01', through: '2030-02-01' }],
      },
      hours: {
        source: 'https://example.test/hours',
        reviewedAt: '2030-01-15',
      },
    },
  }
  expect(fieldReview(visit, 'booking', '2030-01-31')).toMatchObject({
    status: 'reviewed',
    reviewedAt: '2030-01-01',
    validThrough: '2030-02-01',
    nextReviewBy: '2030-01-31',
  })
  expect(fieldReview(visit, 'booking', '2030-02-01').status).toBe('overdue')
  expect(fieldReview(visit, 'booking', '2030-02-02')).toMatchObject({
    status: 'expired',
    reviewedAt: '2030-01-01',
    validThrough: '2030-02-01',
  })
  expect(visitSource(visit, 'hours')).toEqual({
    source: 'https://example.test/hours', reviewedAt: '2030-01-15',
  })
  expect(fieldReview(visit, 'hours', '2030-02-02').status).toBe('reviewed')
  expect(fieldReview(visit, 'accessibility', '2030-02-02').status).toBe('reviewed')
  for (const field of ['access', 'entrance', 'admission'] as const)
    expect(fieldReview(visit, field, '2030-02-02')).toEqual({ status: 'unverified' })
  expect(
    fieldReview({ ...visit, booking: undefined }, 'booking', '2030-02-02'),
  ).toEqual({ status: 'unverified' })
})

test('published Kyoto and Kiyomizu provenance retains explicit review sources and dates', () => {
  const museum = visitDetails['kyoto-museum']
  const temple = visitDetails.kiyomizu
  expect(visitSource(museum, 'booking')).toEqual({
    source: 'https://www.kyohaku.go.jp/eng/',
    reviewedAt: '2026-11-19',
    validThrough: '2026-11-29',
    applicablePeriods: [{ from: '2026-10-06', through: '2026-11-29' }],
  })
  expect(visitSource(museum, 'hours')).toEqual({
    source: 'https://www.kyohaku.go.jp/eng/visit/info/',
    reviewedAt: '2026-11-26',
  })
  expect(visitSource(museum, 'accessibility')).toEqual({
    source: 'https://www.kyohaku.go.jp/eng/visit/accessibility/',
    reviewedAt: '2026-10-31',
  })
  expect(visitSource(temple, 'booking')).toEqual({
    source: 'https://www.kiyomizudera.or.jp/event/yakan.php',
    reviewedAt: '2026-11-19',
    validThrough: '2026-11-30',
    applicablePeriods: [
      { from: '2026-03-27', through: '2026-04-05' },
      { from: '2026-08-14', through: '2026-08-16' },
      { from: '2026-11-21', through: '2026-11-30' },
    ],
  })
  expect(visitSource(temple, 'entrance')).toEqual({
    source: 'https://www.kiyomizudera.or.jp/faq/',
    reviewedAt: '2026-11-16',
  })
  expect(visitSource(temple, 'accessibility')).toEqual({
    source: 'https://www.kiyomizudera.or.jp/en/faq/',
    reviewedAt: '2026-10-26',
  })
  expect(visitSource(temple, 'admission')).toEqual({
    source: 'https://ja.kyoto.travel/times/morning/article/single.php?id=84',
    reviewedAt: '2026-11-24',
  })
  const inari = visitDetails['pref:kyoto:fushimi-inari-taisha']
  for (const field of ['hours', 'admission'] as const) {
    expect(visitSource(inari, field)).toEqual({
      source: 'https://marutto.kyoto.travel/modelcourse/fushimi-kizuriv-cycling/',
      reviewedAt: '2026-11-24',
    })
    expect(fieldReview(inari, field, '2026-11-24')).toMatchObject({
      status: 'reviewed',
      nextReviewBy: '2026-12-24',
    })
    expect(Object.keys(inari[field]!).sort()).toEqual([...i18n.locales].sort())
    for (const locale of i18n.locales) expect(inari[field]![locale].trim()).toBeTruthy()
    expect(inari.notApplicable?.[field]).toBeUndefined()
  }
  expect(inari.hours!.en).toContain('grounds as open 24 hours')
  expect(inari.admission!.en).toContain('ordinary shrine visits as free')
  for (const field of ['booking', 'accessibility'] as const) {
    expect(inari[field]).toBeUndefined()
    expect(inari.notApplicable?.[field]).toBeUndefined()
    expect(fieldReview(inari, field, '2026-11-24')).toEqual({ status: 'unverified' })
  }
})

test('resolved direction origins remain visible with the controls closed in every language', async ({
  page,
}) => {
  test.setTimeout(60_000)
  for (const [lang, copy] of languages) {
    await page.goto(`/${lang}/my-trip`)
    await seed(page, fixture)
    const directions = page.locator(
      '.trip-day[aria-labelledby="trip-day-2"] li[data-place-id="kiyomizu"] .trip-directions',
    )
    const summary = directions.locator('.trip-origin-summary')
    const controls = directions.locator('.place-extra-actions')
    const select = controls.getByRole('combobox')
    const link = directions.locator(':scope > a')
    await expect(summary).toBeVisible()
    const previousName = await page.locator(
      '.trip-day[aria-labelledby="trip-day-2"] li[data-place-id="gion"] h3',
    ).innerText()
    await expect(summary).toHaveText(
      `${copy.tools.origin}: ${copy.tools.originPrevious}: ${previousName}`,
    )
    await expect(controls).not.toHaveAttribute('open')
    let route = new URL((await link.getAttribute('href'))!)
    expect(route.searchParams.get('origin')).toBe('祇園 京都府 日本')
    for (const choice of [
      { value: 'device', label: copy.tools.originDevice, origin: null },
      {
        value: 'base',
        label: `${copy.tools.originBase}: ${fixture.base}`,
        origin: fixture.base!,
      },
      {
        value: 'stay:old',
        label: `${copy.tools.originCheckout}: Old hotel`,
        origin: 'Old hotel Tokyo Station',
      },
      {
        value: 'stay:new',
        label: `${copy.tools.originStay}: New hotel`,
        origin: 'New hotel Kyoto Station',
      },
      { value: 'manual', label: copy.tools.originManualEmpty, origin: null },
    ]) {
      await openDetails(controls)
      await select.selectOption(choice.value)
      await controls.locator(':scope > summary').click()
      await expect(summary).toBeVisible()
      await expect(summary).toHaveText(`${copy.tools.origin}: ${choice.label}`)
      route = new URL((await link.getAttribute('href'))!)
      expect(route.origin).toBe('https://www.google.com')
      expect(route.searchParams.get('origin')).toBe(choice.origin)
      expect(route.searchParams.get('travelmode')).toBe('transit')
    }
    await openDetails(controls)
    await controls
      .getByLabel(copy.tools.originAddress, { exact: true })
      .fill('   ')
    await expect(summary).toContainText(copy.tools.originManualEmpty)
    expect(
      new URL((await link.getAttribute('href'))!).searchParams.has('origin'),
    ).toBe(false)
    await controls
      .getByLabel(copy.tools.originAddress, { exact: true })
      .fill('  Example other address  ')
    await controls.locator(':scope > summary').click()
    await expect(summary).toHaveText(
      `${copy.tools.origin}: ${copy.tools.originManual}: Example other address`,
    )
    expect(
      new URL((await link.getAttribute('href'))!).searchParams.get('origin'),
    ).toBe('Example other address')
    await openDetails(controls)
    await select.selectOption('stay:new')
    await controls.locator(':scope > summary').click()
    await seed(page, {
      ...fixture,
      stays: fixture.stays!.filter((stay) => stay.id !== 'new'),
    })
    await expect(summary).toHaveText(
      `${copy.tools.origin}: ${copy.tools.originDevice}`,
    )
    expect(
      new URL((await link.getAttribute('href'))!).searchParams.has('origin'),
    ).toBe(false)
  }
})

test('calendar scope and export purposes stay clear and controls fit narrow layouts in every language', async ({
  page,
}) => {
  test.setTimeout(90_000)
  for (const [lang, copy] of languages) {
    await page.goto(`/${lang}/my-trip`)
    await seed(page, fixture)
    const preview = page.locator('.trip-tools > .export-preview')
    await openDetails(preview)
    await expect(preview.locator('.export-purpose > div')).toHaveCount(4)
    await expect(preview.locator('.export-purpose')).toContainText(
      copy.tools.backupHelp,
    )
    await expect(preview.locator('.export-purpose')).toContainText(
      copy.tools.offlineHelp,
    )
    await expect(preview.locator('.export-purpose')).toContainText(
      copy.tools.shareExportHelp,
    )
    await page.getByLabel(copy.tools.sanitized, { exact: true }).check()
    await expect(preview).toContainText(copy.tools.publicExports)
    await preview
      .getByRole('link', { name: copy.tools.calendar, exact: true })
      .click()
    const extras = page.locator('#trip-more-tools')
    const calendar = page.locator('#trip-calendar')
    await expect(extras).toHaveAttribute('open', '')
    await expect(calendar).toHaveAttribute('open', '')
    for (const [label, count] of [
      [copy.tools.calendarTimed, 1],
      [copy.tools.calendarAllDay, 2],
      [copy.tools.calendarExcluded, 1],
    ] as const)
      await expect(
        calendar
          .locator('.calendar-counts > div')
          .filter({ has: page.getByText(label, { exact: true }) })
          .locator('dd'),
      ).toHaveText(String(count))
    await expect(
      calendar.getByLabel(copy.tools.calendarNotes, { exact: true }),
    ).not.toBeChecked()
    const received = page.waitForEvent('download')
    await calendar
      .getByRole('button', { name: copy.tools.calendar, exact: true })
      .click()
    const contents = await downloadText(await received)
    expect(contents.match(/BEGIN:VEVENT/g)).toHaveLength(3)
    expect(contents.match(/DTSTART;VALUE=DATE:/g)).toHaveLength(2)
    expect(contents).toContain('DTSTART:20261102T010000Z')
    expect(contents).toContain('Example personal hotel')
    expect(contents).not.toContain('Private visit note')
    expect(contents).not.toContain('SUMMARY:Sensoji')
    expect(await storedTrip(page)).toEqual(fixture)

    for (const panel of await extras.locator(':scope > .budget-panel').all())
      await openDetails(panel)
    for (const [width, theme] of [[320, 'light'], [390, 'dark']] as const) {
      await page.setViewportSize({ width, height: 844 })
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      const targets = extras.locator(
        'button, select, .budget-panel > summary, label:has(> input[type="checkbox"])',
      )
      for (const target of await targets.all()) {
        if (!(await target.isVisible())) continue
        const box = await target.boundingBox()
        expect(
          box!.height,
          `${lang}/${width}/${theme} target height`,
        ).toBeGreaterThanOrEqual(43.99)
        expect(
          box!.width,
          `${lang}/${width}/${theme} target width`,
        ).toBeGreaterThanOrEqual(43.99)
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${lang}/${width}/${theme} horizontal overflow`,
      ).toBe(true)
    }
  }
})

test('only a pristine editor starts collapsed while metadata, notes, drafts and import paths remain available', async ({
  page,
}) => {
  test.setTimeout(90_000)
  page.on('dialog', (dialog) => dialog.accept())
  const advanced = page.locator('.trip-advanced')
  const advancedContent = advanced.locator('#trip-advanced-content')
  const advancedToggle = advanced.locator('.trip-advanced-toggle')
  for (const [lang, copy] of languages) {
    await page.goto(`/${lang}/my-trip`)
    await expect(advanced).toHaveAttribute('data-pristine', 'true')
    await expect(advancedContent).toBeHidden()
    await expect(advancedToggle).toHaveAccessibleName(copy.tools.advancedPlan)
    await expect(advancedToggle).toHaveAttribute('aria-expanded', 'false')
    await expect(advancedToggle).toHaveAttribute('aria-controls', 'trip-advanced-content')
    await expect(page.locator('.planner-toolbar')).toBeHidden()
    await expect(page.getByLabel(copy.tools.title, { exact: true })).toBeVisible()
    await expect(page.locator('.personal-stop > summary')).toBeVisible()
    await expect(
      page.getByRole('button', { name: copy.tools.backup, exact: true }),
    ).toBeVisible()
  }
  await page.goto('/en/my-trip')
  await advancedToggle.focus()
  await page.keyboard.press('Enter')
  await expect(advancedToggle).toHaveAttribute('aria-expanded', 'true')
  const note = advanced
    .locator('.trip-day[aria-labelledby="trip-day-1"]')
    .getByLabel(en.tools.notes, { exact: true })
  await note.fill('Notes without visits')
  await expect(note).toBeFocused()
  await expect(advanced).toHaveAttribute('data-pristine', 'false')
  await expect(advancedContent).toBeVisible()
  await expect(advancedToggle).toBeHidden()
  await page.reload()
  await expect(note).toHaveValue('Notes without visits')

  for (const patch of [
    { stays: [{ id: 'stay', name: 'Example hotel', from: 1, to: 2 }] },
    { budget: { food: 0 } },
    { fx: fixture.fx },
    { preparation: ['documents'] },
    { title: '' },
    { stays: [] },
    { days: 3 },
  ] satisfies Partial<Trip>[]) {
    const trip = { ...emptyTrip, ...patch }
    await seed(page, trip)
    await page.reload()
    await expect(advanced).toHaveAttribute('data-pristine', 'false')
    await expect(advancedContent).toBeVisible()
    await expect(page.locator('.planner-toolbar')).toBeVisible()
    expect(await storedTrip(page)).toEqual(trip)
  }
  await seed(page, emptyTrip)
  for (const hash of ['trip-tools', 'trip-import']) {
    await page.goto(`/en/my-trip#${hash}`)
    await page.reload()
    await expect(page.locator(`#${hash}`)).toBeInViewport()
    await expect(advancedContent).toBeHidden()
  }
  await page.locator('#trip-import input').setInputFiles({
    name: 'incoming.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({ ...emptyTrip, title: 'Incoming example' }),
    ),
  })
  const incoming = page.locator('.trip-tools > .import-preview')
  await expect(incoming).toBeVisible()
  await expect(incoming).toContainText('Incoming example')
  expect(await storedTrip(page)).toEqual(emptyTrip)
  await incoming.getByRole('button', { name: en.tools.cancel, exact: true }).click()
  const budget = page.locator('.trip-tools > .budget-panel').filter({
    has: page.getByLabel(en.tools.travelers, { exact: true }),
  })
  await openDetails(budget)
  await budget.getByLabel(en.tools.travelers, { exact: true }).fill('0')
  await expect(advanced).toHaveAttribute('data-pristine', 'false')
  await expect(advancedContent).toBeVisible()
  await expect(page.locator('.save-status')).toHaveText(en.tools.pendingDrafts)
  await expect(
    page.getByRole('button', { name: en.tools.backup, exact: true }),
  ).toBeDisabled()
  await page.reload()
  await expect(advancedContent).toBeVisible()
  await openDetails(budget)
  await expect(
    budget.getByLabel(en.tools.travelers, { exact: true }),
  ).toHaveValue('0')
  expect(await storedTrip(page)).toEqual(emptyTrip)
})

test('first offline use can export full JSON, readable HTML and a saved-copy library without another network request', async ({
  page,
  context,
}) => {
  test.setTimeout(60_000)
  await page.goto('/en/my-trip')
  await expect(page.locator('.trip-empty-intro')).toBeVisible()
  expect(await readStorage(page, tripKey)).toBeNull()
  await expect(page.getByText(en.tools.savedLocal, { exact: true })).toHaveCount(0)
  await expect(page.locator('.trip-extras')).not.toHaveAttribute('open')
  await context.setOffline(true)
  await seed(page, fixture)
  const jsonDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: en.tools.backup, exact: true }).click()
  expect(JSON.parse(await downloadText(await jsonDownload))).toEqual(fixture)
  const htmlDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: en.tools.offline, exact: true }).click()
  const html = await downloadText(await htmlDownload)
  expect(html).not.toMatch(/<script\b/i)
  const offline = await context.newPage()
  await offline.setContent(html)
  await expect(offline.locator('body')).toContainText(fixture.title!)
  await expect(offline.locator('body')).toContainText('Example personal hotel')
  await expect(offline.locator('body')).toContainText(
    'Private day note / 予約 / บันทึก',
  )
  await offline.close()
  await openDetails(page.locator('.trip-extras'))
  const library = page.locator('.trip-library')
  await openDetails(library)
  await library
    .getByRole('button', { name: en.tools.saveCopy, exact: true })
    .click()
  await expect(library.locator('li')).toHaveCount(1)
  const libraryDownload = page.waitForEvent('download')
  await library
    .getByRole('button', { name: en.tools.libraryExport, exact: true })
    .click()
  const rows = JSON.parse(await downloadText(await libraryDownload))
  expect(rows).toHaveLength(1)
  expect(rows[0].trip).toEqual(fixture)
  expect(
    JSON.parse(
      (await readStorage(page, libraryKey))!,
    ),
  ).toEqual(rows)
  expect(await storedTrip(page)).toEqual(fixture)
  await context.setOffline(false)
})

test('expired event claims, current checks and unknown facts remain distinct in every language', async ({
  page,
}) => {
  test.setTimeout(60_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydration|hydrated|server rendered HTML/i.test(message.text())) errors.push(message.text())
  })
  await page.clock.setFixedTime(new Date('2026-11-29T14:59:59Z'))
  await page.goto('/en/prefectures/kyoto#place-kyoto-museum')
  const boundaryMuseum = page.locator('#place-kyoto-museum > .visit-details')
  await openDetails(boundaryMuseum)
  const boundaryBooking = boundaryMuseum.locator('.visit-facts > div').filter({ has: page.getByText(en.tools.booking, { exact: true }) })
  await expect(boundaryBooking).toHaveAttribute('data-review-status', 'reviewed')
  await expect(boundaryBooking).not.toContainText(en.tools.claimExpired)
  await expectElementBeforeText(boundaryBooking, '.field-source a', visitDetails['kyoto-museum'].booking!.en, false)
  // November 30 begins in Japan while the UTC date is still November 29.
  await page.clock.setFixedTime(new Date('2026-11-29T15:00:00Z'))
  for (const lang of i18n.locales) {
    const copy = getTestDictionary(lang)
    await page.goto(`/${lang}/prefectures/kyoto#place-kyoto-museum`)
    const museum = page.locator('#place-kyoto-museum > .visit-details')
    await openDetails(museum)
    const booking = museum.locator('.visit-facts > div').filter({
      has: page.getByText(copy.tools.booking, { exact: true }),
    })
    await expect(booking).toHaveAttribute('data-review-status', 'expired')
    await expect(booking).toContainText(copy.tools.claimExpired)
    await expect(booking.locator('dd > :first-child')).toContainText(copy.tools.claimExpired)
    await expect(booking.locator('dd > :first-child a')).toHaveAttribute('href', 'https://www.kyohaku.go.jp/eng/')
    await expect(booking).toContainText(copy.tools.validThrough)
    await expect(booking.locator('time[datetime="2026-11-19"]')).toBeVisible()
    await expect(booking.locator('.field-source time[datetime="2026-11-29"]')).toBeVisible()
    await expect(booking.locator('.field-source a')).toHaveAttribute(
      'href',
      'https://www.kyohaku.go.jp/eng/',
    )
    await expectElementBeforeText(booking, '.field-source', visitDetails['kyoto-museum'].booking![lang])
    await expectElementBeforeText(booking, '.field-source a', visitDetails['kyoto-museum'].booking![lang])
    await expectElementBeforeText(booking, '[data-applicability]', visitDetails['kyoto-museum'].booking![lang])
    const hours = museum.locator('.visit-facts > div').filter({
      has: page.getByText(copy.tools.hours, { exact: true }),
    })
    await expect(hours).toHaveAttribute('data-review-status', 'reviewed')
    await expect(hours).toContainText(copy.tools.reviewCurrent)
    await expect(hours).not.toContainText(copy.tools.claimExpired)
    await expect(hours.locator('time')).toHaveAttribute('datetime', '2026-11-26')
    const temple = page.locator('#place-kiyomizu > .visit-details')
    await openDetails(temple)
    const currentBooking = temple.locator('.visit-facts > div').filter({ has: page.getByText(copy.tools.booking, { exact: true }) })
    await expect(currentBooking).toHaveAttribute('data-review-status', 'reviewed')
    await expect(currentBooking).toContainText(copy.tools.reviewCurrent)
    await expect(currentBooking.locator('.field-source time').first()).toHaveAttribute('datetime', '2026-11-19')
    await expect(currentBooking).not.toContainText(copy.tools.claimExpired)
    await expectElementBeforeText(currentBooking, '.field-source a', visitDetails.kiyomizu.booking![lang], false)
    const inari = page.locator(
      '[id="place-pref:kyoto:fushimi-inari-taisha"] > .visit-details',
    )
    await openDetails(inari)
    const unknown = inari.locator('.visit-facts > div').filter({
      has: page.getByText(copy.tools.booking, { exact: true }),
    })
    await expect(unknown).toHaveAttribute('data-review-status', 'unverified')
    await expect(unknown).toContainText(copy.tools.verify)
    await expect(unknown.locator('.field-source')).toHaveCount(0)
  }
  await page.clock.setFixedTime(new Date('2026-11-30T15:00:00Z'))
  await page.goto('/en/prefectures/kyoto#place-kiyomizu')
  const expiredTemple = page.locator('#place-kiyomizu > .visit-details')
  await openDetails(expiredTemple)
  const expiredBooking = expiredTemple.locator('.visit-facts > div').filter({ has: page.getByText(en.tools.booking, { exact: true }) })
  await expect(expiredBooking).toHaveAttribute('data-review-status', 'expired')
  await expect(expiredBooking.locator('dd > :first-child')).toContainText(en.tools.claimExpired)
  await expect(expiredBooking.locator('.field-source time').last()).toHaveAttribute('datetime', '2026-11-30')
  await expectElementBeforeText(expiredBooking, '.field-source a', visitDetails.kiyomizu.booking!.en)
  expect(errors).toEqual([])
})
