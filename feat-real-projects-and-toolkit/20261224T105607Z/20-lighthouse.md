# Lighthouse and load time

Production preview build, local, Chrome 159 headless, no throttling.

| Category | Desktop | Mobile |
| --- | --- | --- |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 92 | 92 |

The only SEO failure is `robots.txt`: the site doesn't ship one, so the preview server answers with the app's HTML. This change didn't cause it.
Lighthouse's experimental "agentic browsing" category scored 50 (no `llms.txt` or ARD manifest), also unrelated.

| Trace | Desktop 1440x900 | Mobile 390x844 |
| --- | --- | --- |
| LCP | 111 ms | 87 ms |
| Slowest LCP phase | render delay, 99 ms | render delay, 85 ms |
| CLS | 0.00 | 0.00 |

These are local lab values, useful as a regression check only.
