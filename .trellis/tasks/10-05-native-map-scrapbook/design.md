# Technical Design

## Boundaries
Keep the native map boundary in `miniprogram/components/cat-map/` responsible for map properties, marker conversion, and map events. Keep page-owned scrapbook controls and decorative presentation in `miniprogram/pages/map/` and existing presentational components. Keep `miniprogram/config/map.ts` as the single configuration source for personalized map style activation.

## Data Flow
1. The map page passes cats, center, scale, and location state to `cat-map`.
2. `cat-map` converts cats into native markers and forwards map events without changing the page contract.
3. The native map renders real tiles and applies `subkey` / `layer-style` only when a valid configured style is enabled.
4. Page-owned controls and sheets render above the map with explicit dimensions, safe-area spacing, and touch boundaries.
5. Map/style failures flow through the existing `maperror` event to page-level actionable feedback while the native map remains mounted.

## Styling Strategy
- Use the WeChat personalized map editor for road, water, park, building, and label colors. Target the prototype's paper/warm palette without changing geometry.
- Use local marker artwork and WXSS for sticker-like marker framing and shadows; avoid animated or oversized markers that shift map layout or reduce hit reliability.
- Use a subtle page-owned paper treatment only where it does not intercept map gestures. If texture assets or overlay behavior are not reliable on device, fall back to solid paper colors.
- Keep search/filter, navigation, and sheet surfaces aligned to existing warm cocoa/orange tokens rather than adding a second palette.

## Compatibility
`MAP_STYLE.enabled` remains false without real configuration. The component must tolerate style configuration failure and continue displaying the native map. No new dependency or custom renderer is introduced. The React app remains unchanged.

## Rollback
The style can be disabled by reverting `MAP_STYLE.enabled` or clearing its configuration without removing map functionality. UI changes are isolated to mini-program files. Do not revert unrelated dirty files.

## Verification
Static: root TypeScript, mini-program TypeScript, state harness, Web build, and diff whitespace checks. Runtime: Developer Tools compile and real-device checks for map pixels, gestures, markers, permission recovery, safe area, and personalized style. Developer Tools alone cannot validate the published style's final visual appearance.
