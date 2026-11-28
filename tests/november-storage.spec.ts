import type { Locator, Page } from '@playwright/test'
import { readStorage, test, expect, openDetails } from './fixtures'
import { emptyTrip, tripKey } from '../src/lib/trip'
import en from '../src/i18n/dictionaries/en.json'
import th from '../src/i18n/dictionaries/th.json'
import fr from '../src/i18n/dictionaries/fr.json'

const lockKey = `japan-travel:storage:${tripKey}`
async function stored(page: Page) {
  // Deliberately inspect the pre-commit value while another tab holds the lock.
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), tripKey)
}
async function hold(page: Page) {
  await page.evaluate((key) => new Promise<void>((acquired) => {
    void navigator.locks.request(key, () => new Promise<void>((release) => {
      Object.assign(window, { releaseStorageLock: release })
      acquired()
    }))
  }), lockKey)
}
async function release(page: Page) {
  await page.evaluate(() => (window as unknown as { releaseStorageLock: () => void }).releaseStorageLock())
  await page.evaluate((key) => navigator.locks.request(key, () => true), lockKey)
}
async function queued(page: Page, count: number) {
  await expect.poll(() => page.evaluate(async (key) =>
    (await navigator.locks.query()).pending?.filter((lock) => lock.name === key).length,
  lockKey)).toBe(count)
}

async function expectRetryVisible(control: Locator) {
  await expect.poll(() => control.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const header = document.querySelector('.site-header')!.getBoundingClientRect()
    const alert = document.querySelector('.trip-error-toast')?.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    return {
      fullyVisible: rect.left >= 0 && rect.right <= innerWidth &&
        rect.top >= header.bottom && rect.bottom <= innerHeight,
      clearsAlert: !alert || rect.bottom <= alert.top || rect.top >= alert.bottom ||
        rect.right <= alert.left || rect.left >= alert.right,
      receivesPointer: hit === element || (hit !== null && element.contains(hit)),
      top: rect.top, bottom: rect.bottom, headerBottom: header.bottom,
      alertTop: alert?.top, alertBottom: alert?.bottom,
    }
  })).toMatchObject({ fullyVisible: true, clearsAlert: true, receivesPointer: true })
}

test('two queued saves of the same place commit once and only the first tab can Undo', async ({ page, context, browserName }) => {
  const original = { ...emptyTrip, title: 'Original' }
  await page.goto('/en/destinations/kyoto')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: original })
  const other = await context.newPage()
  await other.goto('/en/destinations/kyoto')
  // The duplicate is a read-only operation even when either persistence layer refuses writes.
  await other.evaluate((key) => {
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (this === localStorage && name === key) throw new DOMException('Full', 'QuotaExceededError')
      setItem.call(this, name, value)
    }
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value, name) {
      if (name === key) throw new DOMException('Full', 'QuotaExceededError')
      return put.call(this, value, name)
    }
  }, tripKey)
  await hold(page)
  const saveName = `${en.trip.save}: Gion`
  await page.getByRole('button', { name: saveName, exact: true }).click()
  await queued(page, 1)
  await other.getByRole('button', { name: saveName, exact: true }).click()
  await queued(page, 2)
  expect(await stored(page)).toEqual(original)
  await release(page)

  const feedback = page.locator('.trip-feedback')
  const undo = feedback.getByRole('button', { name: en.tools.undo, exact: true })
  await expect(feedback).toContainText(en.trip.added)
  await expect(undo).toBeEnabled()
  await expect(page.locator('.trip-error-toast')).toHaveCount(0)
  const otherFeedback = other.locator('.trip-feedback')
  const alreadySaved = otherFeedback.getByText(en.trip.saved, { exact: true })
  const otherAlert = other.locator('.trip-error-toast')
  if (browserName === 'webkit') {
    // A stale Web Storage cache must still fail closed against the newer checkpoint.
    await expect(alreadySaved.or(otherAlert)).toBeVisible()
    if (await otherAlert.count()) await expect(otherAlert).toContainText(en.tools.conflict)
    else await expect(alreadySaved).toBeVisible()
  } else {
    await expect(alreadySaved).toBeVisible()
    await expect(otherAlert).toHaveCount(0)
  }
  await expect(otherFeedback.getByRole('button', { name: en.tools.undo, exact: true })).toHaveCount(0)
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual({ ...original, items: [{ id: 'gion', day: 0 }] })

  await undo.click()
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual(original)
  await other.locator('.header-trip:visible, .mobile-task-nav a[href="/en/my-trip"]:visible').click()
  await expect(other.locator('.trip-file-actions').getByRole('button', { name: en.tools.undo, exact: true })).toBeDisabled()
})

