# Technical Design

## Architecture
Create an isolated `miniprogram/` native WeChat Mini Program directory. It is a separate runtime from the existing Vite React app and has no dependency on React, Tailwind, or browser DOM APIs.

Suggested boundaries:

- `miniprogram/app.json`, `app.ts`, `app.wxss`: app registration, global styles, and location permission declaration.
- `miniprogram/pages/map/`: page state, permission lifecycle, filter/search state, and composition of map plus detail sheet.
- `miniprogram/components/cat-map/`: native `map` wrapper, marker conversion, map events, and location control event.
- `miniprogram/components/cat-sheet/`: selected-cat detail presentation and close event.
- `miniprogram/data/cats.ts`: local mock data with obfuscated demo coordinates.
- `miniprogram/types/cat.ts`: mini-program-safe Cat type.
- `miniprogram/config/map.ts`: default region/zoom and optional map style configuration placeholder.
- `miniprogram/assets/`: local marker assets where repository assets are needed.

## Data Flow
1. Map page loads mock cats and initializes a default demo center.
2. Page requests location permission using WeChat location APIs.
3. On success, page passes the current location to `cat-map`; on failure, page keeps the default center and sets a visible status.
4. `cat-map` converts cats to `markers`, retaining a stable marker id and cat id mapping.
5. Marker tap emits a cat id; page resolves the selected cat and renders `cat-sheet`.
6. Closing the sheet clears selection only; map center and zoom remain unchanged.
7. Search/filter state changes the cats passed into `cat-map` without mutating the source data.

## Contracts
- `CatMap` input: `cats`, `latitude`, `longitude`, `scale`, and optional `selectedCatId`.
- `CatMap` output events: `onMarkerTap(catId)`, `onLocationTap()`, and `onRegionChange(region)`.
- `CatSheet` input: selected `Cat | null`.
- `CatSheet` output: `onClose()`.
- Location errors are represented as page state with a user-facing message; errors are not silently swallowed.

## Styling
Use WXSS variables derived from existing `COLORS`: warm orange `#FF9F43`, cocoa text `#5D4037`, paper background `#FDFBF7`, success green `#2ED573`. Keep controls above the map with safe spacing and reserve bottom space for the sheet/navigation.

The native map remains responsible for real roads and gestures. Custom styling is configured only through supported WeChat map style mechanisms. The implementation must not rely on CSS filters to fake the map or on the Web-only SVG artwork.

## Compatibility And Failure Handling
- Use standard WeChat Mini Program APIs without adding dependencies.
- Register every page and component explicitly in JSON.
- Handle location denied, system location unavailable, and API failure with the same usable fallback: a default demo region plus retry/open-settings action where available.
- Keep exact coordinates out of user-facing mock data by using a demo region and small obfuscation offsets.

## Rollback
The mini-program directory is isolated. If Developer Tools rejects custom map style configuration or a marker asset, remove the unsupported configuration and retain native map rendering plus branded overlays; no existing React files need rollback.
