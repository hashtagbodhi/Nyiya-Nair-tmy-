# Nyiya Nairātmyā Centre — website draft

A single-page draft of the website for Nyiya Nairātmyā Centre, a centre for Buddhist study and retreat at Sichey, near New STNM Hospital, Gangtok, Sikkim.

The site is one file, `index.html`, with the photographs in `assets/`. Vercel runs `node build.mjs`, which writes one HTML file per page into `dist/`. Each file has its own title, description, share preview and structured data for search engines, and the build also writes `sitemap.xml` and `robots.txt`. Preview it with `node build.mjs` and any static server pointed at `dist/` (pages use addresses like `/facility`, so opening the file directly no longer works).

## Pages and search

Page titles and descriptions are in `seo.json`. Old `#` links such as `/#facility` still work: they move to the new address.

| Address | Page |
| --- | --- |
| `/` | Home |
| `/about` | Nyiya Nairātmyā, Gangtok |
| `/nyiya-in-tibet` | Nyiya in Tibet |
| `/khyentse-rinpoche` | Dzongsar Jamyang Khyentse Rinpoche |
| `/programs`, `/programs/<id>` | Programs and each program |
| `/book/<id>` | Booking (hidden from search engines) |
| `/facility` | Facility |
| `/information` | Information for visitors |
| `/policy` | Policy and guidelines |
| `/contact` | Contact us |
| `/journal`, `/journal/<id>` | Journal and each article |
| `/credits` | Picture credits |

**When the domain is bought:** change `"site"` in `seo.json` to the new address (e.g. `https://nyiya.org`), then add the domain in Vercel and submit `/sitemap.xml` in Google Search Console. A new program or article also needs an entry in `seo.json` to appear in the sitemap.

## Before launch

- **Forms send nothing yet.** The booking and contact forms need connecting to the office's email or a booking service.
- **Placeholder content.** Most programs and the journal notes are placeholders taken from Buddha Pāda's calendar. The lineage and Rinpoche pages are drafts to be checked by the Centre.
- **Photographs.** Lineage, monastery and landscape images are from Wikimedia Commons and each needs its attribution line. Teachers' photographs come from their own or host organisations' pages and need each teacher's permission. See `#credits`.
- **Contact details, dates and wording** (rooms, contributions, timetables, reply times) need confirming by the Centre.

## Hosting

To publish with GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
