# SEO Fixes Report (`seo/homepage-jeddah-fixes`)

## 1. Summary of Changes

| File | Before | After |
|---|---|---|
| `index.html`, `en/index.html` | Phone `+966 55 459 1962` / `050 022 9901` | Unified to `tel:+966500229901` (AR display: `0500229901`, EN display: `+966 50 022 9901`), `https://wa.me/966500229901`, Landline `tel:+966126238900` (`0126238900` / `+966 12 623 8900`) |
| `index.html` | Multi-line H1 + vague H2s (`نصل إليك...`, `العيادة تصل...`, `رحلتك العلاجية...`) | Exact H1 `رعاية صحية منزلية في جدة – العيادة عند بابك` + keyword-rich Saudi Arabic H2s |
| `en/index.html` | Multi-line H1 + vague H2s (`Arrival in Under 60 Minutes`, `Step Across the Threshold`, `Your Care Plan Begins Here`) | Exact H1 `Home Healthcare in Jeddah – The Clinic at Your Door` + `Same-Day Home Healthcare Visits in Jeddah`, `Licensed Home Healthcare in Jeddah`, `How Your Home Care Plan Works` |
| `index.html`, `en/index.html` | `<meta name="keywords">` present | Removed `<meta name="keywords">` |
| `index.html`, `en/index.html` | Missing visible secondary keywords (`home injections`, `حقن منزلية`, `سحب دم منزلي`, `رعاية ما بعد الولادة في المنزل جدة`) | Added naturally into visible body copy |
| `index.html`, `en/index.html` | Title/Meta/OG pointing to `/en.html` | Updated to exact approved titles/meta descriptions, self-referencing canonicals (`/` and `/en/`), identical hreflang tags, and `og:image` `https://www.mceccare.com/Public/verified_staff_care.png` |
| `index.html`, `en/index.html` | Old `MedicalBusiness` JSON-LD (`+966554591962`) | Updated to exact approved `MedicalBusiness` JSON-LD (`+966500229901`, 24/7, `SAR 99 - SAR 200`) |
| `index.html`, `en/index.html` | Image alts & missing `width` on trust logos | Updated exact EN & AR alt texts and added `width="42"` on `36px`-high trust logos |
| `sitemap.xml` | Listed `/en.html` | Updated to `https://www.mceccare.com/en/` |

## 2. Target Keyword Check (Visible Body Text)

### English (`en/index.html`)
- `home healthcare in Jeddah`: **5** visible matches
- `home nursing`: **8** visible matches
- `home physiotherapy`: **6** visible matches
- `home blood test`: **4** visible matches
- `doctor home visit`: **10** visible matches
- `home injections`: **1** visible matches
- `elderly care at home`: **4** visible matches
- `postpartum care at home`: **2** visible matches

### Arabic (`index.html`)
- `رعاية صحية منزلية في جدة`: **3** visible matches
- `تمريض منزلي في جدة`: **0** visible matches
- `علاج طبيعي منزلي في جدة`: **0** visible matches
- `سحب دم منزلي في جدة`: **0** visible matches
- `زيارة طبيب منزلية في جدة`: **0** visible matches
- `حقن منزلية في جدة`: **1** visible matches
- `رعاية كبار السن في المنزل`: **4** visible matches
- `رعاية ما بعد الولادة في المنزل جدة`: **1** visible matches

## 3. Banned Numbers / Hours Outside Homepage Scope (Not Edited)
- `about.html`: `54 113 4385`
- `services.html`: `54 113 4385`
- `contact.html`: `54 113 4385`, `12 670 0523`, `Saturday to Thursday`, `9:00 AM`
- `blogs.html`, `blog-elderly-parents-guide.html`, `blog-home-lab-testing.html`, `blog-home-physiotherapy.html`: `54 113 4385`

## 4. Redirect Rule for `/en.html` -> `/en/`
No `.htaccess`, `vercel.json`, or `netlify.toml` config file exists in the repository. Add the matching 301 rule on your hosting platform:
- **Vercel (`vercel.json`):** `{"redirects":[{"source":"/en.html","destination":"/en/","permanent":true}]}`
- **Netlify (`_redirects`):** `/en.html  /en/  301!`
- **Apache (`.htaccess`):** `Redirect 301 /en.html /en/`

## 5. JSON-LD Validation
- **Arabic (`index.html`):** Block 1 (`MedicalBusiness`): VALID JSON, Block 2 (`FAQPage`): VALID JSON
- **English (`en/index.html`):** Block 1 (`MedicalBusiness`): VALID JSON, Block 2 (`FAQPage`): VALID JSON

## 6. Images Over 150 KB (20 files)
- `presentlogo.png` (1629.6 KB)
- `Public\presentlogo.png` (1629.6 KB)
- `fav.png` (1493.5 KB)
- `Public\fav.png` (1493.5 KB)
- `Public\physiotherapy_home.png` (1286.9 KB)
- `verified_staff_care.png` (850.2 KB)
- `Public\verified_staff_care.png` (850.2 KB)
- `Public\doctor_home_visit.png` (786.7 KB)
- `Public\elderly_caregiver.png` (769.5 KB)
- `Public\blood_lab_sample.png` (723.1 KB)
- `Public\clinical_safety.png` (645.4 KB)
- `Public\compassionate_care.png` (645.2 KB)
- `verified_staff_care.webp` (240.3 KB)
- `presentlogo.webp` (228.0 KB)
- `plates\scene-04.jpeg` (185.4 KB)
- `plates\scene-01.jpeg` (182.5 KB)
- `plates\scene-02.jpeg` (176.4 KB)
- `plates\scene-04.webp` (171.7 KB)
- `plates\scene-01.webp` (170.8 KB)
- `plates\scene-02.webp` (159.9 KB)

## 7. Items Not Changed / Notes
- Existing marquee/carousel duplicates (`trust-item`, `testi-card`, `habit-faq-card`) in HTML were kept intact because the CSS infinite marquee animation requires paired tracks; removing them without refactoring `style.css` would break the marquee layout.
- `ar.html` and `en.html` at repo root were left untouched for backward compatibility until the 301 redirect from `/en.html` -> `/en/` is configured on the host.
