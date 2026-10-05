# Native Control Shape Fix

## Diagnosis
- Custom-sized controls used default-size WeChat buttons. Native default button width/appearance can compete with intended pill/circle geometry; the existing schematic screenshot also shows wide mode/sticker buttons. This is a source-level diagnosis, not a new native-mode rendering observation.
- The locate control had width/height but no fixed flex basis or explicit border-box sizing in its column toolbar. The Discovery close control had the same incomplete flex sizing. The follow-up review also found that the original locate/demo/mode/detail-close dimensions were below a practical 44px-equivalent tap target.
- The Demo area button had padding-based height and no explicit content-sized width or no-wrap rule. The segmented mode control had no bounded horizontal size.
- `cat-sheet` relied on `button` / `button::after` selectors inside isolated component WXSS, where class selectors are required for reliable local styling. Its custom-component host also lacked explicit overlay dimensions.
- Search already used a flexible, `min-width: 0` pill wrapper and fixed icon. Its adjacent filter control now explicitly uses border-box sizing, and its absolute label is anchored to the control rather than the whole search row.
- Native map/page renderer hosts already have non-zero dimensions; they were preserved. Native utilities remain at `330rpx + safe-area-inset-bottom`, separate from the status band at `210rpx + safe-area-inset-bottom` and bottom navigation. No unproven native-map overlay was added.

## Changed Files
- `miniprogram/pages/map/map.wxml`: mark custom-sized avatar/filter/mode/demo/locate/retry/Discovery-close buttons as `size="mini"` to opt out of native default large-button width; preserve all handlers.
- `miniprogram/pages/map/map.wxss`: reset minimum width/border/font, explicitly bound and flex-size mode controls, content-size the Demo area pill, fix locate/filter/Discovery-close box geometry, anchor the filter label, give primary controls 88rpx tap targets, and include the detail component in explicit host dimensions.
- `miniprogram/components/cat-sheet/index.wxml`: add the local `sheet-button` class and mini size to detail buttons.
- `miniprogram/components/cat-sheet/index.wxss`: class-based local button reset, explicit full-size overlay host, and explicit 88rpx close-control border-box geometry while preserving the scrapbook palette.
- `miniprogram/pages/map/state.test.ts`: focused source-contract assertions for native-button opt-out, local component selectors, host dimensions, fixed circle geometry, 88rpx tap targets, Demo area no-wrap sizing, and utility safe-area placement.
- `.trellis/tasks/10-05-scrapbook-map-view/research/control-shape-fix.md`: this report.

No map/location state or component public event contracts were changed. Unrelated dirty work was preserved; no packages were installed and no commits were created. Schematic sticker sizing remains outside this control-fix scope.

## Follow-up Review
- Reviewed the latest map and cat-sheet WXML/WXSS plus callback/style tests against the task artifacts and the reported control-shape issues.
- Fixed the remaining tap-target gap: mode buttons, avatar, Demo area, locate, and cat-sheet close now use stable 88rpx dimensions (filter and Discovery close remain 96rpx); flex bases and `box-sizing: border-box` remain explicit for circular controls.
- Moved the native map error card below the taller mode switch and kept native utilities at `330rpx + env(safe-area-inset-bottom)`, status at `210rpx + env(safe-area-inset-bottom)`, and navigation in its separate safe-area band.
- Static tests cover the updated dimensions and native-button reset. No runtime click, rendering, or device verification was performed or claimed.

## Validation
Node v22.23.2 / npm 10.9.8, existing dependencies only.
- Red: the state harness failed at `Reset native button dimensions and border` before the CSS changes.
- Green: state harness passed after changes, including existing actual page/sheet/map callback tests and the new static assertions.
- `npx tsc --noEmit` — passed.
- `npx tsc -p miniprogram/tsconfig.json --noEmit` — passed.
- `node --experimental-strip-types miniprogram/pages/map/state.test.ts` — passed.
- `node miniprogram/components/cat-map/style.test.mjs` — passed.
- `npm run build` — passed (Vite 6.4.1); existing `/index.css` missing-at-build-time notice remains.
- `git diff --check` — passed.

## Evidence Limits
No new Developer Tools rendering, automator interaction, or device verification was performed. The prior screenshot covers schematic mode only. Source assertions establish declared layout constraints, and callback mocks establish state/event behavior, not actual native rendering or hit testing. Recheck native Demo area/location/search/filter/close shapes, safe areas, and touch targets in Developer Tools and on a device before claiming runtime acceptance.
