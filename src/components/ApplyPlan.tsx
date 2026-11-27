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
  useEffect(() => () => restoreFocus.current?.cleanup(), [])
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
              if (keyboard) document.addEventListener('focusin', trackFocus)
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
                if (keyboard) document.removeEventListener('focusin', trackFocus)
                throw error
              }
              if (!saved) {
                if (keyboard) document.removeEventListener('focusin', trackFocus)
                return
              }
              if (keyboard && !focusMoved &&
                  (document.activeElement === origin || document.activeElement === document.body)) {
                if (addedDay !== undefined && onApplied) {
                  document.removeEventListener('focusin', trackFocus)
                  onApplied(addedDay, origin)
                } else if (opener.current?.isConnected) {
                  restoreFocus.current = {
                    origin,
                    moved: () => focusMoved,
                    cleanup: () => document.removeEventListener('focusin', trackFocus),
                  }
                } else {
                  document.removeEventListener('focusin', trackFocus)
                }
              } else if (keyboard) {
                document.removeEventListener('focusin', trackFocus)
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
