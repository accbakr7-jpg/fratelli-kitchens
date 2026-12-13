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

### GAME.05 · 3D walkthrough

The planner dynamically loads play/tour.js on demand. Its WebGL view consumes the current plan in cm without writing to storage. Drag to orbit or look around, use the plus and minus controls to zoom or walk. Finishes, lighting and opening animations are temporary. Cabinet fronts are representative, openings are shown as wall inserts and service points remain in 2D. The walkthrough uses simple clearance checks against closed furniture. It does not certify installation or hinge clearance. Unsupported devices retain the 2D editor.

Run python tools/test_tour.py with WebGL-enabled Chromium alongside the planner tests. Revert the GAME.05 commit to remove the preview without migrating saved plans.
