# My Trip starter payload — 2026-11-24

The retained change selects the five supported starter plans in the existing My Trip Server Component and passes them through `TripPlanner` to `TripStarter`. The client component uses a type-only JSON import. The canonical dataset remains shared with prefecture pages; no copied dataset, dependency or additional fetch was introduced. All five bases and their eight-language notes arrive with the page, so switching starter controls after loading the page does not require another request. Persistence, validation and eager exports are outside this performance change.

A smaller experiment used named JSON imports directly in `TripStarter`. The production bundle still emitted the complete JSON blob and all 47 English plan-note sentinels. That experiment was reverted before the retained change. Its output remains in the local `named-import.*` artifacts; no saving is attributed to it.

## Builds and method

The baseline is retained production build `eoHoeKpIkYfCDBk2CbwTT`. The lead confirmed that its application code/data match baseline commit `8bb4f96`; it was built before that commit in the preceding session. This is the integrated comparison build from the November 21 report, not that report's older `4161253` baseline.

Final payload measurements use build `JrveSBT3UY8loQqBYI0a-`. Starter output parity and the separate browser resource observation use the preceding build `MnnW8px6cGxIFyT_wP6Lm`. The final build adds the provider dependency fix for repeated feedback and the navigation handler for native fragment changes; the starter props and controls are unchanged. Both comparison builds also contain the batch's UI and venue-data changes. Consequently the complete byte delta is an integrated result, not an isolated causal measurement of the starter change.

For each of eight locales, the capture requests My Trip HTML, every unique script URL in that original HTML, and the standalone full RSC response using `RSC: 1`. `Accept-Encoding: gzip` requests record actual encoded response-body lengths and decoded lengths; response headers are excluded. The script sums all modern HTML-referenced chunks, including shared chunks. The separate `noModule` asset is recorded but excluded from the modern-browser sum. The initial HTML already contains its RSC payload, so the standalone RSC response is not added a second time to the direct-visit total.

The browser observation uses Chromium 156.0.8078.4, clean contexts with an empty/default trip, 390×844 viewport, DPR3 and reduced motion, on local Node 26.13.1/macOS ARM64. It has no CPU/network throttle. These are payload and output checks; no navigation-speed, CPU, INP, LCP or real-phone improvement is claimed.

## Actual response bodies

English route, baseline → final. All values are bytes.

| Response | Decoded before → after | Actual encoded before → after |
| --- | ---: | ---: |
| Modern initial JS, 12 chunks including shared chunks | 1,044,889 → 1,016,981 | 342,106 → 330,951 |
| HTML including initial RSC | 57,312 → 61,488 | 16,383 → 18,642 |
| Standalone full RSC | 36,582 → 40,473 | 12,599 → 14,735 |
| Separate legacy `noModule` asset | 112,594 → 112,594 | 39,473 → 39,473 |
| Direct HTML + modern initial JS | 1,102,201 → 1,078,469 | 358,489 → 349,593 |

Modern initial JS falls by 11,155 encoded bytes, while English HTML grows by 2,259 bytes. The direct English HTML + JS total falls by 8,896 bytes (2.48%). The larger standalone RSC is a tradeoff: client navigations with JS already cached receive about 2KB more plan data.

| Locale | Direct encoded HTML + modern JS before → final | Saved bytes |
| --- | ---: | ---: |
| en | 358,489 → 349,593 | 8,896 |
| ja | 360,197 → 351,145 | 9,052 |
| th | 361,956 → 352,829 | 9,127 |
| ko | 359,875 → 350,778 | 9,097 |
| zh-CN | 359,779 → 350,740 | 9,039 |
| vi | 360,075 → 351,048 | 9,027 |
| fr | 360,309 → 351,333 | 8,976 |
| es | 359,732 → 350,807 | 8,925 |

The English-note sentinels from all 47 plans are present in the baseline's modern HTML-referenced JS and absent from the final JS. The final English RSC contains exactly the five selected plan-note sentinels. This verifies removal of the complete client JSON dataset and accounts for the relocated data in RSC.

Automatic prefetch was left enabled and recorded separately. In the one English browser pass, all JS fetched through initial observation is 368,199 → 357,033 encoded bytes and ten RSC requests total 72,605 → 75,119 bytes. These after values belong to parity build `MnnW8px6cGxIFyT_wP6Lm`. Prefetch is scheduling-dependent; these observations are not a fixed transfer-saving guarantee or final-build timing result.

## Verification and limits

The capture compares 400 rendered starter states: eight locales × five bases × two published durations × five category filters. Localized notes, day coverage and preview entry text match the baseline exactly. Both runs report zero page errors. The harness uses `selectOption` and dispatches the preview click event; it checks rendered output parity, not pointer actionability, accessibility or applying a plan. The normal-click baseline attempt encountered a geometry-stability timeout in Japanese and was excluded from the parity method.

Scoped ESLint for the three changed application files and `git diff --check` passed. The lead owns integrated builds and functional/browser regression gates. The performance capture does not replace storage, conflict, offline-export or accessibility regression tests.

Raw JS response bodies, baseline/failed-experiment/final samples, the 400-state parity record, capture and assert-based comparison scripts remain local in `/tmp/japan-nov24-performance/`. No telemetry was added. Real mobile hardware, field performance and CPU/render gains remain unmeasured; the retained slice establishes a modest cold direct-visit payload reduction with a larger RSC response on cached-JS navigation.
