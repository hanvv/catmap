# Prototype Gap Research

## Scope and evidence

Research-only comparison of the React reference app, the native Mini Program map home, the prior MVP artifacts, and current configuration. Existing uncommitted files were preserved. `task.py current --source` reports no resolver pointer, so the user-specified task directory was used as the research target; no task was started.

## Confirmed observations

- **Observer data and template use different field sets.** The working-tree edit renamed data to internal fields while WXML still reads properties. Mini Program properties remain available to WXML, so this is redundant synchronization, not proof of invalid bindings or blank rendering. Verify runtime behavior before choosing whether to remove redundant internal state or bind it consistently.
- **README configuration text is stale relative to the checked-in config.** `README-MINIPROGRAM.md:3` says the config uses `touristappid`, while `project.config.json:21-25` currently contains a real-looking AppID and `miniprogramRoot`. This is documentation drift, not proof of simulator failure. The AppID change is an existing uncommitted user change and must not be reverted.
- **Runtime coverage is incomplete by design.** The archived implementation record says `10-03-wechat-map-mvp/implement.md:16-25` passed TypeScript/state/build checks but did not run Developer Tools compilation, native tiles, permission recovery, custom style, marker touch, safe-area, or device smoke tests. The blank screenshot cannot be declared resolved from repository checks alone.

## Hypotheses requiring Developer Tools/device verification

- **Host sizing may collapse the map.** `miniprogram/components/cat-map/index.wxss:1` gives `.map` `height: 100%`, while the host `<cat-map>` has no explicit height in `miniprogram/pages/map/map.wxml:4`; the parent `.map-area` is `100vh` in `miniprogram/pages/map/map.wxss:1`, but percentage sizing through a custom-component host needs platform verification. This is a credible rendering hypothesis, but not confirmed until the component bounding box/map pixels are inspected in Developer Tools.
- **Native map layering may hide ordinary overlays or receive touch events unexpectedly.** The map is a native `<map>` component (`miniprogram/components/cat-map/index.wxml:1`) and page overlays use ordinary views/buttons with z-indexes (`miniprogram/pages/map/map.wxss:1`). WeChat native-component layering and touch behavior vary by platform/version; verify whether the topbar, status card, demo button, and sheet are visible/clickable over real map tiles. There is no repository evidence proving this is the blank-page cause.
- **Simulator/platform capability may be involved.** `miniprogram/app.json:10-17` declares location permission and `requiredPrivateInfos: ["getLocation"]`; `project.config.json:11-19` enables TypeScript compiler support and related compile settings. These are plausible prerequisites, but no local artifact proves the simulator rejected either setting. `MAP_STYLE.enabled` is intentionally false in `miniprogram/config/map.ts:8-12`, so custom style absence should not make the native map blank.

## Mini Program versus React prototype

- **Shared map-home intent exists.** The native page contains brand/location controls, search/filter, map, status/retry feedback, demo region, and cat sheet (`miniprogram/pages/map/map.wxml:1-5`; page state and permission fallback in `miniprogram/pages/map/map.ts:11-30`). This matches the archived MVP requirements for real map, location, local mock cats, marker selection, and fallback browsing (`.trellis/tasks/archive/2026-10/10-03-wechat-map-mvp/prd.md:4-20`).
- **Map rendering is intentionally different.** React uses a CSS/SVG illustration with water, parks, roads, and landmarks (`components/Map/ArtisticMap.tsx:3-27`) inside a mobile simulator shell (`App.tsx:37-63`). The Mini Program correctly uses native streets/gestures via `<map>` (`miniprogram/components/cat-map/index.wxml:1`); porting the SVG artwork would violate the archived MVP decision that the native map is the production engine (`.../design.md:1-23`).
- **Visible visual gaps:** React has a centered 400x850 framed mobile shell, floating avatar/search/filter controls, animated markers, a global bottom navigation with Explore/Journal and a central discovery action, a discovery overlay, and a richer sheet with backdrop, navigation action, like state, gender badge, friendliness stars, and distance (`App.tsx:38-118`, `components/Map/Marker.tsx:10-39`, `components/Navigation/BottomNav.tsx:11-51`, `pages/Discovery.tsx:16-56`, `components/Sheet/CatBottomSheet.tsx:17-90`). The Mini Program currently has a full-page topbar/search/status layout and a simpler sheet (`map.wxss:1`, `components/cat-sheet/index.wxml:1-3`, `index.wxss:1`). These are alignment gaps, not necessarily MVP defects.
- **Original intentional scope cuts:** the archived MVP explicitly defers login/accounts/backend, synchronization, uploads, comments/feed, badges, cross-device state, other platforms, custom map engine, and full discovery/journal pages (`.trellis/tasks/archive/2026-10/10-03-wechat-map-mvp/prd.md:22-35`). Therefore Journal, Discovery, React animation parity, and CSS/SVG map parity should not enter the first fix unless the user expands scope.

## Blank simulator interpretation

The supplied screenshot shows a blank simulator and property/data collision warnings. Current edits address collisions, but screenshot freshness is unknown. Property bindings remain valid; reproduce the blank page and inspect component bounds, compilation output, native map loading, and overlay layering before assigning a root cause.

## Current validation commands

Documented/relevant repository checks (`README-MINIPROGRAM.md:13-22`, archived record `implement.md:24-31`):

```bash
npx tsc --noEmit
npx tsc -p miniprogram/tsconfig.json --noEmit
node --experimental-strip-types miniprogram/pages/map/state.test.ts
npm run build
git diff --check
```

These do not validate WeChat Developer Tools rendering. Required manual checks remain: compile/open with the configured project, verify map host has non-zero bounds and native tiles, inspect console warnings, verify overlay visibility/touch, deny/retry location, marker tap/sheet, safe-area layout, and real-device map/custom-style behavior (`README-MINIPROGRAM.md:7-11`; archived `implement.md:17-25`). No installation was performed.

## Highest-value scope decision

Decide whether the next implementation is **MVP restoration only**: verify property/data synchronization, explicitly size/verify the map host, and validate native layering/permission fallback; or whether it should also add React-only surfaces (Journal, Discovery, bottom navigation, richer sheet, animated marker parity). The evidence supports MVP restoration as the blocking prerequisite; prototype parity should be a separately approved second scope.
