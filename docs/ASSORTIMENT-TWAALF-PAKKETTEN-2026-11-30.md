# HYXI AURA — 12 BAT-Q9 system packages | staged release 2026-11-30

**Status: SKU/prices/standard installation APPROVED; technical release for seven new packages HOLD.** Issue #69, branch `feature/aura-bat-q9-12-packages-20261130`. Master `TBT-HYXI-AURA-PRICE-2026-11-30-v1.0` (private handover file; do not publish unapproved price list). Only `hyxi-aura.nl` is in scope.

## Architecture and reconciliation

- `src/assortment-registry.mjs` is the sole candidate identity and technical status registry: 12 entries, BAT-Q9 only, 1–6 modules per phase. `src/configurator-model.mjs` retains the original `OFFERED_PACKAGES` API for the current **five** live choices and exposes `STAGED_PACKAGES` for review.
- Existing identifiers and URLs are unchanged: `single-1q9`, `single-2q9`, `three-1q9`, `three-2q9`, `three-3q9`; homepage `/#configurator`, `/modellen/`, `/offerte/`, `/kennis/...` remain stable. Master SKU strings are *proposed* external keys and **not proven existing Odoo identifiers**.
- Proposed SKU convention: `HYX-AUR-{09|18|27|36|45|54}-{050-1|100-3}`. The seven candidate keys are `HYX-AUR-27-050-1`, `HYX-AUR-36-050-1`, `HYX-AUR-45-050-1`, `HYX-AUR-54-050-1`, `HYX-AUR-36-100-3`, `HYX-AUR-45-100-3`, `HYX-AUR-54-100-3`.
- `VITE_AURA_TWELVE_PACKAGES=true` during an **isolated staging build** enables 1–6 modules, dynamic package cards, configuration preview and quote selection. Without it, the original five remain visible. Staging must not be pointed at production lead or conversion destinations.
- Independently, `AURA_TWELVE_PACKAGES_ENABLED=true` would allow server-side candidate acceptance. **Do not set on production until SKU-by-SKU technical release**. Both flags must be explicitly enabled in isolated staging for end-to-end review. Never use the flags as a substitute for approval.
- The public repository does **not** contain the master’s unpublished price figures. The master's JSON remains the private authority pending commercial sign-off. Current public copy continues to request personal price quotes, consistent with the original policy.
- Existing lead profile shape (`moduleCount`, `moduleType=9`, `offerPhase`) remains the same; SKU is derived server-side and recorded in both the existing Odoo-routing mail and the separate sales notification. No extra mail route, outbox, database migration or tracking call is introduced.
- The capacity preview is a **stylized module-count representation**, not six verified manufacturer photographs, physical rigging instructions or a certified installation drawing. Real manufacturer photos in the existing hero remain untouched.

## Technical acceptance gates (per candidate)

- [ ] HYXI/authorized supplier confirms exact HSA2/HTA2 5 kW/10 kW model codes and controller compatibility at 3/4/5/6 BAT-Q9 modules.
- [ ] Exact stacking arrangement, feet, base, dimensions, mounting, module/controller wiring, load-bearing capacity and local placement reviewed by installation lead. Six BAT-Q9 modules = 474 kg **battery-only** according to V2.1 preliminary; no claim about full total weight.
- [ ] Verify actual system output limits separately from nominal 4.6 kW/module and 5/10 kW inverter. ATS/63 A passthrough does not guarantee whole-house battery back-up.
- [ ] Supplier availability, component selection, installation scope and warranty document applicability confirmed.
- [ ] Compare current **definitive** manufacturer documentation against V2.1 2026-10-26 *Preliminary*; reject known HTA2 table anomalies.
- [ ] Confirm technical sign-off **individually** for all seven new SKUs.

## Commercial gates (separate from technical gates)

- [ ] Reconcile the five current approved prices and current public policy with the master; never silently change an existing price.
- [ ] Confirm scenario B amounts from the **private** JSON against private Excel/Markdown, including exact EUR and 21% VAT arithmetic.
- [x] Owner confirmed 2026-11-30: all twelve approved sale prices include **standard installation**; installation-specific extras are reviewed separately.
- [x] Owner approved all twelve prices and SKU identifiers. Public publication remains subject to separate technical approval of the seven larger packages. No fictitious availability, lead time or discount.

