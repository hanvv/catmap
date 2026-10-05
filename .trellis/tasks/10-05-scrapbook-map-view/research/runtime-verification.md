# Runtime Verification

## Environment and Commands
WeChat Developer Tools Stable 2.01.2510250 on macOS, existing project/AppID, IDE port 36214. CLI `auto` and `open` returned success. The first capture showed the IDE welcome page; after opening the project and allowing startup, `scrapbook-runtime.png` captured `pages/map/map` with a console launch time of 4496 ms.

## Screenshot Evidence
- Default '手账' mode is selected and '真实地图' switch is visible.
- Warm paper background, pale blue water, green park circles, illustrative road strokes, and pastel landmarks render locally.
- Three cat photo stickers and names are visible, together with search/filter, bottom navigation, and a readable schematic disclaimer above it.
- The native map is not mounted in this default view; the rendering is a non-geographic illustration.
- The switch and sticker cards appear horizontally wide. This is the rendered layout; close visual parity with the reference is not established.
- The console shows five warning indicators, with a visible source reference to `components/cat-sheet/index.wxss:26:7`, but warning text is not captured. This run is not warning-free acceptance.

## Limitations
No usable automator client or documented manual tapping session was established. Native-mode screenshot, actual switch taps, marker/details, search/filter, navigation, and device safe-area/touch checks remain outstanding. Mocked callbacks and static tests passed separately; they do not establish actual runtime interaction coverage. No real-device or personalized-style claim is made.
