'use client'
import { useEffect, useRef, useState } from 'react'
import { canonicalPlaceId, places } from '@/data/places'
import { mergeTrips, dayLabel } from '@/lib/trip'
import { useTrip } from './TripProvider'
export default function ApplyPlan({
  entries,
  days,
  onApplied,
}: {
  entries: { id: string; day: number }[]
  days: number
  onApplied?: (day: number, origin: Element) => void
}) {
  const { writing, trip, change, copy, tools, lang } = useTrip()
  const [before, setBefore] = useState<string | null>(null)
  const [start, setStart] = useState(1)
  const [retrySequence, setRetrySequence] = useState(0)
  const retryFocus = useRef<{ origin: HTMLButtonElement; moved: () => boolean; cleanup: () => void } | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const previewHeading = useRef<HTMLHeadingElement>(null)
  const focusPreview = useRef(false)
  const restoreFocus = useRef<{ origin: Element; moved: () => boolean; cleanup: () => void } | null>(null)
  useEffect(() => {
    if (before && focusPreview.current && document.activeElement === opener.current)
      previewHeading.current?.focus()
    focusPreview.current = false
    if (!before && restoreFocus.current) {
      const { origin, moved, cleanup } = restoreFocus.current
      restoreFocus.current = null
      cleanup()
      if (!moved() && (document.activeElement === origin || document.activeElement === document.body)) {
        opener.current?.focus({ preventScroll: true })
        if (document.activeElement === opener.current)
          opener.current.scrollIntoView({ block: 'center', behavior: 'instant' })
      }
    }
  }, [before])
  useEffect(() => {
    if (!retrySequence) return
    const frame = requestAnimationFrame(() => {
      const pending = retryFocus.current
      retryFocus.current = null
      if (!pending) return
      const { origin, moved, cleanup } = pending
      cleanup()
      if (!origin.isConnected || moved() ||
          (document.activeElement !== origin && document.activeElement !== document.body)) return
      origin.focus({ preventScroll: true })
      if (document.activeElement !== origin) return
      const bounds = origin.getBoundingClientRect()
      const header = document.querySelector('.site-header')?.getBoundingClientRect()
      const notices = document.querySelector('.trip-notices')?.getBoundingClientRect()
      const visibleTop = Math.max(0, header?.bottom ?? 0)
      const visibleBottom = notices && bounds.right > notices.left && bounds.left < notices.right
        ? Math.min(window.innerHeight, notices.top)
        : window.innerHeight
      if (bounds.top < visibleTop || bounds.bottom > visibleBottom)
        window.scrollBy({
          top: (bounds.top + bounds.bottom - visibleTop - visibleBottom) / 2,
          behavior: 'instant',
        })
    })
    return () => cancelAnimationFrame(frame)
  }, [retrySequence])
  useEffect(() => () => {
    restoreFocus.current?.cleanup()
    retryFocus.current?.cleanup()
  }, [])
  const incoming = {
    version: 1 as const,
    days: start + days - 1,
    items: entries.map((item) => ({
      id: canonicalPlaceId(item.id),
      day: item.day + start - 1,
    })),
  }
  return (
    <div className="apply-plan">
      <button
        className="button"
        type="button"
        ref={opener}
        disabled={writing || (!trip)}
        onClick={(event) => {
          focusPreview.current = event.detail === 0
          setBefore(JSON.stringify(trip))
        }}
      >
        {tools.apply}
      </button>
      <p className="source-note">{tools.applyHelp}</p>
      {before && (
        <section className="import-preview" aria-label={tools.preview}>
          <h3 ref={previewHeading} tabIndex={-1}>{tools.preview}</h3>
          <p>{tools.applyImpact}</p>
          <p>
            {tools.plannedDays}:{' '}
            {new Set(entries.map((entry) => entry.day)).size} / {days} ·{' '}
            {tools.blankDays}:{' '}
            {days - new Set(entries.map((entry) => entry.day)).size}
          </p>
          <label>
            {tools.startDay}
            <select
              value={start}
              onChange={(e) => setStart(Number(e.target.value))} disabled={writing}
            >
              {Array.from({ length: 31 - days }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <ol>
            {incoming.items.map((item) => (
              <li key={item.id}>
                {places.find((p) => p.id === item.id)?.names[lang]} ·{' '}
                {(() => {
                  const day =
                    trip?.items.find(
                      (old) => old.id === item.id && !old.entryId,
                    )?.day ?? item.day
                  return day ? dayLabel(day, lang, copy.day) : copy.unplanned
                })()}
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={async (event) => {
              const origin = event.currentTarget
              const keyboard = event.detail === 0
              let focusMoved = false
              let addedDay: number | undefined
              const trackFocus = (event: FocusEvent) => {
                if (event.target !== origin) focusMoved = true
              }
              const trackPointer = () => { focusMoved = true }
              const cleanup = () => {
                document.removeEventListener('focusin', trackFocus)
                document.removeEventListener('pointerdown', trackPointer)
              }
              if (keyboard) {
                document.addEventListener('focusin', trackFocus)
                document.addEventListener('pointerdown', trackPointer)
              }
              let saved: boolean
              try {
                saved = await change(
                  (current) => {
                    const merged = mergeTrips(current, incoming)
                    addedDay = merged?.items[current.items.length]?.day
                    return merged
                  },
                  copy.updated,
                  before,
                )
              } catch (error) {
                if (keyboard) cleanup()
                throw error
              }
              if (!saved) {
                if (keyboard && origin.isConnected && !focusMoved &&
                    (document.activeElement === origin || document.activeElement === document.body)) {
                  retryFocus.current?.cleanup()
                  retryFocus.current = { origin, moved: () => focusMoved, cleanup }
                  setRetrySequence((value) => value + 1)
                } else if (keyboard) cleanup()
                return
              }
              if (keyboard && !focusMoved &&
                  (document.activeElement === origin || document.activeElement === document.body)) {
                if (addedDay !== undefined && onApplied) {
                  cleanup()
                  onApplied(addedDay, origin)
                } else if (opener.current?.isConnected) {
                  restoreFocus.current = {
                    origin,
                    moved: () => focusMoved,
                    cleanup,
                  }
                } else {
                  cleanup()
                }
              } else if (keyboard) {
                cleanup()
              }
              setBefore(null)
            }} disabled={writing}
          >
            {tools.applyConfirm}
          </button>
          <button type="button" onClick={(event) => {
            if (event.detail === 0)
              restoreFocus.current = { origin: event.currentTarget, moved: () => false, cleanup: () => {} }
            setBefore(null)
          }} disabled={writing}>
            {tools.cancel}
          </button>
        </section>
      )}
    </div>
  )
}