## QA and non-regression

Required before merge/deploy: `npm ci`, `npm run build`, `npm test`, `npm run check`, `npm run test:browser`, `npm run test:beheer`, `npm run test:db` against disposable MySQL, and isolated staging screenshots at 1440/768/390/320 px. The new `assortment-expansion.test.mjs` verifies all 12 SKU keys, capacities, module weights, limits and default five-only gate. Test submitted data with an injected transport only, never real emails, live Odoo, advertising conversions or actual customer PII.

Explicit negative probes: Q7, module counts 0/7, fraction counts, wrong or unknown phase, mismatched inverter/SKU, legacy URL prefill, invalid notes, duplicate/idempotent submissions. For approved candidates verify both advice and quote payloads, sales notification, admin detail and legacy five unchanged. Existing live conversion/consent/Ads/GTM and Odoo outbox must be bit-for-bit operationally unchanged.

## SEO and release strategy

No new public SKU pages or price-rich structured data until gated. After technical sign-off, update `/modellen/`, knowledge guides and internal links with **unique** useful details and retain the existing canonical URL set. Sitemap and structured data must only include approved indexable product content. Do not ship twelve thin duplicated doorways.

**Deployment:** keep production `main` and its five packages unchanged. Preview candidate changes on isolated branch/staging only. Once every relevant gate and CI/browser/DB test is green, request owner approval to merge. Hostinger deploys from `main`; capture prior known-good commit and test after deploy. **Rollback:** redeploy last known-good main commit using standard Hostinger process; keep the previous database/outbox schema and credentials. Do not alter Google Ads, consent, GTM, SMTP routing, Odoo or `thuisbatterijteam.nl`.

## Current review state

Implementation includes a guarded SKU registry, staged quote/home controls, server-side validation and SKU mail fields. Full price UI, true module-specific manufacturer photo assets, 12 new SEO pages and admin inspection proof are **not certified**; do not mark release GO on the basis of this branch alone. The attached master remains the private price authority.

## Commercial owner decision — 30 November 2026 (follow-up)

The owner explicitly approved **the twelve SKU identifiers and the twelve sale prices** as represented in `HYXI_AURA_Prijsmaster_v1.0.json`. This supersedes the earlier commercial price-figure HOLD, but **does not assert installation inclusion, guaranteed availability, manufacturing certification or completion of seven independent technical installation approvals**.

- **Approved as sale-price data:** all twelve exact EUR amounts ex-VAT and incl. 21% VAT.
- Source-of-truth for price presentation: `src/assortment-prices.mjs` in integer eurocents, one-to-one keyed by SKU. `tests/assortment-prices.test.mjs` pins all amounts without arithmetic extrapolation.
- Staging-only price presentation (user-facing Dutch EUR, both VAT components in configurator, incl. VAT on cards/models/quote) is gated behind `VITE_AURA_TWELVE_PACKAGES=true`. Every display explicitly says **installation inclusion is unconfirmed**. A price in the staged interface is **not a binding installed-system total**.
- Public production remains five choices until installer/supplier signs off the seven new systems and owner confirms exact customer-facing price scope. Do not imply installation is excluded either: the master does not establish excluded **or** included.
- No discount, purchase price, installation cost, margin or Odoo catalog change was made.

### Manufacturer and supplier discovery (not an installation certificate)

