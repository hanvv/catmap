# WeChat Mini Program Map Contracts

## Scope / Trigger
This project contains an isolated native WeChat Mini Program under `miniprogram/` alongside the React/Vite reference app. Use this contract when changing the mini-program map or its location flow.

## Signatures
- `cat-map` properties: `cats: Cat[]`, `latitude: number`, `longitude: number`, `scale: number`, `showLocation: boolean`.
- `cat-map` events: `markertap({ catId: string })`, `regionchange({ latitude: number, longitude: number, scale: number })`, `maperror({ message: string })`.
- `cat-sheet` property: `cat: Cat | null`; event: `close`.
- Location API calls use `wx.getLocation({ type: 'gcj02' })` because the WeChat map uses GCJ-02 coordinates.

## Contracts
- The native `map` component owns real streets, panning, zooming, and map rendering.
- The page owns permission status, selected cat, search/filter state, and fallback region.
- `LocationRequestGate` permits one location flow at a time; every accepted request must call `finish` on every success/failure branch.
- Location denial or failure leaves a default demo region usable and shows an actionable retry/settings action.
- Personalized map styling is optional. `MAP_STYLE.enabled=false` is the supported default until a valid WeChat personalized-map qualification and style configuration exist.
- `resolveMapStyle()` must reject enabled configurations without a non-empty `subkey` or positive safe-integer `layerStyle`; it returns native defaults plus an actionable configuration error.
- If a native map error occurs while a personalized style is active, clear the style binding once, keep the native map mounted, and forward the original platform error with a default-map fallback message.
- Exact production community-cat coordinates must not be placed in the client mock data.

## Validation & Error Matrix
| Condition | Required behavior |
|---|---|
| Permission granted and `getLocation` succeeds | Update map center, show location, set granted status |
| Permission denied | Keep demo region, show settings/retry action, do not throw |
| System/API location failure | Keep demo region, show retry action and failure message |
| Map ability/style failure | Keep native map usable and expose map error state |
| Marker id cannot resolve to a cat | Ignore selection without changing current sheet |
| Map region ends | Read center and scale, then update page state; do not start overlapping reads |

## Good / Base / Bad Cases
- Good: a marker tap emits a stable cat id and the page resolves it from the current filtered/source list.
- Base: no location is available, but the user can still pan, zoom, filter, and open mock cat details.
- Bad: passing WGS-84 coordinates to the WeChat map or treating a placeholder style id as an active custom style.

## Tests Required
- Assert one location request gate is active at a time and stale completion cannot clear a newer request.
- Assert query and filter combinations return only matching cats.
- Assert selected cat resolution returns `null` for an unknown id.
- Assert navigation clears selected-cat and discovery state without changing map region.
- Assert discovery actions provide explicit demo-only feedback and do not mutate journal data.
- Run both root and mini-program TypeScript checks, the state harness, and the existing Web build.
- Device verification must cover real map tiles, permission recovery, marker touch areas, safe-area layout, and personalized-style fidelity.

## UI Runtime Verification
- Native map wrappers and page hosts must have explicit non-zero dimensions; percentage-only child height is not enough for a custom-component host.
- Reserve a distinct vertical band above bottom navigation for status/error cards. Do not anchor status and fallback/demo controls to the same bottom coordinate.
- Fixed-size circular controls inside a flex row require both `flex: 0 0 <size>` and `box-sizing: border-box`; width/height alone can be stretched by the simulator.
- Treat CLI `auto` success as IDE connection status only. Claim runtime interaction coverage only after a usable automator session or documented manual taps; screenshots may establish rendering but not marker/sheet/navigation behavior.
- Personalized map colors require a published WeChat style and real-client verification; Developer Tools compilation cannot establish final tile appearance.

## Wrong vs Correct
### Wrong
```xml
<map latitude="{{latitude}}" longitude="{{longitude}}" />
```
```typescript
wx.getLocation({ type: 'wgs84', success: onSuccess });
```

### Correct
```xml
<map latitude="{{latitude}}" longitude="{{longitude}}" scale="{{scale}}" enable-zoom="true" enable-scroll="true" />
```
```typescript
wx.getLocation({ type: 'gcj02', success: onSuccess, fail: onFailure });
```

## Scrapbook / Native Mode Contract
- Scope: Explore may show either a local schematic or the geographic native map. `mapMode: 'scrapbook' | 'native'` is separate from `view: 'map' | 'journal'`.
- Signature: `scrapbook-map` receives `cats: Cat[]`, emits `markertap({ catId: string })` and `maptap`; `getScrapbookMarkers(cats)` returns `{ markers, missingIds }`.
- Default to scrapbook without requesting location. Mount only the active map. Native location activation is explicit and bounded by the existing request gate.
- Mode switches clear details but preserve filters and native region; in-page Journal navigation preserves mode. Schematic positions are fixed by synthetic cat ID, never by live user position or filtered-array index.
- Leaving native mode invalidates permission/settings/location sessions. Detached native components invalidate pending center/scale reads. Stale callbacks must not emit errors, open settings/modals, or overwrite active state.
- Validation: unknown marker ID -> ignore; missing schematic placement -> visible missing count; no matching cats -> distinct empty state; canceled native location -> explicit retry state, not indefinite pending.
- Good: a filtered cat retains its sticker position and opens the same detail as its native marker. Base: schematic remains browseable without location permission. Bad: showing live location on decorative roads or silently inventing placements.
- Tests: assert silent initial load, first native activation, preserved region/filter, stable ID placements, missing/empty feedback, canceled-location recovery, and ignored detached center/scale callbacks.
- Wrong: `onLoad() { this.requestLocation(); }` for the default schematic. Correct: request location only on explicit native activation with current-session checks.
- Keep '演示示意图 · 非真实导航地图' visible above the navigation safe area. Texture belongs to schematic surfaces; native touch passthrough requires actual runtime evidence.
