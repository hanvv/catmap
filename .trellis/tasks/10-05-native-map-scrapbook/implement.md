# Implementation Plan

1. Read the WeChat mini-program frontend spec and current map/page/component contracts; inspect all existing dirty files before editing.
2. Audit current map page dimensions, overlays, marker assets, and error/status placement against the prototype palette and safe-area rules.
3. Keep the native map contract intact and refine `MAP_STYLE` handling so only real configured personalized styles can be enabled; preserve the usable default path.
4. Apply the scrapbook visual system to map-owned controls, marker presentation, and existing sheets/navigation using local assets and stable dimensions. Keep overlays non-blocking to map gestures.
5. Add or adjust focused state assertions only where behavior contracts change; do not add a custom map renderer.
6. Run `npx tsc --noEmit`, `npx tsc -p miniprogram/tsconfig.json --noEmit`, `node --experimental-strip-types miniprogram/pages/map/state.test.ts`, `npm run build`, and `git diff --check`.
7. Run a full-scope quality review covering all affected mini-program files and the frontend spec; fix findings before runtime verification.
8. Compile in WeChat Developer Tools and, when credentials/device are available, verify map rendering, gestures, marker taps, error fallback, safe areas, and personalized style. Record unavailable runtime checks explicitly.

## Risk / Rollback Points
- If personalized style configuration is unavailable, leave it disabled and validate the fallback UI.
- If an overlay intercepts map gestures or causes blank rendering, remove/reduce the overlay while retaining solid scrapbook colors.
- If marker artwork harms hit targets or performance, revert to the existing native marker dimensions and local assets.
