# Developer Tools Runtime Verification

Date: 2026-10-05

## Environment
- WeChat Developer Tools: Stable 2.01.2510250 on macOS
- Project: `/Users/vv/Documents/workspace/catmap`
- IDE HTTP port: `36214`
- AppID used by the IDE: `wxbc9219b23c0599fa`
- The repository configuration keeps personalized map styling disabled (`MAP_STYLE.enabled=false`).

## Commands

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli open --project /Users/vv/Documents/workspace/catmap --port 36214 --lang zh
/Applications/wechatwebdevtools.app/Contents/MacOS/cli auto --project /Users/vv/Documents/workspace/catmap --port 36214 --lang zh
```

Both commands returned success. The runtime screenshot is stored at `research/developer-tools-runtime.png`.

## Verified by screenshot
- The Developer Tools simulator launched successfully.
- Native map tiles are visible with real roads, labels, water, and parks; the map host is non-zero.
- The floating search control, filter control, avatar, demo-area control, location control, cat marker, and bottom navigation render together.
- The scrapbook treatment is visible on page-owned controls while the map itself remains a native map.
- No blank map or obvious full-screen overlay failure was observed.

## Not verified
- Marker tap, map pan/zoom, sheet dismissal, Journal/Discovery actions, search/filter behavior, and permission recovery were not exercised through an automator client or documented manual taps.
- Personalized map palette was not verified. The style is disabled and Developer Tools cannot establish final appearance of a published WeChat personalized style.
- Real-device safe-area, touch hit areas, performance, and production map-style behavior remain outstanding.

## Conclusion
Developer Tools compile/launch and visual smoke verification passed. This is not a complete interaction or real-device acceptance pass.

## Follow-up visual review

A foreground screenshot was captured at `research/developer-tools-style-review.png`.
- Three circular cat-photo markers with sticker borders and status dots are visible.
- Warm off-white floating surfaces and orange navigation accents are visible.
- The underlying map is still the standard native map, with dense labels and conventional roads. The intended personalized scrapbook tile palette has not been delivered or verified because `MAP_STYLE.enabled=false` and `subkey` is empty.
- The location control appears horizontally elongated; visual parity with a circular prototype control is not established.
- The IDE console displays four warning indicators and a visible source reference to `components/cat-sheet/index.wxss:26:7`. The warning text was not captured, so its cause and impact remain unverified; this run must not be reported as warning-free.
- Mini-program TypeScript and `git diff --check` passed again. These checks do not prove runtime styling.

Final scrapbook tile acceptance is blocked pending a published style configuration and real-client verification. No placeholder key was enabled and no business code was modified during this review.
