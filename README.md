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

### GAME.06 · Wall designer

Open the wall designer, select a highlighted wall and place openings, services or units from left to right as viewed from inside. The active wall is derived from the plan winding. Hatched areas show obstructions. Both walls share the same corner footprint. All edits remain in a local draft until Apply, which makes one undoable change to the original plan. Cancel discards the draft.

The catalogue now has 158 preset widths, including all 108 previous choices. Suggestions are deterministic and scoped to one wall. They use known service markers, prefer a sink by the window when plumbing is unspecified, avoid placing a new hob under a window and try to leave 40 cm of worktop between cooking and sink or fridge. This is a design preference, not an engineering standard. The automatic filler uses discrete widths. It may leave gaps. Explicit edits still require professional review for utility routing, clearances, appliance instructions and opening mechanisms. Measurements and openings must be entered by the user. No photo recognition or production drawings.

Run node tools/test_walls.js and python tools/test_wall_ui.py in addition to the existing planner and WebGL tests. Keep custom plans created with new piece IDs when rolling back by retaining their catalogue entries.

### GAME.07 · Whole-room layout and finish controls

Use Plan all walls in the planner for one undoable placement, or All walls inside the wall editor to review a draft before applying. The deterministic planner compares three appliance orderings, respects user-placed items and marked services, then attempts corner units and packs remaining runs. It examines every wall without requiring an installation on every wall. Review shows wall usage, missing core items, service checks and possible circulation issues. The 90 cm aisle target is a planning heuristic. Perpendicular furniture, door mechanisms, local requirements and safe installation still need manual review.

3D finishes and lighting remain temporary. The optional exterior cutaway hides tall and upper units attached to omitted walls. Walking inside restores their visibility. Run node tools/test_whole.js and python tools/test_whole.py in addition to previous tests. No schema change, external assets or server writes. Revert the release as a unit if needed.

### GAME.08 · My designs, comparison, image export and requests

The original current-plan IndexedDB store is unchanged. Named copies are separate snapshots in fratelli.play.copies on this browser and origin. Saving from 3D includes a JPEG thumbnail and finish settings. Comparison, renaming and deletion never update the current drawing. Opening a saved copy or an accepted link is an undoable edit. Clearing site data removes local saves.

The on-demand PNG exports are 1800 × 1360 including the brand, dimensions and concept disclaimer. Share v1 packs validated geometry, unit IDs and optional finish choices into a URL fragment using a frozen dictionary and CRC-16 for accidental corruption detection. Do not reorder the dictionary. No phone, name, note, location or image is encoded in the link. It is readable by anyone with the link, is not encrypted and cannot be revoked by deleting a copy. A request opens a WhatsApp draft for the same number as the main website. Users must send it themselves. Photos must be attached separately. Long messages can be copied manually.

Run node tools/test_share.js and python tools/test_portfolio.py alongside the previous game suites. The test intercepts WhatsApp before navigation. Reverting the release preserves the original current plan store and leaves gallery records untouched, but prior clients cannot open GAME.08 links or show the gallery.

### Per-wall survey lengths

The Wall lengths dialog edits all orthogonal edges in whole centimetres. Rectangles keep opposite sides equal. For irregular outlines, enter all lengths or choose an explicit correction for each unmatched axis. The preview validates closure, bounds, crossings and all units before committing. Coordinates remain in the current schema. Wall-attached items follow their wall, retaining their offset from the plan's left or top end unless flush with the far end. Review the movement list before applying. Conflicts block application. Starting with an empty measured room requires a separate confirmation and can be undone. The wall editor keeps this change in its draft until Apply layout.

Run node tools/test_survey.js and python tools/test_survey.py with the other planner tests.

### GAME.10 — Kitchen layout gallery

Open Kitchen layouts to preview 17 furnished families or start empty. Rotate, mirror and choose one of five cabinet combinations. Preview uses a temporary plan. Apply replaces the working drawing and can be undone during the session. Save a named copy first for longer-term recovery. The original presets remain in the selector.

Model dimensions start a fresh room. My room keeps the current rectangle, openings, structural elements and services while replacing furniture. A window can suppress overlapping upper units. Check the preview and try another orientation if blocked. Use the wall editor and Plan all walls for irregular rooms. Templates are design suggestions and need on-site verification before manufacture.

Run `node tools/test_templates.js` and `python tools/test_gallery.py` with Playwright and CHROMIUM_PATH alongside the existing play suites. Revert the gallery commit as a unit to roll back. The saved plan format is unchanged.

### WEB.11 — Private quotations

The three illustrative fit-out levels are optional and saved in this browser. The cards and request form share a single selection. Customers may specify a quantity or request help without choosing a level. Rates, calculated amounts and margins stay outside the public site and game. The final quote is handled directly by Fratelli. The old client-entered rate calculator has been retired for this reason.

Edit the shared packages in index.html and regenerate with python tools/catalog.py. Test both languages with tools/test_catalog.py, tools/test_choices.py and tools/test_work.py using CHROMIUM_PATH.

Next in order are realistic finish previews, matching before/after photography, guided recommendations, survey bookings, private client accounts, production tracking and factory videos. Kitchen game challenges use points instead of currency. Photo uploads and ERP integration need consent, restricted storage and authenticated server-side access.

### WEB.12 — Kitchen finish preview