test('a queued quick removal cannot erase a visit scheduled in another tab', async ({ page, context }) => {
  await page.goto('/en/my-trip')
  const original = { ...emptyTrip, items: [{ id: 'gion', day: 0 }] }
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: original })
  const other = await context.newPage()
  await other.goto('/en/destinations/kyoto')
  await hold(page)
  await page.getByRole('combobox', { name: `${en.trip.assign}: Gion`, exact: true }).selectOption('2')
  await queued(page, 1)
  await other.getByRole('button', { name: `${en.trip.remove}: Gion`, exact: true }).click()
  await queued(page, 2)
  expect(await stored(page)).toEqual(original)
  await release(page)

  await expect(page.locator('.trip-day[aria-labelledby="trip-day-2"] li[data-place-id="gion"]')).toHaveCount(1)
  await expect(other.locator('.trip-error-toast')).toContainText(en.tools.conflict)
  await expect(other.locator('.trip-feedback button')).toHaveCount(0)
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual({ ...original, items: [{ id: 'gion', day: 2 }] })
})

test('simultaneous native saves from two tabs keep both places and stale Undo cannot overwrite a later commit', async ({ page, context }) => {
  const other = await context.newPage()
  await Promise.all([page.goto('/en/destinations/kyoto'), other.goto('/en/destinations/tokyo')])
  const trigger = (tab: Page, name: string, deadline: number) => tab.evaluate(({ name, deadline }) => new Promise<boolean>((resolve) => {
    setTimeout(() => {
      const button = Array.from(document.querySelectorAll('button')).find((element) => element.getAttribute('aria-label') === name)
      if (!button || button.disabled) { resolve(false); return }
      button.click()
      resolve(true)
    }, Math.max(0, deadline - Date.now()))
  }), { name, deadline })
  for (let round = 0; round < 5; round++) {
    await page.evaluate(async ({ key, trip }) => {
      await window.seedTestStorage(key, JSON.stringify(trip))
      dispatchEvent(new Event('trip-change'))
    }, { key: tripKey, trip: emptyTrip })
    await Promise.all([
      expect(page.getByRole('button', { name: `${en.trip.save}: Gion`, exact: true })).toBeVisible(),
      expect(other.getByRole('button', { name: `${en.trip.save}: Sensoji`, exact: true })).toBeVisible(),
      expect(page.getByRole('button', { name: `${en.trip.save}: Gion`, exact: true })).toBeEnabled(),
      expect(other.getByRole('button', { name: `${en.trip.save}: Sensoji`, exact: true })).toBeEnabled(),
    ])
    const deadline = Date.now() + 80
    expect(await Promise.all([
      trigger(page, `${en.trip.save}: Gion`, deadline),
      trigger(other, `${en.trip.save}: Sensoji`, deadline),
    ])).toEqual([true, true])
    await readStorage(page, tripKey)
    await readStorage(other, tripKey)
    const current = JSON.parse((await readStorage(page, tripKey))!)
    if (current.items.length !== 2) {
      // A stale browser cache must produce a visible conflict, never silent loss.
      expect(current.items).toHaveLength(1)
      const missingGion = !current.items.some((item: { id: string }) => item.id === 'gion')
      const rejected = missingGion ? page : other
      await expect(rejected.locator('.trip-error-toast')).toContainText(en.tools.conflict)
      await rejected.reload()
      await rejected.getByRole('button', { name: `${en.trip.save}: ${missingGion ? 'Gion' : 'Sensoji'}`, exact: true }).click()
    }
    await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).items.map((item: { id: string }) => item.id).sort()).toEqual(['gion', 'sensoji'])
  }
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: emptyTrip })
  await page.getByRole('button', { name: `${en.trip.save}: Gion`, exact: true }).click()
  await expect.poll(async () => (await stored(page)).items.length).toBe(1)
  await other.getByRole('button', { name: `${en.trip.save}: Sensoji`, exact: true }).click()
  await expect.poll(async () => (await stored(page)).items.length).toBe(2)
  await page.locator('.trip-feedback').getByRole('button', { name: en.tools.undo, exact: true }).click()
  await expect(page.locator('.trip-error-toast')).toContainText(en.tools.conflict)
  expect((await stored(page)).items.map((item: { id: string }) => item.id).sort()).toEqual(['gion', 'sensoji'])
  await other.close()
})

