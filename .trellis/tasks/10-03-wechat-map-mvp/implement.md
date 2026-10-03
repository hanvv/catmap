# Implementation Plan

1. [x] Create the isolated `miniprogram/` native project and app/page registrations.
2. [x] Port the CatMap mock data and palette into mini-program-safe TypeScript/WXSS files.
3. [x] Implement the `cat-map` component around the native `map` component with markers, pan/zoom, region events, center reads, and location control.
4. [x] Implement map page permission handling and a usable default-region fallback, including bounded concurrent location requests.
5. [x] Use local transparent PNG marker assets with circular crops, orange/white borders, status dots, name callouts, and explicit touch dimensions.
6. [x] Implement the bottom detail sheet and selected-marker state synchronization.
7. [x] Add local search/filter controls and wire them to mock data.
8. [x] Add the optional map style configuration placeholder, project setup documentation, and explicit native fallback behavior.
9. [x] Run repository build/type checks and inspect generated project files for registration/path errors.
10. [x] Repository review and available checks completed; Developer Tools/real-device verification remains manual and unavailable in this environment; setup and remaining checks are recorded in `README-MINIPROGRAM.md`.

## Check Results

- Added Developer Tools TypeScript compiler-plugin configuration and `requiredPrivateInfos: ["getLocation"]` declaration.
- Remaining visual gap: selected-marker animation and exact touch-area behavior require real-device verification. The checked-in marker assets now provide circular crops, orange/white borders, and status dots; native label/callout behavior remains platform-rendered.
- Remaining test gap: the existing harness covers filtering, selection lookup, and the request gate only; it does not execute page callbacks, authorization failures, region preservation, or native map component integration. Available passing checks must not be interpreted as coverage of these behaviors.

- Fixed the location request gate so an authorization prompt remains part of the active request. Repeated location taps cannot overlap the authorization/get-location sequence, and denied authorization releases the gate exactly once.
- Fixed the marker asset contract: checked-in marker files are transparent PNGs under `/assets/markers/`, and mock records use status-specific Mini Program-root-relative paths.
- Fixed native `regionchange` handling to read `event.detail.type`, persist the current map scale with the center, and surface map context failures through the page status state.
- `MAP_STYLE.enabled` remains `false` intentionally. No Tencent custom style ID or AppID qualification is present, so custom style fidelity is not claimed.
- Passed `npx tsc --noEmit`, `npx tsc -p miniprogram/tsconfig.json --noEmit`, `node --experimental-strip-types miniprogram/pages/map/state.test.ts`, `npm run build`, and `git diff --check`.
- Not run: WeChat Developer Tools compilation, real map tile loading, privacy prompt recovery, custom style rendering, marker touch behavior, safe-area layout, and real-device smoke tests. These require Developer Tools and a device unavailable in this environment.

Validation commands:
- `npm run build`
- `npx tsc --noEmit`
- `find miniprogram -type f | sort`
- `git diff --check`

Risk checkpoints:
- Before adding custom map styling, confirm the supported configuration shape; keep it optional.
- Before finalizing marker assets, verify local paths and marker anchor dimensions.
- Do not alter existing React runtime behavior while adding the isolated mini-program.
