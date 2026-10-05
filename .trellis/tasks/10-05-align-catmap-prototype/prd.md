# CatMap Mini Program Prototype Alignment

## Goal
Restore visible mini program content and align the full React prototype surface: map home, floating bottom navigation, Discovery overlay, and Journal view. Users can browse demo cats, switch views, and inspect all prototype surfaces without backend setup.

## Background
- The supplied `/Users/vv/Desktop/截屏2026-10-05 10.37.56.png` is the current WeChat developer-tool simulator, not the target prototype. It shows blank content below the native navigation bar and data/property collision warnings.
- The reference is `App.tsx`, `components/Map/`, `components/Navigation/BottomNav.tsx`, `components/Sheet/CatBottomSheet.tsx`, `pages/Discovery.tsx`, and `pages/Journal.tsx`.
- Existing `miniprogram/pages/map/map.wxml:1-5` defines the map and MVP overlays. `miniprogram/components/cat-map/index.wxss:1` has percentage map height with no explicit host size; this is a rendering hypothesis, not a proven cause.
- Current uncommitted `miniprogram/components/cat-map/index.ts` already renames internal data fields; WXML can still read properties. Different field names alone do not prove a blank-map defect.

## Requirements
- R1: Diagnose and fix blank content; retain native streets, panning/zooming, demo region, location permission recovery, search/filter, and marker selection.
- R2: Align map-home floating avatar/search/filter controls, warm palette, rounded controls, cat markers, and detail-sheet hierarchy to the React reference.
- R3: Provide floating Explore/Journal navigation, active-tab styling, and central Discovery action. Returning to the map preserves browsing state; leaving it closes selected-cat details.
- R4: Provide Discovery's dark overlay, New Cat and Status Update choices, backdrop dismissal, and close action. Choice actions explicitly report that publishing is unavailable in the demo; they create no records.
- R5: Provide Journal's profile header, level, demo statistics, badges, and stamp collection; content scrolls without bottom-navigation obstruction and is visibly demo data.
- R6: Detail-sheet close/backdrop controls work. Prototype like feedback is session-only; unsupported business actions provide explicit demo feedback rather than appearing to succeed.
- R7: Layout accounts for native navigation/status area and bottom safe area, with usable touch targets. Do not copy the Web prototype's desktop device frame.
- R8: Keep the React/Vite reference unchanged and preserve unrelated uncommitted work and the user's AppID.

## Acceptance Criteria
- AC1 (R1): Developer Tools displays the page and real map; denied/unavailable location leaves the demo map usable with actionable feedback. Map host and overlay bounds are non-zero; map errors are visible.
- AC2 (R2, R7): At a matching phone viewport, avatar/search/filter, markers, sheet, and bottom pill navigation follow the reference hierarchy, color and shape; no clipping, native-bar overlap, or obscured essential controls.
- AC3 (R3): Explore/Journal switching and avatar-to-Journal navigation work; tab styling reflects the current view, map state survives switching, and stale sheets do not reappear.
- AC4 (R4): Discovery opens from either view, closes via close/backdrop, blocks underlying taps, and both choices show demo-only feedback without mutations.
- AC5 (R5): Journal displays profile, statistics, badges and stamp collection; all content is reachable by scrolling.
- AC6 (R6): Marker selection opens the correct cat; sheet dismissal preserves map state; like feedback does not persist or leak to a different cat; demo actions do not falsely report completion.
- AC7 (R8): Root and mini-program type checks, state tests, Web build, and diff whitespace checks pass. Developer Tools/device results are distinguished from static checks; unavailable runtime checks remain outstanding, not claimed as passed.

## Decisions And Constraints
- User selected scope B: include bottom navigation, Discovery and Journal, beyond the prior map-only MVP.
- User selected option 1: visual alignment and demo interaction only, no publishing forms or persistence.
- Native street map remains the approved engine. React's illustrated map is reference material; exact background and animated-marker parity are limited by platform capabilities and optional map-style qualification.
- Existing uncommitted `miniprogram/components/cat-map/index.ts` and `project.config.json` changes must not be reverted or silently included in a commit.

## Out Of Scope
Backend, login/accounts, real publishing/uploads, local submission/persistence workflows, live statistics, full cat-profile pages, new dependencies, changing AppID, and Web prototype changes.

## Planning Status
No blocking product questions remain. Final planning review and fresh implementation approval are required before task activation.

## Visual Fidelity Rework (User Approved)
- User requested faithful reproduction after rejecting the coarse first pass; real business data may remain mocked.
- Match reference labels, photos, icons, badge content, statistics, spacing, and sheet hierarchy instead of Unicode placeholder controls.
- Use stable bundled mock image assets where feasible; retain native map and permission behavior. Do not claim illustrated map parity.
- Visual acceptance remains outstanding until screenshots of map, sheet, Discovery, and Journal can be compared at equivalent content width.
