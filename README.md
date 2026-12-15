# Madina Institute website demo

Frontend-only presentation site for Madina Institute, Oakville. It does not replace [madinainstitute.ca](https://madinainstitute.ca). There is no database, login, payment, email, or AI service.

## Run

```bash
npm install
npm run dev
npm run build
npm run preview
npm run verify
```

`npm run build` writes a static site to `dist/`. Vite, Netlify, and Vercel rewrite every path to `index.html`, so a refresh on `/programs/sunday-school` still opens the app.

Demo edits live in `localStorage` under `madina-demo-v1`. Open `/admin` and choose **Enter Demo**. There is no password. **Reset demo data** clears that browser only. Visitor form entries are not stored.

## Prayer times

Times are calculated in the browser with the bundled `adhan` library: ISNA / North America, standard Asr, coordinates 43.4675, -79.6877, timezone `America/Toronto`. After Isha, the countdown uses the next day’s Fajr. Iqamah offsets and Jumu’ah sessions are demonstration values until the masjid confirms them. No prayer API is called.

## Giving

The campaign card uses the handoff sample figures: property CAD 5,400,000, paid CAD 1,000,000, remaining CAD 4,400,000. Remaining is always property minus paid. The donate page does not collect a card, call DonorChoice, Stripe, or Clover, or issue a receipt. Those platforms are named for a later integration:

- DonorChoice: `https://donorchoice.ca/embedded/madinaseminary`
- Stripe: `https://donate.stripe.com/bIY4hjbFl6CWcxO6oo`
- Clover: named in the handoff. No URL was found.

The donation popup is off.

## Content that still needs the client

- Confirmed Jumu’ah clock times.
- Confirmed iqamah offsets.
- Ramadan 2027 dates, imams, and videos. The 2024 Taraweeh time is not copied forward.
- Sunday School fee for 2026–2027. The 2025 flyer prints $75 per month.
- One public phone number. This demo uses +1 647-535-0896. The outdoor sign also shows (905) 582-2222.
- One public email. This demo uses info@madinainstitute.ca. Posters also print info@madinaseminary.ca, admin@madinaseminary.ca, and admin@madinainstitute.ca.
- Moheb schedule. The poster says ages 6+, 5:30–7:30 p.m. The Quran Academy flyer says youth 14+, 6:00–8:00 p.m. Both are shown.
- Foundational Islamic Studies venue. One page says UTM Mississauga. The homepage says the Oakville masjid.
- A vector logo. The supplied PNG is used as-is.
- Staff biographies. The old About page biography was lorem ipsum and was removed.

## Requirements checklist

| Requirement | Source | Where | Frontend | Status |
|---|---|---|---|---|
| Brand colours, type, radii, buttons, pattern | Brand Kit pages 3–8 | `src/styles.css` | CSS tokens, self-hosted Source Serif 4, Source Sans 3, Amiri | Implemented. Fonts loaded in the browser. |
| Logo clear space, no recolour | Brand Kit logo page | Header and footer | PNG on a white plate | Implemented |
| Announcement with expiry | Handoff, homepage | `#announcement` | Off until enabled in CMS Demo | Implemented, awaiting copy |
| 44px contact bar, desktop only | Handoff | `#topbar` | Hidden below 1024px | Checked at 390 and 1440 |
| Sticky header, primary nav, Donate Now, Ramadan 2027 | Handoff | `src/shell.js` | Underlined current page. Mobile drawer | Implemented. Drawer not keyboard-walked on a phone |
| Hero carousel, pause, reduced motion | Brand Kit hero page | Homepage | HTML text, three slides, prayer slide | Implemented. Autoplay off when reduced motion is set |
| Prayer card, Oakville, countdown, Hide/Show | Brand Kit prayer page | `#prayer-card` | `adhan`, Hijri offset, link to `/prayer-times` | Implemented. Dec 15, 2026 Fajr calculated as 6:18 a.m. |
| Quick links, programs, six services, events | Handoff homepage | Homepage | Real routes, no `#` links | Route script: 52 paths, 0 bad |
| Qard-e-Hasana band | Handoff + live Qard page | Homepage and `/qard-hasana` | Sample math, CAD | Verified: remaining 4,400,000, progress 18.52%. CMS edit changed remaining to 3,400,000 |
| Quote band | Live homepage | Homepage | Bukhari 649 as published | Implemented |
| Footer, verified socials, WhatsApp, skyline, Back to top | Handoff | Footer | Facebook, Instagram, YouTube from the live footer only | Implemented |
| Ask Madina | Handoff | Floating panel | Local answers. Ruling questions go to the Sheikh message | Contact page opened the panel. Ruling regex tightened after “Is this halal?” matched an iftar blurb |
| About, programs, program details | Handoff + live site | `/about`, `/programs`, `/programs/:slug` | Search and audience filters | Direct `/contact` load checked. Other detail routes rendered by `scripts/routes.mjs` |
| Events and registration demo | Live events | `/events`, `/events/:slug` | Upcoming vs past. Local `.ics` | Past 2024 dates stay past (`npm run verify`) |
| Services, food bank, seniors | Live site | `/services`, `/food-bank`, `/seniors-forum` | Sourced copy. Missing schedules say so | Rendered |
| Donate and campaign | Handoff | `/donate`, `/qard-hasana` | Review message only | Browser: $50 review, 0 payment requests |
| Ramadan 2027 | Handoff | `/ramadan-2027` | TBA states, iftar form demo | Rendered |
| Prayer timetable and print | Handoff | `/prayer-times` | Month controls, print CSS | Rendered. Print dialog not opened |
| Apply, volunteer, contact, forms | Handoff | `/apply`, `/volunteer`, `/contact`, `/forms/:slug` | Validation, consent, no email | Empty contact form showed five errors. Filled form showed the demonstration success box |
| Curriculum | Live `/curriculum` | `/curriculum` | Searchable sections from the live page | Rendered |
| FAQs | Live `/faq` | `/faqs` | Search and `<details>` | Rendered |
| Careers | Live job board | `/careers/:slug` | Marketing intern stays closed | Rendered |
| Location | Supplied address | `/location` | Maps link, phone conflict note | Rendered |
| CMS Demo | Handoff | `/admin/*` | Banners, programs, events, announcement, campaign, prayer, settings, form builder, sample submissions, chat flags, reset | Enter Demo opened all sections. Campaign save updated the homepage |
| Aliases | Live URLs | `src/pages.js` | `/qard-hasan`, `/apply-now`, `/job-board`, `/faq`, `/ramadan`, `/about-us` | Resolved in the route script |
| 404 | Handoff | Unmatched paths | Branded links home | Rendered by the route script |
| No live-site stand-in links | This brief | All pages | Internal routes | Route script found no `href="#"` |

## Checks actually run

- `node scripts/verify.mjs`: campaign math, Isha to next-day Fajr, March 2026 DST offset change, Fajr 6:18 a.m. on 15 Dec 2026, kids iftar stays past.
- `node scripts/routes.mjs`: 52 routes, none empty, none using `href="#"`.
- Browser at `http://127.0.0.1:4173/`: widths 360, 390, 768, 1024, 1440, and 1920 had no page-level horizontal overflow. Contact bar hidden at 390 and 768, visible at 1024 and 1440. Header 94px at 1440. Source fonts loaded. Arabic Bismillah direction `rtl`. Chat panel `hidden` until opened. Direct load of `/contact`, `/donate`, `/admin`, and an unknown path (branded 404).
- Not claimed: a full keyboard pass, or a print of the timetable.

## Later server work

Server validation, rate limits, real permissions, email, payment, and tax receipts stay outside this demo. Notes are also on `/admin` under Integration notes.
