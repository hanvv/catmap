# Implementation Plan

1. [x] Reconcile the PRD and preserve the existing uncommitted map component/config edits.
2. [x] Verify and fix native map rendering: property/data synchronization, explicit component/page dimensions, map error visibility, and demo fallback.
3. [x] Refactor the map page shell for map/journal view state and bottom navigation without breaking location, search, filter, or marker flow.
4. [x] Add prototype-aligned floating avatar/search/filter controls and update the cat marker/detail-sheet presentation, including like and demo navigation feedback.
5. [x] Add the Discovery overlay with New Cat and Status Update actions that provide explicit non-persistent demo feedback.
6. [x] Add the Journal view with profile header, level/stat summary, badges, and stamp collection using local/static demo data.
7. [x] Apply responsive/safe-area WXSS and ensure map overlays reserve space for navigation and sheets on common phone widths.
8. [x] Run validation: `npx tsc --noEmit`, `npx tsc -p miniprogram/tsconfig.json --noEmit`, `node --experimental-strip-types miniprogram/pages/map/state.test.ts`, `npm run build`, and `git diff --check` (all pass; Vite reports pre-existing `/index.css` warning). Image package size and WXSS compatibility review also passed after the visual rework.
9. [~] Compile and smoke test in WeChat Developer Tools; the existing screenshots verify map rendering and the fixed circular controls only. `cli auto` reconnects on port 36214, but no automator package/client or permitted OS accessibility session is available; marker/sheet, Journal/Discovery actions, scrolling, permission recovery, touch layering, and device checks remain unverified. Existing Service Port remained enabled; `cli auto` succeeded, Developer Tools emitted `simulator launch success`/`webview page ready`, and real simulator screenshots are recorded in `research/simulator-runtime.png` and `research/simulator-runtime-fixed.png`. The screenshots verify non-zero map rendering, native tiles, location-success fallback/status, floating controls, and bottom navigation. A WXSS regression fix pins avatar/discovery button flex sizes. No usable automator client or selector/tap session was available, so marker/sheet, Journal/Discovery actions, permission denial recovery, scroll, gesture, native overlay hit testing, and device checks remain unverified (see `research/runtime-verification.md`).
10. [~] Quality review and visual rework review completed for confirmed static issues; package assets, unsupported layout primitives, button defaults, status overlap, and non-persistence wording were fixed. Precise prototype geometry and runtime visual acceptance remain pending; spec update/commit remain with the parent workflow and no commit was created.

## Risk Checkpoints
- Native map must remain the production engine; do not replace it with the React SVG map.
- Do not add package dependencies or backend/persistence behavior.
- Do not overwrite unrelated existing work in `miniprogram/components/cat-map/index.ts` or `project.config.json`.
- Check map host bounds and native overlay touch behavior before treating styling as complete.

## Reopened Visual Acceptance
- [~] Local cat photos and icons are bundled and valid, but their original photo provenance is not recorded and no screenshot comparison proves reference fidelity; exact prototype content/geometry remains for visual review.
- [~] Static calibration and compatibility fixes applied; runtime geometry/touch behavior and screenshot comparison remain outstanding.
- [ ] Preserve native map, permission recovery, filtering, selection, and session-only likes with regression coverage.
- [~] Static gates and independent review pass. Existing map screenshots cover only map home; no usable automator/manual tap session means sheet, Discovery, and Journal screenshots are missing and remain explicitly unverified.
- [ ] User visual review before commit; prior completion marks describe the first functional pass, not visual acceptance.
