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
- Run both root and mini-program TypeScript checks, the state harness, and the existing Web build.
- Device verification must cover real map tiles, permission recovery, marker touch areas, safe-area layout, and personalized-style fidelity.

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
