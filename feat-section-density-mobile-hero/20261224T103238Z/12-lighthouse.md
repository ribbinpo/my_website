# Lighthouse and load performance (preview build, Chrome 159)

| Audit | Desktop | Mobile |
| --- | --- | --- |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 92 | 92 |

SEO loses points only for a missing/invalid robots.txt, which this change does not touch.

| Trace | LCP | TTFB | Render delay | CLS |
| --- | --- | --- | --- | --- |
| Branch, 1440x900, no throttling | 133 ms | 3 ms | 122 ms | 0.00 |
| Branch, 390x844, Slow 4G + 4x CPU | 2645 ms | 564 ms | 2081 ms | 0.00 |
| main, 390x844, Slow 4G + 4x CPU | 2654 ms | 563 ms | 2091 ms | 0.00 |

One run each. Slowest phase is render delay, mainly the render-blocking Google Fonts stylesheet and app CSS (same on main).

Lighthouse scores are from the final build. The LCP traces were taken just before the last CSS-only fix (toast colours, tablet footer height).
