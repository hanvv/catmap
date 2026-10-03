# WeChat CatMap Map MVP

## Goal
Deliver a native WeChat Mini Program map MVP that validates the CatMap visual direction and core nearby-cat workflow: real street map, location, pan/zoom, mock cat markers, and a cat detail bottom sheet.

## User Value
A user can open the mini program, see a real map centered on their location when permission is available, browse nearby cat markers, and inspect a cat without requiring login or backend data.

## Requirements
- Target platform is WeChat Mini Program. The first implementation uses the native `map` component and does not add cross-platform support.
- The map uses real street data and supports location display, panning, zooming, and returning to the current location.
- The MVP uses local mock cat data adapted from `types.ts` and `constants.tsx`; no login, backend API, upload, moderation, or persistent user data is required.
- Cat markers use the existing visual direction: circular cat image, white border, orange accent, and status indicator.
- Selecting a marker opens a bottom detail sheet containing the cat image, name, badges, friendliness, distance, description, and close action.
- Location permission states are explicit: granted, denied, unavailable/error. Denial must not prevent browsing the default demo map.
- The visual direction is real map plus softened/customized map colors and branded overlays. The CSS/SVG demo map is reference material, not the production map engine.
- Community cat locations must remain mock or obfuscated in this MVP; no exact production location data is exposed.

## Out Of Scope
- WeChat login, accounts, backend services, database, and admin moderation.
- Real cat data synchronization, image upload, AI review, comments, feed, badges calculation, and cross-device state.
- Other mini-program platforms.
- A custom map engine or a CSS/SVG replacement for real streets.

## Acceptance Criteria
- [ ] The project contains a mini-program directory that can be opened and compiled by WeChat Developer Tools.
- [ ] The map page renders a real street map and supports pan and zoom.
- [ ] Permission granted centers the map on the user location and the location control returns to that location.
- [ ] Permission denied or location failure leaves the demo map usable and shows actionable status feedback.
- [ ] Mock cat markers render and marker selection opens the detail sheet; closing it preserves map browsing state.
- [ ] The map visual uses a soft palette, reduced visual noise where platform styling permits, branded controls, cat markers, and the rounded detail sheet.
- [ ] Marker and overlay touch targets remain usable on common phone widths.
- [ ] The map style configuration and any platform limitations are documented in the implementation notes.
- [ ] Existing Web prototype behavior is not broken by the addition of the mini-program directory.

## Constraints And Decisions
- Approved MVP scope: real map + real location + local mock cat data.
- Default implementation route: native WeChat Mini Program files, with existing React/Vite files serving as reference and remaining untouched unless a shared asset is needed.
- The project does not currently include WeChat Developer Tools, a mini-program app ID, or a Tencent map style configuration. Verification must distinguish repository/build checks from Developer Tools/device checks.

## Open Items
- Exact availability and fidelity of WeChat custom map styling must be verified in Developer Tools/device. If unavailable, use the native map with branded overlays and document the limitation.
- Full discovery and journal pages are deferred; the map page is the only required end-to-end page for this task.
