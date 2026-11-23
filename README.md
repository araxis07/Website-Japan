# 日本旅行 · Japan Travel

An independent Japan travel guide with practical advice, interactive maps and personal trip planning for all 47 prefectures.

**Languages:** Japanese (`/ja`, default), English (`/en`), Thai (`/th`), Korean (`/ko`), Simplified Chinese (`/zh-CN`), Vietnamese (`/vi`), French (`/fr`) and Spanish (`/es`).

## Features

- First-visit guidance, prefecture highlights and suggested itineraries.
- Searchable street maps with filters and Google Maps directions.
- Day-by-day trip plans with personal stops, accommodation, notes and budget estimates.
- JSON backup/import, offline HTML, calendar export and print/PDF.
- Japanese editorial design, culture stories, light/dark themes and on-demand 3D scenery with motion controls.

Built with **Next.js 16, React 19, TypeScript, Leaflet and Three.js**. No backend or API key is required for local use.

## Run locally

Use **Node.js 24** and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). `/` redirects to `/ja`. Keep one development server running per working copy; reuse or stop an existing server before starting another.

## Checks

```sh
npm run lint
npm run build
npm run typecheck
npx playwright install chromium webkit firefox
npm test
```

Playwright starts its own production server on port **3100**, covering Chromium, mobile WebKit and a targeted Firefox suite. [GitHub Actions](https://github.com/araxis07/Website-Japan/actions/workflows/quality.yml) runs the quality checks automatically.

## Production setup

Set `NEXT_PUBLIC_BASE_URL` to the real HTTPS origin **before building** to enable canonical URLs and the sitemap. Available settings are documented in [.env.example](.env.example).

```sh
npm run build
npm run start
```

Maps use [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles and require internet access. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/); custom providers and deployment checks are covered in [release operations](docs/release-operations.md).

## Trip data and travel information

Saving requires HTTPS (or localhost) and a browser with Web Locks and IndexedDB support. Trip and saved-copy writes use browser-local consistency checkpoints coordinated across tabs; reload tabs from older releases before editing.

Plans stay in the current browser; there is no account or cloud sync. Clearing site data removes them, so download a JSON backup to keep a separate copy. Full backups can contain private notes, accommodation and personal coordinates; redacted JSON/HTML exports are also available.

Map pins are reference locations, not verified entrances. Venue details link to official sources and review dates; missing information remains marked as unverified.

## Editing and documentation

| Location | Purpose |
| --- | --- |
| `src/app/`, `src/components/` | Pages, UI and shared interactions |
| `src/data/` | Places, guides, itineraries, visitor facts and photo credits |
| `src/i18n/dictionaries/` | Interface text for all eight languages |
| `public/images/` | Local images |

Keep translation keys aligned, preserve stable place IDs, and update only facts and review dates checked against their sources. Photo sources and licenses are listed on each language's `/credits` page.

- [Release setup, content review and privacy](docs/release-operations.md)
- [Latest navigation, modal recovery, source review and starter payload checks](docs/follow-through-2026-11-24.md)
- [Visit references, source review and date-formatting checks](docs/follow-through-2026-11-21.md)
- [Day-map handoff, source review and diagnostics](docs/follow-through-2026-11-20.md)
- [Explore, source maintenance and CI changes](docs/follow-through-2026-11-19.md)
- [November 17 usability, security and source verification](docs/usability-follow-through-2026-11-17.md)
- [Eight-language stabilization, loading measurements and remaining acceptance](docs/post-international-stabilization-2026-11-09.md)
- [International language coverage and review limits](docs/international-locales-2026-11-08.md)
- [Japanese visual identity and design checks](docs/japanese-identity-2026-11-03.md)
- [Team ownership and development roadmap](docs/roadmap-2026-10-29.md)
- [Latest discovery, content, storage and security results](docs/november-next-steps-2026-11-03.md)

This project is not affiliated with JNTO.