test('queued field edits remain drafts, discard cancels the write, and rapid typing saves only the current value', async ({ page, context }) => {
  await page.goto('/en/my-trip')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify({ ...trip, title: 'Original' }))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: emptyTrip })
  const other = await context.newPage()
  await other.goto('/en/about')
  await hold(other)
  const title = page.locator('[data-trip-field="title"]')
  await title.fill('Discard this pending edit')
  await expect(page.locator('.trip-drafts')).toContainText(en.tools.title)
  expect((await stored(page)).title).toBe('Original')
  await openDetails(page.locator('.trip-drafts'))
  await page.locator('.trip-drafts').getByRole('button', { name: en.tools.discardDraft, exact: true }).click()
  await release(other)
  expect((await stored(page)).title).toBe('Original')
  await hold(other)
  await title.fill('')
  await title.pressSequentially('Rapid pending text')
  await expect(title).toHaveValue('Rapid pending text')
  expect((await stored(page)).title).toBe('Original')
  await release(other)
  await expect.poll(async () => (await stored(page)).title).toBe('Rapid pending text')
  await expect(page.locator('.trip-drafts')).toHaveCount(0)
  await title.blur()
  await page.locator('.trip-file-actions button').first().click()
  await expect.poll(async () => (await stored(page)).title).toBe('Original')
  await other.close()
})

test('a queued day assignment preserves a new focus target chosen while saving', async ({ page, context }) => {
  await page.goto('/en/my-trip')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify({ ...trip, items: [{ id: 'gion', day: 0 }] }))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: emptyTrip })
  const other = await context.newPage()
  await other.goto('/en/about')
  await hold(other)
  await page.getByRole('combobox', { name: `${en.trip.assign}: Gion`, exact: true }).selectOption('2')
  const next = page.locator('.trip-task-links a[href="#trip-tools"]')
  await next.focus()
  await release(other)
  await expect(page.locator('.trip-day[aria-labelledby="trip-day-2"] li[data-place-id="gion"]')).toHaveCount(1)
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await expect(next).toBeFocused()
  expect(JSON.parse((await readStorage(page, tripKey))!).items).toEqual([{ id: 'gion', day: 2 }])
  await other.close()
})

test('missing Web Locks fails safely while the existing trip can still be downloaded', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined }))
  await page.goto('/en/destinations/kyoto')
  await page.getByRole('button', { name: `${en.trip.save}: Gion`, exact: true }).click()
  await expect(page.locator('.trip-error-toast')).toContainText(en.tools.storageLockUnavailable)
  expect(await readStorage(page, tripKey)).toBeNull()
  await page.goto('/en/my-trip#trip-tools')
  await expect(page.locator('#trip-tools')).toBeInViewport()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: en.tools.backup, exact: true }).click()
  expect((await download).suggestedFilename()).toMatch(/\.json$/)
})

test('a stale Web Storage cache is rejected against the committed checkpoint and a reload can retry safely', async ({ page }) => {
  await page.goto('/en/destinations/kyoto')
  await page.getByRole('button', { name: `${en.trip.save}: Gion`, exact: true }).click()
  await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).items).toEqual([{ id: 'gion', day: 0 }])
  await page.goto('/en/destinations/tokyo')
  await page.evaluate(({ key, trip }) => {
    const read = Storage.prototype.getItem
    Object.assign(window, { realStorageRead: read })
    Storage.prototype.getItem = function (name) {
      return this === localStorage && name === key ? JSON.stringify(trip) : read.call(this, name)
    }
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: emptyTrip })
  await page.getByRole('button', { name: `${en.trip.save}: Sensoji`, exact: true }).click()
  await expect(page.locator('.trip-error-toast')).toContainText(en.tools.conflict)
  expect(JSON.parse((await readStorage(page, tripKey))!).items).toEqual([{ id: 'gion', day: 0 }])
  await page.reload()
  expect((await stored(page)).items).toEqual([{ id: 'gion', day: 0 }])
  await page.getByRole('button', { name: `${en.trip.save}: Sensoji`, exact: true }).click()
  await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).items.map((item: { id: string }) => item.id).sort()).toEqual(['gion', 'sensoji'])
})

