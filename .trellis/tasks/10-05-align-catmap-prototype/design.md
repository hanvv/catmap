# Technical Design

## Runtime Boundary
Keep the native WeChat Mini Program isolated under `miniprogram/`; the React/Vite app remains an unchanged visual reference. Do not add dependencies or port browser DOM/Tailwind code into WXML.

## Page Model
Use the map page as the shell with a page-owned `view` state: `map` or `journal`, plus `isDiscoveryVisible`, `selectedCat`, map location state, query, and filter. The map view composes the native map, floating controls, marker-driven cat sheet, and bottom navigation. The journal view composes a static demo profile/stats surface and the same bottom navigation.

The Discovery overlay is a WXML/WXSS modal. Its two actions show a clear demo-only toast or modal and do not create records, call a backend, or mutate Journal data. Overlay backdrop and close controls restore the previous view.

## Component Boundaries
- `pages/map/`: owns navigation, modal state, location permission, search/filter, selected cat, and demo feedback.
- `components/cat-map/`: owns native map bindings, marker conversion, and map events only.
- `components/cat-sheet/`: owns selected-cat presentation, close, like state, and demo navigation action.
- New presentational components may be added for bottom navigation, discovery, and journal where that reduces WXML complexity; each must have explicit JSON registration.
- `data/cats.ts` remains the single source for map demo cats; journal data is static page presentation data.

## Visual Rules
Match the React reference's warm paper/cocoa/orange palette, rounded floating controls, bottom pill navigation, orange central paw action, dark discovery scrim, rounded journal header, and cat detail hierarchy. Reserve safe-area and bottom-navigation space. Keep native map streets and gestures as the map background; exact React SVG map parity is intentionally impossible and out of scope.

## State Contracts
- Map and location contracts remain those documented in `.trellis/spec/frontend/wechat-miniprogram.md`.
- Navigation actions must clear the selected cat when leaving the map.
- Discovery dismissal must not change map location or journal demo data.
- Demo action feedback must be explicit and non-persistent.
- Permission denied/unavailable must leave the map browseable.

## Compatibility And Rollback
Use only standard WXML/WXSS/TypeScript and existing local assets. If a native overlay or map binding is unsupported in Developer Tools, keep the map functional and move that presentation into ordinary page layers. Roll back only the new mini-program UI files; preserve existing uncommitted `index.ts` and `project.config.json` work unless a directly related fix is required.

## Validation
Run root and mini-program TypeScript checks, the state harness, web build, and `git diff --check`. Then compile in WeChat Developer Tools and manually verify map pixels, navigation, discovery dismissal/demo feedback, journal scrolling, permission fallback, marker tap, sheet close, and safe-area spacing on the supplied viewport/device.

## Fidelity Rework Boundary
Replace placeholder UI assets with local icons/photos and calibrated WXSS, using the reference's 384px inner content width as the scaling baseline. Keep native navigation and map rather than the desktop phone frame. Separate cat photo assets from composited native marker artwork. Preserve location/search/filter/state contracts. Keep mandatory demo/permission feedback unobtrusive and actionable rather than permanently covering the visual composition.