Open /#finishes over HTTP(S). The comparison opens on Al Rehab with wide and detail views. Bayt Watan remains available and is used for legacy selections. Keep the original crops and aspect ratios aligned with finish.js masks. Each cabinet row offers 35 colours. The three surface effects, seven worktops and six hardware choices are illustrative. Confirm samples on site. Only selection indices and attachment status are stored. The kitchen request includes the combination in text, while the printable preview includes the rendered photo.

Run python tools/test_finish.py with Playwright alongside the studio, choices, catalog and work suites. The test serves local files on one origin and intercepts messaging. Local file URLs can block canvas pixel reads.

### WEB.13 — Sliding comparison

At /#finishes, compare the actual project photo to the simulated finish, or pin the current selection and change colours to compare two alternatives. Drag across the photo or use the keyboard arrows, Home and End. Swap makes the pinned option current. The kitchen enquiry and printable image use the current full design. Pins are temporary and cleared when switching scenes, restoring choices or leaving comparison. No images are uploaded. The comparison does not represent a construction timeline.

Run python tools/test_split.py and tools/test_finish.py with Playwright to check all three scenes and the enquiry flow.

### WEB.14 — Fratelli assistant

Open /#assistant. Local rules in guide.js use six product categories, 18 priorities, the fit-out level, optional paired dimensions and kitchen wall availability. The 230 and 280 cm cutoffs on the shorter room side are conservative prompts for discussion. They do not validate clearances, openings, services or manufacturing dimensions. The project photo is illustrative and sample details come from atelier.js. No external model, pricing engine or automatic submission is used.

Only adding to the enquiry stores the recommendation inputs locally. The shared level and active project determine what appears in the request. Test using python tools/test_guide.py alongside the existing catalog, work, studio, choices, finishes, split and atelier checks.

### WEB.15 · Site surveys
Use /#visits to request or track a proposed Cairo-time visit. Keep the private FR code. Retry the same submission without reloading on uncertain delivery. WhatsApp is independent. The owner confirms appointments manually at /visits/ and contacts the customer separately. Use consistent team names for slot conflict detection.

The deployed fratelli-visits function uses backend/visits/index.js with gateway JWT verification off for public actions. Staff actions independently verify Supabase Auth, AAL2, session and private membership. Apply schema.sql once in a new environment. Provision only approved MFA-enabled owner UUIDs in fratelli_visits.managers through trusted SQL. Never ship database credentials or service keys. Removing membership revokes access. To roll back disable the function and revert the site release, retaining the private data. No ERP tables are written.

Run python tools/test_booking.py with Playwright Chromium (optional CHROMIUM_PATH). It intercepts auth and API traffic. Rebuild project pages with python tools/catalog.py after template changes.

### WEB.16 · /portal/
The main private receipt is a bearer credential. Its owner may optionally link up to nine other receipts by supplying their full codes, and import up to ten named planner copies. Linked requests expose status, project type and calendar slot. Use one main receipt consistently. No email or phone lookup. A lost receipt cannot be recovered here. Unlinking leaves the booking intact. Opening a plan uses the designer's existing URL fragment import. Removing the portal copy does not erase local plans or previously shared links.

The site stores no portal session in browser storage. Portal data is AES-GCM encrypted before persistence with a fresh IV and a domain-separated key derived from the receipt. The trusted service receives the receipt over HTTPS for every operation. Never log request bodies. Revision conflicts require refresh. Apply backend/portal/schema.sql after WEB.15. Deploy backend/portal/index.js as fratelli-portal with application-level receipt authentication. No ERP grants or public table access. Run python tools/test_portal.py and tools/test_booking.py with Playwright and CHROMIUM_PATH. They mock remote calls and use separate browser contexts.

### WEB.17 · Production milestones
In /visits/ open a completed visit and explicitly record contract approval, production, quality, readiness, installation and handover in that order. Confirm each change. The timeline records Cairo dates when the manager reports each milestone. Correct the last entry one step at a time. Estimated handover is optional and is cleared on delivery. Portal users refresh /portal/ to see the latest status. No automatic messages or ERP writes.

Apply backend/progress/schema.sql after WEB.15, run backend/progress/test.sql (requires an enrolled manager and rolls back its synthetic data), deploy both updated Edge functions and publish the site. The private log includes staff IDs and revisions. The customer timeline returns dates and estimated handover only. Keep the order of stages.js stable. Test with tools/test_progress.py, tools/test_booking.py and tools/test_portal.py.

### WEB.19 · /renew/
Local colour preview uses manually outlined areas and the original photo. It never uploads the source. Only the explicit generation button after consent sends the resized JPEG and structured options to the fratelli-renew Edge Function. The provider receives the image for editing. Do not log image bodies or keys. Do not promise zero provider retention. Images are not included in survey requests. The link carries only seven catalogue indices, whose order must remain stable.

Deploy backend/renew/schema.sql once on the private visits schema. Deploy backend/renew/index.js and renew/options.js together as index.js and options.js in fratelli-renew with public access and the FRATELLI_IMAGE_KEY secret in Supabase. Removing the secret disables generation. The endpoint is public, so the database enforces a shared cap of ten provider attempts per Cairo day, including failures. CORS is not authentication. GET reports configuration and quota only, not key validity or available provider credits. Never put provider credentials in the repository.
Run node tools/test_renew_api.js and python tools/test_renew.py for offline tests.
