# Local Simulator Verification

## Environment and execution

- Existing WeChat Developer Tools Stable 2.01.2510250 on macOS; Node v22.23.2.
- User-enabled Service Port remained enabled at 36214. No packages installed, security settings changed, IDE quit/restart, uploads, publishing, or preview QR delivery performed.
- Inspected `cli auto --help` and installed automator declarations (`js/common/automator/out/*.d.ts`). No resolvable `miniprogram-automator` package or executable client implementation was found locally.
- `cli auto --project /Users/vv/Documents/workspace/catmap --port 36214 --lang zh` returned success.
- CLI help defines `--port` as the IDE HTTP port; `--auto-port` appeared in the installed CLI bundle. The later diagnostic invocation with `--auto-port 36214` returned success and bound an IPv6 automation listener on the same numeric port as the IPv4 IDE HTTP listener. No working automator client session was established; do not interpret CLI success as interaction coverage.
- OS accessibility inspection failed with `osascript is not allowed assistive access` (-1728). No permission changes were made.
- Activated the already-running Developer Tools with `open -a` and captured the screen using built-in `screencapture`.

## Runtime evidence

- `simulator-runtime.png`: before layout fix. Real street tiles, current-location dot, location-success state, floating avatar/search/filter, demo-region button, and Explore/Discovery/Journal navigation are visible. Avatar and Discovery buttons incorrectly stretch into ellipses.
- `simulator-runtime-fixed.png`: after layout fix and IDE automatic compilation. Avatar and Discovery button are circular and the search field has regained its width.
- Screenshots are desktop captures at 2940 x 1912. The visible simulated device is approximately x=1923..2518, y=258..1542 in screenshot pixels. Its page/map area below native navigation is approximately 595 x 1146 screenshot pixels. These are visual estimates, not selector-derived layout measurements or logical device pixels.
- Developer Tools logs show `simulator launch success` and `webview page ready`; after the WXSS edit another `webview page ready` occurred at 11:32:01.622. The screenshot console reports launch time 2651 ms after the fix. The native navigation and bottom home indicator remain visible.
- Runtime fix: pin avatar and Discovery buttons with `flex: 0 0 <diameter>` and `box-sizing: border-box`. Explicit width/height alone did not prevent native button flex expansion in this simulator.

## Asset and source notes

- The bundled cat photos are local 320x320 JPEG derivatives of the prior 1024px PNGs; no source URL or license metadata is recorded in the repository, so their provenance and exact correspondence to the React Unsplash references cannot be claimed.
- A connectivity check to the React reference's first Unsplash URL returned HTTP 200 during this review, but no remote image was downloaded or substituted. No photo download failure was observed because no download was attempted.
- Marker PNGs were reduced to 128x128 8-bit RGBA and the unused marker JPEG was reduced to 200x200; the mini-program directory is approximately 424 KiB after optimization, with no image duplicate above the package budget observed in the checked tree.

## Checks

After the fix, root TypeScript, mini-program TypeScript, state/actual callback harness, Web build, and `git diff --check` all passed. Vite retains the existing `/index.css` warning.

## Remaining limits

- No automated or physical simulator taps were performed. Journal, Discovery overlay, cat markers/details, scrolling, close/backdrop, demo feedback, denied permission recovery, and map gesture retention remain runtime-unverified.
- The screenshot is centered on a successfully located Guangzhou region; fixed demo-cat markers are not visible in this frame. Do not claim marker or sheet coverage from it.
- Console shows three warnings, but their complete text was not available. IDE logs include optional plugin manifest errors and geolocation QQ-map responses reporting LAN IP. Current screenshot still shows location success and real tiles; no claim that all runtime warnings are resolved.
- The status card and demo-region control were moved into separate vertical bands in WXSS after the captured overlap; the updated bounds/touch behavior is not runtime-verified.
- WXSS no longer relies on `grid` or `aspect-ratio` for the stamp collection, and page/component button defaults are reset locally to prevent padding/margin/flex stretching. These are static fixes, not a claim of device fidelity.
- Real-device safe-area, permission recovery, native layering/touch, and optional map-style fidelity remain outstanding.
