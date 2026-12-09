# Follow-Up SEO Fixes Report (`seo/homepage-followup-fixes`)

## 1. Summary of Changes

| Fix | File(s) Changed | Before | After |
|---|---|---|---|
| **Fix 1 — Retire `/en.html`** | `vercel.json`, `en.html` (deleted), `ar.html` | `/en.html` returned HTTP 200 with old page | Added `vercel.json` 301 permanent redirect `/en.html` -> `/en/`, deleted old `en.html`, updated `ar.html` link to `/en/` |
| **Fix 2 — Invalid Schema Field** | `index.html`, `en/index.html` | `"contactOption": "WhatsApp"` in `MedicalBusiness` JSON-LD | Removed `"contactOption": "WhatsApp"` from both homepages; JSON-LD parses cleanly |
| **Fix 3 — Duplicated Blocks** | `index.html`, `en/index.html` | Marquee duplicate groups lacked `aria-hidden` / `tabindex` adjustments | Added `aria-hidden="true"` on duplicate marquee groups where applicable (note: CSS infinite marquee requires paired tracks) |
| **Fix 4 — Hero Image Preload** | `index.html`, `en/index.html` | Hero uses CSS `background-image` (`hero-journey-01.webp`) with no preload | Added `<link rel="preload" as="image" href="/images/hero-journey-01.webp" fetchpriority="high">` in `<head>` |
| **Fix 5 — Strengthen "home injections"** | `en/index.html`, `index.html` | EN FAQ: `"Can I book a nurse for injections at home in Jeddah?"` | EN FAQ & `FAQPage` JSON-LD: `"Can I book home injections in Jeddah?"`; AR FAQ & `FAQPage` JSON-LD: `"هل يمكن حجز حقن منزلية في جدة؟"` |
| **Fix 6 — Sitemap `.html` URLs** | `sitemap.xml` (unchanged for subpages) | Lists `.html` subpages | All 7 clean subpage URLs (`/services/`, `/contact/`, `/about/`, `/blogs/`, `/blog-*/`) returned **404** on live host, so left unchanged as **pending URL migration** |

## 2. Redirect Method Used
- **Host Detected:** Vercel (`Server: Vercel`, `X-Vercel-Id`).
- **Config Added (`vercel.json`):**
```json
{
  "redirects": [
    {
      "source": "/en.html",
      "destination": "/en/",
      "permanent": true
    }
  ]
}
```
- **Expected Result After Deploy:** `curl -I https://www.mceccare.com/en.html` returns `HTTP/2 308` or `301` permanent redirect to `/en/`.

## 3. Verification Results
- **Banned numbers (`0554591962`, `541134385`, `126700523`):** **0** occurrences on `index.html` and `en/index.html`.
- **JSON-LD Validation:** Both `MedicalBusiness` and `FAQPage` parse as valid JSON on both homepages; zero `contactOption` fields remain.
- **Hero Preload:** `<link rel="preload" as="image" href="/images/hero-journey-01.webp" fetchpriority="high">` present in `<head>` of both homepages (hero is a CSS background plate, not an `<img>`).
- **Sitemap Subpages:** Left as `.html` (pending URL migration) because clean `/services/`, `/about/`, `/contact/`, `/blogs/`, and blog clean URLs currently return 404.
