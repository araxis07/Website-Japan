'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { i18n, localeNames, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import Icon from './Icon'
import BrandMark from './BrandMark'
import { usePageLocation } from './usePageLocation'
import { AppearanceControls } from './Atmosphere'

export default function Navigation({
  dict,
  lang,
  appearance,
}: {
  dict: Pick<Dictionary, 'brand' | 'brandSub'> & {
    navigation: Pick<
      Dictionary['navigation'],
      'explore' | 'journeys' | 'label' | 'language' | 'close' | 'menu' | 'helpShort'
    >
    beginner: Pick<Dictionary['beginner'], 'nav' | 'heading'>
    trip: Pick<Dictionary['trip'], 'title'>
    tools: Pick<Dictionary['tools'], 'emergency' | 'place'>
  }
  lang: Locale
  appearance: Dictionary['atmosphere']
}) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const suffix = usePageLocation()
  const current = (href: string) => {
    const [route, hash] = href.split('#')
    const path = route.split('?')[0]
    if (hash)
      return pathname === path && suffix.split('#')[1] === hash
        ? 'location'
        : undefined
    return (pathname === path &&
      !(path === `/${lang}/first-visit` && suffix.endsWith('#help'))) ||
      (path === `/${lang}/explore` &&
        pathname.startsWith(`/${lang}/prefectures/`))
      ? 'page'
      : undefined
  }
  const closeMenu = () => setOpen(false)
  const navigate = (event: { preventDefault: () => void }, href: string) => {
    closeMenu()
    const destination = new URL(href, window.location.href)
    if (
      destination.pathname === window.location.pathname &&
      destination.search === window.location.search &&
      destination.hash !== window.location.hash
    ) {
      event.preventDefault()
      // Native fragment changes notify location subscribers; Next pushes do not.
      window.location.hash = destination.hash
    }
  }
  useEffect(() => {
    const element = header.current
    if (!element) return
    const root = document.documentElement
    const measure = () =>
      root.style.setProperty(
        '--site-header-height',
        `${element.getBoundingClientRect().height}px`,
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    const frame = requestAnimationFrame(() => {
      if (document.activeElement !== document.body || !window.location.hash) return
      let id = window.location.hash.slice(1)
      try {
        id = decodeURIComponent(id)
      } catch {
        return
      }
      document.getElementById(id)?.scrollIntoView({ block: 'start' })
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.style.removeProperty('--site-header-height')
    }
  }, [])
  const links = [
    { href: `/${lang}/first-visit`, label: dict.beginner.nav },
    { href: `/${lang}/explore`, label: dict.navigation.explore },
    { href: `/${lang}#journeys`, label: dict.navigation.journeys },
  ]

  return (
    <header
      ref={header}
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <noscript>
        <style>{'.site-header{position:static}'}</style>
      </noscript>
      <div className="container header-inner">
        <Link href={`/${lang}`} className="brand" onNavigate={(event) => navigate(event, `/${lang}`)}>
          <BrandMark />
          <span>
            <strong>{dict.brand}</strong>
            <small>{dict.brandSub}</small>
          </span>
        </Link>
        <nav className="desktop-navigation" aria-label={dict.navigation.label}>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onNavigate={(event) => navigate(event, href)}
              aria-current={current(href)}
            >
              {label}
            </Link>
          ))}
          <Link
            href={`/${lang}/first-visit#help`}
            aria-current={current(`/${lang}/first-visit#help`)}
            onNavigate={(event) => navigate(event, `/${lang}/first-visit#help`)}
          >
            {dict.tools.emergency}
          </Link>
        </nav>
        <div className="header-actions">
          <AppearanceControls copy={appearance} />
          <Link
            className="header-trip"
            href={`/${lang}/my-trip`}
            aria-current={current(`/${lang}/my-trip`)}
            onNavigate={(event) => navigate(event, `/${lang}/my-trip`)}
          >
            {dict.trip.title}
          </Link>
          <details className="language-picker">
            <summary
              aria-label={`${dict.navigation.language}: ${localeNames[lang]}`}
            >
              <Icon name="globe" />
              <span>{localeNames[lang]}</span>
            </summary>
            <div>
              {i18n.locales.map((locale) => (
                <Link
                  key={locale}
                  href={
                    pathname.replace(/^\/[^/]+(?=\/|$)/, `/${locale}`) +
                    suffix
                  }
                  hrefLang={locale}
                  lang={locale}
                  aria-current={locale === lang ? 'page' : undefined}
                  onNavigate={closeMenu}
                  onClick={(event) =>
                    event.currentTarget
                      .closest('details')
                      ?.removeAttribute('open')
                  }
                >
                  {localeNames[locale]}
                </Link>
              ))}
            </div>
          </details>
          <button
            ref={toggle}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? dict.navigation.close : dict.navigation.menu}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      <nav className="mobile-task-nav" aria-label={dict.beginner.heading}>
        <Link
          href={`/${lang}/explore?scope=places&view=list`}
          aria-current={current(`/${lang}/explore`)}
          onNavigate={(event) => navigate(event, `/${lang}/explore?scope=places&view=list`)}
        >
          <Icon name="search" />
          {dict.tools.place}
        </Link>
        <Link
          href={`/${lang}/my-trip`}
          aria-current={current(`/${lang}/my-trip`)}
          onNavigate={(event) => navigate(event, `/${lang}/my-trip`)}
        >
          {dict.trip.title}
        </Link>
        <Link
          href={`/${lang}/first-visit#help`}
          aria-label={dict.tools.emergency}
          aria-current={current(`/${lang}/first-visit#help`)}
          onNavigate={(event) => navigate(event, `/${lang}/first-visit#help`)}
        >
          {dict.navigation.helpShort}
        </Link>
      </nav>
      <nav
        id="mobile-navigation"
        className="mobile-navigation"
        hidden={!open}
        aria-label={dict.navigation.label}
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={current(href)}
            onNavigate={(event) => navigate(event, href)}
          >
            {label}
            <Icon name="arrow" />
          </Link>
        ))}
        <Link
          href={`/${lang}/first-visit#help`}
          aria-current={current(`/${lang}/first-visit#help`)}
          onNavigate={(event) => navigate(event, `/${lang}/first-visit#help`)}
        >
          {dict.tools.emergency}
        </Link>
      </nav>
    </header>
  )
}