test('a checkpoint failure rolls back the mirror, keeps the draft and preserves the earlier Undo', async ({ page }) => {
  await page.goto('/en/my-trip')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: { ...emptyTrip, title: 'Original' } })
  const title = page.locator('[data-trip-field="title"]')
  await title.fill('Saved title')
  await readStorage(page, tripKey)
  await expect(page.locator('#trip-drafts')).toHaveCount(0)
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    Object.assign(window, { realCheckpointPut: put })
    IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError') }
  })
  await title.fill('Keep this draft')
  await expect(page.locator('.trip-error-toast')).toContainText(en.trip.error)
  expect((await stored(page)).title).toBe('Saved title')
  await expect(title).toHaveValue('Keep this draft')
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = (window as unknown as { realCheckpointPut: typeof IDBObjectStore.prototype.put }).realCheckpointPut
  })
  await openDetails(page.locator('#trip-drafts'))
  await page.locator('#trip-drafts').getByRole('button', { name: en.tools.discardDraft, exact: true }).click()
  await page.locator('.trip-file-actions button').first().click()
  await expect.poll(async () => JSON.parse((await readStorage(page, tripKey))!).title).toBe('Original')
})

test('keyboard plan application keeps its preview and storage on failure or conflict and can retry a failed write', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const original = { ...emptyTrip, title: 'Original example plan' }
  await page.goto('/en/prefectures/kyoto#suggested-plan')
  await page.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: original })
  const apply = page.locator('#suggested-plan .apply-plan > button')
  const preview = page.locator('#suggested-plan .apply-plan > .import-preview')
  const confirm = preview.getByRole('button', { name: en.tools.applyConfirm, exact: true })
  await apply.focus()
  await page.keyboard.press('Enter')
  await expect(preview).toBeVisible()
  const proposed = await preview.locator('ol > li').allTextContents()
  await page.evaluate(() => {
    Object.assign(window, { applyCheckpointPut: IDBObjectStore.prototype.put })
    IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError') }
  })
  await confirm.focus()
  await expectRetryVisible(confirm)
  await page.keyboard.press('Enter')
  await expect(page.locator('.trip-error-toast')).toContainText(en.trip.error)
  await expect(preview).toBeVisible()
  await expect(preview.locator('ol > li')).toHaveText(proposed)
  await expect(confirm).toBeFocused()
  await expectRetryVisible(confirm)
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual(original)
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = (window as unknown as { applyCheckpointPut: typeof IDBObjectStore.prototype.put }).applyCheckpointPut
  })
  await page.keyboard.press('Enter')
  await expect(preview).toHaveCount(0)
  await expect(apply).toBeFocused()
  await expect(apply).toBeInViewport()
  const committed = JSON.parse((await readStorage(page, tripKey))!)
  expect(committed.items.length).toBeGreaterThan(0)

  await page.keyboard.press('Enter')
  const other = await context.newPage()
  await other.goto('/en/about')
  const newer = { ...committed, title: 'Newer example plan' }
  await other.evaluate(async ({ key, trip }) => {
    await window.seedTestStorage(key, JSON.stringify(trip))
    dispatchEvent(new Event('trip-change'))
  }, { key: tripKey, trip: newer })
  await confirm.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.trip-error-toast')).toContainText(en.tools.conflict)
  await expect(preview).toBeVisible()
  await expect(confirm).toBeFocused()
  await expectRetryVisible(confirm)
  expect(JSON.parse((await readStorage(page, tripKey))!)).toEqual(newer)
  await other.close()
})

