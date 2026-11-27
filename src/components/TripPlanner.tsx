'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import TripTools from './TripTools'
import TravelNotices from './TravelNotices'
import TripField from './TripField'
import TripDayOverview from './TripDayOverview'
import TripStarter, { type StarterPlans } from './TripStarter'
import PersonalStop from './PersonalStop'
import TripOverview from './TripOverview'
import TripDirections from './TripDirections'
import type { Dictionary } from '@/i18n/dictionaries'
import {
  emptyTrip,
  entryKey,
  tripPlace,
  tripId,
  dayLabel as formatDay,
  missingBudget,
  conflictPairs,
  tripDate,
  tripDays,
  type TripEntry,
} from '@/lib/trip'
import { placePath, distanceKm } from '@/data/places'
import { useTrip } from './TripProvider'
import { usePageLocation } from './usePageLocation'

export default function TripPlanner({
  mapCopy,
  starterPlans,
}: {
  mapCopy: Dictionary['streetMap']
  starterPlans: StarterPlans
}) {
  const { writing,
    trip,
    ready,
    error,
    copy,
    lang,
    change,
    reset,
    canReset,
    tools,
    downloadRaw,
    drafts,
    canUndo,
    draftTarget,
    clearDraftTarget,
  } = useTrip()
  const location = usePageLocation()
  const hasTrip = Boolean(trip)
  const [viewDay, setViewDay] = useState('all')
  const [showEmpty, setShowEmpty] = useState(false)
  const [pendingDays, setPendingDays] = useState<number | null>(null)
  const [assignment, setAssignment] = useState<{ day: number; origin: Element | null } | null>(null)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  useEffect(() => {
    if (!assignment) return
    if (document.activeElement !== document.body && document.activeElement !== assignment.origin) return
    const heading = document.getElementById(`trip-day-${assignment.day}`)
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
  }, [assignment])
  useEffect(() => {
    if (!draftTarget || !trip) return
    const field = Array.from(
      document.querySelectorAll<HTMLElement>('[data-trip-field]'),
    ).find((element) => element.dataset.tripField === draftTarget)
    if (!field) {
      const frame = requestAnimationFrame(() => clearDraftTarget(true))
      return () => cancelAnimationFrame(frame)
    }
    const day = field
      .closest('.trip-day')
      ?.getAttribute('aria-labelledby')
      ?.slice('trip-day-'.length)
    if (day !== undefined && viewDay !== day) {
      const frame = requestAnimationFrame(() => setViewDay(day))
      return () => cancelAnimationFrame(frame)
    }
    let parent = field.parentElement
    while (parent) {
      if (parent instanceof HTMLDetailsElement) parent.open = true
      parent = parent.parentElement
    }
    const frame = requestAnimationFrame(() => {
      if (!field.isConnected) return
      field.focus({ preventScroll: true })
      field.scrollIntoView({ block: 'center' })
      clearDraftTarget(document.activeElement !== field)
    })
    return () => cancelAnimationFrame(frame)
  }, [draftTarget, viewDay, trip, clearDraftTarget])
  useEffect(() => {
    if (!ready || !hasTrip || !location.endsWith('#travel-day')) return
    const frame = requestAnimationFrame(() => {
      if (
        document.activeElement?.matches(
          'input, textarea, select, [contenteditable="true"]',
        )
      ) return
      const panel = document.getElementById('travel-day') as HTMLDetailsElement | null
      if (!panel) return
      panel.open = true
      panel.querySelector('summary')?.focus({ preventScroll: true })
      panel.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [ready, hasTrip, location])
  if (!ready) return <p className="trip-loading">{copy.loading}</p>
  if (!trip)
    return (
      <div role="alert" className="trip-storage-error">
        <p>{error}</p>
        {canReset && (
          <>
            <button className="button" type="button" onClick={downloadRaw} disabled={writing}>
              {tools.rawBackup}
            </button>
            <button className="button" type="button" onClick={reset} disabled={writing}>
              {copy.reset}
            </button>
          </>
        )}
      </div>
    )
  const dayLabel = (n: number) => formatDay(n, lang, copy.day)
  const days = tripDays(trip)
  const effectiveViewDay = days.some((day) => String(day) === viewDay)
    ? viewDay
    : 'all'
  const selectDay = (day: number, origin = document.activeElement) => {
    setViewDay(String(day))
    setAssignment({ day, origin })
  }
  // Explicit optional fields can belong to a saved or partially edited plan.
  const pristine =
    trip.items.length === 0 &&
    trip.days === emptyTrip.days &&
    Object.keys(trip).every((key) =>
      ['version', 'days', 'items'].includes(key),
    ) &&
    Object.keys(drafts).length === 0 &&
    !error &&
    !canUndo &&
    pendingDays === null
  const updateEntry = (
    entry: TripEntry,
    patch: Partial<TripEntry>,
    message = '',
  ) =>
    change(
      (current) => ({
        ...current,
        items: current.items.map((item) =>
          entryKey(item) === entryKey(entry) ? { ...item, ...patch } : item,
        ),
      }),
      message,
      JSON.stringify(trip),
    )
  const applyDays = async (days: number) => {
    if (
      await change(
        (current) => ({
          ...current,
          days,
          items: current.items.map((item) => ({
            ...item,
            day: item.day > days ? 0 : item.day,
          })),
        }),
        copy.updated,
        JSON.stringify(trip),
      )
    ) {
      setPendingDays(null)
      setViewDay('all')
    }
  }
  return (
    <>
      <div className="trip-print-summary">
        {trip.title && <h2>{trip.title}</h2>}
        {trip.base && (
          <p>
            {tools.base}: {trip.base}
          </p>
        )}
        {trip.startDate && (
          <p>
            {tools.start}: {trip.startDate}
          </p>
        )}
        {trip.stays?.map((stay, i) => (
          <p key={i}>
            {stay.name} · {stay.address}: {dayLabel(stay.from)} (
            {tripDate(trip.startDate, stay.from)}) → {dayLabel(stay.to)} (
            {tripDate(trip.startDate, stay.to)})
          </p>
        ))}
        {missingBudget(trip).length > 0 && (
          <p>
            {tools.budgetMissing}:{' '}
            {missingBudget(trip)
              .map((key) => tools[key])
              .join(' · ')}
            . {tools.budgetIncomplete}
          </p>
        )}
        {Object.keys(trip.budget || {}).length > 0 && (
          <p>
            {tools.total}: ¥
            {Object.values(trip.budget || {})
              .reduce((sum, amount) => sum + amount, 0)
              .toLocaleString(lang)}
          </p>
        )}
      </div>
      {!pristine && (
        <nav className="trip-task-links" aria-label={copy.title}>
          {trip.items.length > 0 && (
            <a
              href={`#trip-day-${trip.items[0].day}`}
              onClick={() => selectDay(trip.items[0].day)}
            >
              {tools.editItinerary}
            </a>
          )}
          <a href="#trip-tools">{tools.editPlan}</a>
          {trip.items.length > 0 && (
            <a
              href="#travel-day"
              onClick={() => {
                const panel = document.getElementById(
                  'travel-day',
                ) as HTMLDetailsElement | null
                if (panel) panel.open = true
              }}
            >
              {tools.onTheGo}
            </a>
          )}
          <Link href={`/${lang}/explore?scope=places&view=list`}>
            {copy.explore}
          </Link>
          <Link href={`/${lang}/first-visit#help`}>{tools.emergency}</Link>
        </nav>
      )}
      <p className="save-status" role="status">
        {!pristine &&
          (error ||
            (Object.keys(drafts).length ? tools.pendingDrafts : tools.savedLocal))}
      </p>
      {!trip.items.length && (
        <section className="trip-empty-intro" aria-labelledby="trip-start-title">
          <h2 id="trip-start-title">{copy.empty}</h2>
          <TripStarter plans={starterPlans} onApplied={selectDay} />
          <div className="trip-empty-choices">
            <Link href={`/${lang}/explore?scope=places&view=list`}>
              {tools.manualStart} ↗
            </Link>
            <a href="#trip-import">{tools.importStart} ↓</a>
          </div>
        </section>
      )}
      <TravelNotices forTrip />
      {(trip.items.length > 0 || location.endsWith('#travel-day')) && (
        <TripOverview selectDay={selectDay} />
      )}
      <div className="trip-advanced" id="trip-advanced" data-pristine={pristine}>
        <button
          className="trip-advanced-toggle"
          type="button"
          hidden={!pristine}
          aria-expanded={!pristine || advancedOpen}
          aria-controls="trip-advanced-content"
          onClick={() => setAdvancedOpen((open) => !open)} disabled={writing}
        >
          <span aria-hidden="true">{advancedOpen ? '▾' : '▸'}</span>{' '}
          {tools.advancedPlan}
        </button>
        <div id="trip-advanced-content" hidden={pristine && !advancedOpen}>
          <div className="planner-toolbar">
            <label>
              {copy.days}
              <select
                value={trip.days}
                onChange={(event) => {
                  const days = Number(event.target.value)
                  if (
                    days < trip.days &&
                    (trip.items.some((item) => item.day > days) ||
                      Object.keys(trip.notes || {}).some(
                        (day) => Number(day) > days,
                      ) ||
                      trip.stays?.some((stay) => stay.to > days + 1))
                  ) {
                    setPendingDays(days)
                    return
                  }
                  applyDays(days)
                }} disabled={writing}
              >
                {Array.from({ length: 30 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <span>
              {trip.items.length} {copy.count}
            </span>
            <button className="button" type="button" onClick={() => window.print()} disabled={writing}>
              {copy.print}
            </button>
          </div>
          {pendingDays !== null && (
            <section className="import-preview" aria-label={tools.preview}>
              <p>{tools.shrinkWarning}</p>
              <ul>
                {trip.items
                  .filter((item) => item.day > pendingDays)
                  .map((item) => (
                    <li key={entryKey(item)}>
                      {tripPlace(item).names[lang]} · {dayLabel(item.day)}
                    </li>
                  ))}
                {Object.keys(trip.notes || {})
                  .filter((day) => Number(day) > pendingDays)
                  .map((day) => (
                    <li key={day}>
                      {tools.notes}: {dayLabel(Number(day))}
                    </li>
                  ))}
                {trip.stays
                  ?.filter((stay) => stay.to > pendingDays + 1)
                  .map((stay) => (
                    <li key={stay.id}>
                      {stay.name} · {stay.from} → {stay.to}
                    </li>
                  ))}
              </ul>
              <button type="button" onClick={() => applyDays(pendingDays)} disabled={writing}>
                {tools.applyDays}: {pendingDays}
              </button>
              <button type="button" onClick={() => setPendingDays(null)} disabled={writing}>
                {tools.cancel}
              </button>
            </section>
          )}
          <p className="source-note print-help">{copy.printNote}</p>
          <div className="planner-view">
            <label>
              {tools.editDay}
              <select
                value={effectiveViewDay}
                onChange={(e) => setViewDay(e.target.value)} disabled={writing}
              >
                <option value="all">{tools.allDays}</option>
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day ? dayLabel(day) : copy.unplanned}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={showEmpty}
                onChange={(e) => setShowEmpty(e.target.checked)}
              />{' '}
              {tools.showEmpty}
            </label>
          </div>
          <div className="trip-days">
            {days.map((day) => {
              const entries = trip.items.filter((item) => item.day === day)
              const hidden =
                effectiveViewDay !== 'all'
                  ? Number(effectiveViewDay) !== day
                  : !showEmpty &&
                    !entries.length &&
                    !trip.notes?.[day] &&
                    (trip.items.length > 0 || day !== 1)
              return (
                <section
                  className="trip-day"
                  hidden={hidden}
                  key={day}
                  aria-labelledby={`trip-day-${day}`}
                >
                  <h2 id={`trip-day-${day}`} tabIndex={-1}>
                    {day ? dayLabel(day) : copy.unplanned}{' '}
                    <small>{tripDate(trip.startDate, day)}</small>
                  </h2>
                  {day > trip.days && <p>{tools.outOfRange}</p>}
                  {trip.notes?.[day] && (
                    <p className="print-address">{trip.notes[day]}</p>
                  )}
                  <div className="day-notes">
                    <TripField
                      fieldKey={`day:${day}:notes`}
                      label={tools.notes}
                      draftLabel={`${tools.notes} · ${day ? dayLabel(day) : copy.unplanned}`}
                      multiline
                      maxLength={1000}
                      value={trip.notes?.[day] || ''}
                      save={(note) =>
                        change(
                          (current) => ({
                            ...current,
                            notes: { ...current.notes, [day]: note },
                          }),
                          '',
                          JSON.stringify(trip),
                        )
                      }
                    />
                  </div>
                  {day > 0 &&
                    entries.some((entry, index) =>
                      entries.slice(index + 1).some((other) => {
                        const a = tripPlace(entry).coordinates
                        const b = tripPlace(other).coordinates
                        return a && b && distanceKm(a, b) > 30
                      }),
                    ) && <p className="trip-travel-note">{tools.distance}</p>}
                  {day > 0 &&
                    conflictPairs(entries).map(([a, b]) => (
                      <p
                        className="trip-travel-note"
                        key={`${entryKey(a)}:${entryKey(b)}`}
                      >
                        {tools.timeConflict}: {tripPlace(a).names[lang]} ({a.time})
                        ↔ {tripPlace(b).names[lang]} ({b.time})
                      </p>
                    ))}
                  {day > 0 && entries.length > 0 && (
                    <TripDayOverview entries={entries} mapCopy={mapCopy} />
                  )}
                  {day > 0 &&
                    new Set(
                      entries
                        .map((entry) => tripPlace(entry).destination)
                        .filter(Boolean),
                    ).size > 1 && (
                      <p className="trip-travel-note">{copy.crossCity}</p>
                    )}
                  {!entries.length && <p className="empty-day">{copy.emptyDay}</p>}
                  <ol>
                    {entries.map((entry, index) => {
                      const place = tripPlace(entry)
                      const move = (offset: number) =>
                        change((current) => {
                          const items = [...current.items],
                            a = items.findIndex(
                              (x) => entryKey(x) === entryKey(entry),
                            ),
                            b = items.findIndex(
                              (x) =>
                                entryKey(x) === entryKey(entries[index + offset]),
                            )
                          ;[items[a], items[b]] = [items[b], items[a]]
                          return { ...current, items }
                        }, copy.updated)
                      const previous = index
                        ? tripPlace(entries[index - 1])
                        : undefined
                      const dayAssignment = (
                        <label className={entry.day === 0 ? 'trip-field' : undefined}>
                          <span className={entry.day === 0 ? undefined : 'sr-only'}>
                            {copy.assign}: {place.names[lang]}
                          </span>
                          <select
                            value={entry.day}
                            onChange={async (event) => {
                              const origin = event.currentTarget
                              const day = Number(event.target.value)
                              if (
                                await updateEntry(
                                  entry,
                                  { day },
                                  `${copy.updated} ${place.names[lang]} · ${day ? dayLabel(day) : copy.unplanned}`,
                                )
                              ) {
                                if (effectiveViewDay !== 'all')
                                  setViewDay(String(day))
                                setAssignment({ day, origin })
                              }
                            }} disabled={writing}
                          >
                            <option value={0}>{copy.unplanned}</option>
                            {Array.from({ length: trip.days }, (_, i) => (
                              <option key={i} value={i + 1}>
                                {dayLabel(i + 1)}
                              </option>
                            ))}
                          </select>
                        </label>
                      )
                      return (
                        <li
                          key={entryKey(entry)}
                          id={`trip-visit-${entryKey(entry)}`}
                          tabIndex={-1}
                          data-place-id={entry.id}
                        >
                          <div className="trip-place-copy">
                            <span className="place-kind">
                              {index + 1}.{' '}
                              {entry.custom
                                ? tools.personalStop
                                : place.id.startsWith('destination:')
                                  ? tools.destination
                                  : tools.place}
                            </span>
                            <h3>
                              {entry.custom ? (
                                place.names[lang]
                              ) : (
                                <Link href={placePath(place, lang)}>
                                  {place.names[lang]}
                                </Link>
                              )}
                            </h3>
                            <TripDirections
                              place={place}
                              previous={previous}
                              day={day}
                            />
                          </div>
                          {entry.custom?.url && (
                            <p>
                              <a href={entry.custom.url}>{tools.personalLink} ↗</a>
                            </p>
                          )}
                          <p
                            className="trip-stop-address"
                            lang={entry.custom ? undefined : 'ja'}
                          >
                            {place.address || place.names.ja}
                          </p>
                          <p className="trip-stop-summary print-address">
                            {entry.time} {entry.note}{' '}
                            {entry.duration !== undefined &&
                              `${tools.duration}: ${entry.duration} ${tools.minuteUnit}`}{' '}
                            {entry.buffer !== undefined &&
                              `${tools.buffer}: ${entry.buffer} ${tools.minuteUnit}`}
                          </p>
                          {entry.custom && <PersonalStop entry={entry} />}
                          {entry.day === 0 && (
                            <div className="trip-item-controls trip-unplanned-assignment">
                              {dayAssignment}
                            </div>
                          )}
                          <details className="trip-visit-editor">
                            <summary>{tools.editVisit}</summary>
                            <div className="trip-reservation">
                              <TripField
                                fieldKey={`visit:${entryKey(entry)}:time`}
                                label={`${tools.time}: ${place.names[lang]}`}
                                draftLabel={`${tools.time}: ${place.names[lang]} · ${day ? dayLabel(day) : copy.unplanned}`}
                                type="time"
                                value={entry.time || ''}
                                save={(time) => updateEntry(entry, { time })}
                              />
                              <TripField
                                fieldKey={`visit:${entryKey(entry)}:note`}
                                label={`${tools.notes}: ${place.names[lang]}`}
                                draftLabel={`${tools.notes}: ${place.names[lang]} · ${day ? dayLabel(day) : copy.unplanned}`}
                                maxLength={500}
                                value={entry.note || ''}
                                save={(note) => updateEntry(entry, { note })}
                              />
                              {(['duration', 'buffer'] as const).map((key) => (
                                <TripField
                                  key={key}
                                  fieldKey={`visit:${entryKey(entry)}:${key}`}
                                  label={`${tools[key]}: ${place.names[lang]}`}
                                  draftLabel={`${tools[key]}: ${place.names[lang]} · ${day ? dayLabel(day) : copy.unplanned}`}
                                  type="number"
                                  min={0}
                                  max={1440}
                                  value={entry[key] ?? ''}
                                  save={(value) =>
                                    updateEntry(entry, {
                                      [key]:
                                        value === '' ? undefined : Number(value),
                                    })
                                  }
                                />
                              ))}
                            </div>
                            <div className="trip-item-controls">
                              {entry.day > 0 && dayAssignment}
                              <button
                                type="button"
                                className="trip-reorder-action"
                                aria-label={`${copy.up}: ${place.names[lang]}`}
                                disabled={writing || (index === 0)}
                                onClick={() => move(-1)}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="trip-reorder-action"
                                aria-label={`${copy.down}: ${place.names[lang]}`}
                                disabled={writing || (index === entries.length - 1)}
                                onClick={() => move(1)}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="trip-text-action"
                                aria-label={`${tools.repeat}: ${place.names[lang]}`}
                                onClick={async (event) => {
                                  const origin = event.currentTarget
                                  const added = await change(
                                    (current) => ({
                                      ...current,
                                      items: [
                                        ...current.items,
                                        {
                                          id: entry.id,
                                          ...(entry.custom
                                            ? { custom: entry.custom }
                                            : {}),
                                          day: 0,
                                          entryId: tripId(),
                                        },
                                      ],
                                    }),
                                    copy.added,
                                  )
                                  if (added) selectDay(0, origin)
                                }} disabled={writing}
                              >
                                {tools.repeat}
                              </button>
                              <button
                                type="button"
                                className="trip-text-action"
                                aria-label={`${copy.remove}: ${place.names[lang]}`}
                                onClick={() =>
                                  change((current) => {
                                    const items = current.items.filter(
                                      (item) => entryKey(item) !== entryKey(entry),
                                    )
                                    return {
                                      ...current,
                                      items,
                                      stays: current.stays?.map((stay) =>
                                        stay.placeId === entry.id &&
                                        !items.some((item) => item.id === entry.id)
                                          ? { ...stay, placeId: undefined }
                                          : stay,
                                      ),
                                    }
                                  }, copy.removed)
                                } disabled={writing}
                              >
                                {copy.remove}
                              </button>
                            </div>
                          </details>
                        </li>
                      )
                    })}
                  </ol>
                </section>
              )
            })}
          </div>
        </div>
      </div>
      <PersonalStop onAdded={(origin) => selectDay(0, origin)} />
      <TripTools />
      <p className="planner-note">
        {tools.timingHelp} {copy.note}
      </p>
      <Link
        className="text-link planner-explore"
        href={`/${lang}/explore?scope=places&view=list`}
      >
        {copy.explore} ↗
      </Link>
    </>
  )
}