The [official HYXI AURA family page](https://www.hyxipower.com/en/ProductsDetail/hyxi-aura) describes one inverter with six packs and up to 54 kWh (marketing rounded). A current [Dutch HYXI supplier catalog](https://bmenergy.nl/nl/merken/hyxi-power) lists the HYX-H5K-HSA2 one-phase 5 kW inverter, HYX-H10K-HTA2 three-phase 10 kW inverter, BAT-Q9 module and floorbase as distinct SKUs. Neither source independently confirms a delivered, installed and commissioned stack for **each** of the seven new configurations at Thuisbatterij Team. Suppliers’ stock labels may change and are not our inventory.

The publicly indexed earlier manufacturer V1.4 sheet and some supplier descriptions still mention 76 kg / 8.77 kWh for BAT-Q9. The owner-provided **later V2.1 (26 October 2026, Preliminary)** instead provides 79 kg / 8.6 kWh usable. **Do not silently replace source-master measurements with older internet values.** Request the final current datasheet and physical assembly details during installer sign-off, especially 4–6 packs. No unsupported render photos or certified dimensions have been fabricated.

### Current GO/HOLD split

**GO**: commercial data accuracy of the 12 SKU codes/prices; implementing and previewing the selection/CRM payload and price labels in isolated staging.

**HOLD**: announcing seven larger combinations as definitively installable, publicly enabling 12-package purchase intent, unconditional full-house back-up, inclusion/exclusion of installation costs as a fact, putting VAT-inclusive price schema on live SEO pages, and merging/publishing this branch without full green CI and explicit installation review.

The independent owner decision has been recorded in [PR #70](https://github.com/Michaelwmdegroot/hyxi-aura-nl/pull/70) and tracked in [issue #69](https://github.com/Michaelwmdegroot/hyxi-aura-nl/issues/69).


## Binding owner scope clarification — 2026-11-30 (latest commercial decision)

**This paragraph supersedes all earlier phrases in this document that label installation inclusion as "unconfirmed", "pending_installation_inclusion" or "to be confirmed".** The owner explicitly confirmed that **all twelve approved HYXI AURA package prices include standard installation**, in addition to 21% VAT. No price figures, SKU identifiers, or commercial capacity definitions changed.

Canonical code: `src/assortment-prices.mjs` defines `installationScope:'standard_included'` and `publicScopeDisclosure:'includes_standard_installation'` for all twelve SKUs. This statement is exposed in the staging configurator, package cards, quote selector and model overview. The tests enforce both flags.

**Careful sales language:** "Prijs inclusief 21% btw en standaardinstallatie." Following an installation survey, any **non-standard work** may be discussed and quoted separately; do not invent a fixed surcharge or suggest that any installation is always straightforward. This statement does not imply free extra work, final delivery confirmation, or blanket suitability for a home's wiring and backup needs.

**Remaining release gate is exclusively technical/operational** for the seven new configurations (stack/controller, installation safety, layout, model variants, feasibility and supplier confirmation), plus final staging/QA and authorized deployment. Commercial approval and included standard installation do **not** lift the seven-package technical HOLD. `main` remains unchanged until that gate is satisfied.

## Runtime release hardening — 2026-11-30 (latest)

**Fail-closed guards added to prevent accidental production exposure before technical signoff:**
- `server/config.mjs`: in `NODE_ENV=production`, `AURA_TWELVE_PACKAGES_ENABLED` must not be truthy. Hostinger startup fails explicitly instead of silently allowing seven unverified candidates. Remove this safety gate only in an evidence-backed separately reviewed technical-release change.
- `server/validation.mjs`: even when a process environment variable is mistakenly set to `true`, candidate intake remains disabled under production. Default historical five combinations remain allowed.
- `vite.config.mjs`: a production frontend build refuses `VITE_AURA_TWELVE_PACKAGES=true`, avoiding a mismatch in which customers could select an unpublished SKU but the lead backend rejects it.
- `tests/assortment-production-safety.test.mjs`: confirms all three barriers. The isolated staging CI still runs its purpose-built twelve-SKU matrix with `NODE_ENV=test` and fake recipients.

**Owner approval of 12 prices including 21% VAT and standard installation does not constitute product hardware signoff.** The seven expanded SKUs remain on HOLD pending installer/importer verification in [the per-SKU technical acceptance sheet](TECHNISCHE-VRIJGAVE-ZEVEN-PAKKETTEN-2026-11-30.md). No unreviewed `main` merge or production activation permitted.

Note for later release agent: do not simply flip both environment variables after obtaining approval. First review/record evidence for all seven specific combinations; update the production release guard and product-indexable copy in a separate PR, run the entire CI and staging suite, and only then publish with rollback readiness.