for (const outcome of ['success', 'failure'] as const)
test(`a pending keyboard starter ${outcome} respects a different focus target chosen before the write completes`, async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/en/my-trip')
  const starter = page.locator('.trip-starter')
  await openDetails(starter)
  await starter.getByRole('button', { name: en.tools.apply, exact: true }).focus()
  await page.keyboard.press('Enter')
  const confirm = starter.getByRole('button', { name: en.tools.applyConfirm, exact: true })
  const other = await context.newPage()
  await other.goto('/en/about')
  if (outcome === 'failure')
    await page.evaluate(() => {
      IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError') }
    })
  await hold(other)
  await confirm.focus()
  await page.keyboard.press('Enter')
  await queued(page, 1)
  const next = page.locator('.planner-explore')
  await next.focus()
  await release(other)
  if (outcome === 'success')
    await expect(page.locator('.trip-empty-intro')).toHaveCount(0)
  else {
    await expect(page.locator('.trip-error-toast')).toContainText(en.trip.error)
    await expect(starter.locator('.import-preview')).toBeVisible()
  }
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await expect(next).toBeFocused()
  if (outcome === 'success') {
    await expect(page.getByRole('combobox', { name: en.tools.editDay, exact: true })).toHaveValue('all')
    expect(JSON.parse((await readStorage(page, tripKey))!).items.length).toBeGreaterThan(0)
  } else expect(await readStorage(page, tripKey)).toBeNull()
  await other.close()
})

for (const [lang, copy] of [['th', th], ['fr', fr]] as const)
test(`a failed fresh ${lang} starter keeps its compact layout and usable keyboard retry before committing the actual day`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(`/${lang}/my-trip`)
  const starter = page.locator('.trip-starter')
  await openDetails(starter)
  await starter.getByRole('combobox', { name: copy.tools.category, exact: true }).selectOption('museum')
  await starter.getByRole('button', { name: copy.tools.apply, exact: true }).focus()
  await page.keyboard.press('Enter')
  const preview = starter.locator('.import-preview')
  await expect(preview).toBeVisible()
  await preview.getByRole('combobox', { name: copy.tools.startDay, exact: true }).selectOption('2')
  const proposed = await preview.locator('ol > li').allTextContents()
  const headingHeight = await page.locator('.planner-heading h1').evaluate((element) => element.getBoundingClientRect().height)
  const advanced = page.locator('#trip-advanced-content')
  await expect(advanced).toBeHidden()
  const confirm = preview.getByRole('button', { name: copy.tools.applyConfirm, exact: true })
  await confirm.focus()
  await expectRetryVisible(confirm)
  await page.evaluate(() => {
    Object.assign(window, { applyCheckpointPut: IDBObjectStore.prototype.put })
    IDBObjectStore.prototype.put = function () { throw new DOMException('Full', 'QuotaExceededError') }
  })
  await page.keyboard.press('Enter')
  const alert = page.locator('.trip-error-toast')
  await expect(alert).toContainText(copy.trip.error)
  await expect(alert).toBeInViewport()
  await expect.poll(() => alert.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    return rect.top >= 0 && rect.bottom <= innerHeight
  })).toBe(true)
  await expect(confirm).toBeFocused()
  await expectRetryVisible(confirm)
  await expect(advanced).toBeHidden()
  expect(await page.locator('.planner-heading h1').evaluate((element) => element.getBoundingClientRect().height)).toBe(headingHeight)
  await expect(preview.locator('ol > li')).toHaveText(proposed)
  await expect(preview.getByRole('combobox', { name: copy.tools.startDay, exact: true })).toHaveValue('2')
  expect(await readStorage(page, tripKey)).toBeNull()
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = (window as unknown as { applyCheckpointPut: typeof IDBObjectStore.prototype.put }).applyCheckpointPut
  })
  await page.keyboard.press('Enter')
  await expect(page.locator('#trip-day-3')).toBeFocused()
  await expect(page.getByRole('combobox', { name: copy.tools.editDay, exact: true })).toHaveValue('3')
  expect(JSON.parse((await readStorage(page, tripKey))!).items).toEqual([{ id: 'tokyo-museum', day: 3 }])
})
