# FRATELLI Kitchens & Wardrobes

Hand-built bilingual showcase website for FRATELLI Kitchens & Wardrobes.

## Publishing

The site is static and ready for GitHub Pages. Publish the repository root from the `main` branch.

## Contact

- Phone / WhatsApp: +20 100 240 0999
- Location: Industrial City, Kafr El-Batikh, Damietta, Egypt


### PLAY & DESIGN V1 · GAME.01–04

The bilingual kitchen planner lives at /play/ and loads only on that route. The home link and sitemap are its only entry points in the existing site. Keep the sitemap entry in tools/catalog.py when regenerating. Unit dimensions are in centimetres. The 108 preset widths span nine furniture groups, with openings, structural elements and service markers separate. Rectilinear rooms support 4–32 corners. Door clearance reserves a conservative square. Service markers can overlay cabinets. Plans are illustrative only and require an on-site survey.

IndexedDB stores one current plan in this browser. Undo history is session-only. No pricing, user accounts, lead submission or ERP writes. Test from the repository root with node tools/test_play_engine.js and python tools/test_play.py (Playwright Chromium). To roll back, revert this release together and preserve the browser database.
