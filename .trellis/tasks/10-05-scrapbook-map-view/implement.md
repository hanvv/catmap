# Implementation Plan

1. Snapshot dirty-file baseline, load native-map contracts and task artifacts, and inspect current page/state tests before edits.
2. Add failing tests for default schematic mode, no initial location request, first native activation, preserved region/filter on switching, ID placements, unknown/unmapped/empty states, and inactive region events.
3. Implement pure placement/mode contracts and local `scrapbook-map` component using WXML/WXSS, local avatars, non-geographic shapes, and stable ID placements.
4. Integrate component registration and '手账 / 真实地图' switch; reuse shared controls/details, isolate native-only errors/location UI, and keep the bounded location flow intact.
5. Run root and mini-program TypeScript checks, state tests, style fallback tests, `npm run build`, and `git diff --check`. No package install and no invented lint command.
6. Dispatch full-scope trellis-check review against requirements and map contracts; correct findings and rerun gates.
7. Open/compile in existing Developer Tools; capture default schematic and native screenshots. Exercise switch, marker/details, filters, and Journal/Discovery only when an actual tap or usable automator session is available. Record blocked interaction/device checks explicitly.
8. Review/update specs for dual-mode semantics, then present a task-only commit plan without mixing prior changes.

## Validation Commands
```bash
npx tsc --noEmit
npx tsc -p miniprogram/tsconfig.json --noEmit
node --experimental-strip-types miniprogram/pages/map/state.test.ts
node miniprogram/components/cat-map/style.test.mjs
npm run build
git diff --check
```
Add a separate placement test command if required by implementation; no additional dependency.

## Risks and Rollback
- Native map remount: preserve page region and ignore stale region events outside native mode.
- Illustration/controls overlap: adjust schematic safe bounds, never shift cat coordinates based on filtered count.
- Rendering incompatibility: simplify local shapes rather than adding a native overlay or browser-only renderer.
- Missing runtime control session: screenshot evidence supports rendering only; report interaction checks outstanding.
- Preserve existing edits; roll back only this task's new component and isolated integration hunks.
