# Technical Design

## Boundaries
Add an isolated `scrapbook-map` mini-program component with `cats: Cat[]` and `markertap({ catId })`/`maptap` events. The page owns a separate `mapMode: 'scrapbook' | 'native'` state; existing `view: 'map' | 'journal'` remains unchanged. Both map components share page filtering and detail resolution.

## Local Rendering
Use WXML/WXSS shapes for paper, water, parks, buildings, and broad curved road segments; no inline browser SVG, custom tile engine, network artwork, or additional package. Use ordinary image/button stickers with local cat avatars and status accents. Decorative elements sit behind interactive markers. Match the prototype palette rather than pixel-perfect road geometry. Use stable percentage placements for the three known synthetic IDs, within the area between search/mode controls and bottom navigation. Keep placement data separate from Cat geography.

A pure placement helper returns mapped markers and missing IDs. Filtering does not change sticker coordinates. Missing placements display an explicit count; zero matches has its own message. No fallback random positions or projections are introduced.

## Mode Lifecycle
- Initialize `mapMode='scrapbook'`; do not request location in onLoad.
- Mode switching clears selection only and preserves query, filter, native region, and location status.
- Mount only the active map component, avoiding invisible native-map touch interception. Remount native maps from page latitude/longitude/scale. Ignore region events when native mode is inactive.
- Request location on first entry into native mode using the existing bounded request gate; do not restart on every mode switch. Existing retry/settings controls remain explicit. Location completion may update native state after switching away but never updates schematic placements.
- Returning from Journal preserves mapMode; first native activation via the switch initiates location.
- Native errors, location/status cards, demo recenter, and locate controls are visible only in native mode. Shared search/filter, mode switch, detail sheet, and navigation remain page-owned.

## Compatibility and Tradeoffs
Schematic roads do not correspond to true streets, and stickers are ID-linked illustrations. The persistent disclaimer is essential. No native-map full-surface texture overlay is attempted because native touch passthrough is unverified. WXML/WXSS illustration is editable and dependency-free; it trades fine illustration detail for platform compatibility.

## Tests and Rollback
Add pure mode/placement assertions and page callback tests, including initial permission silence, first native activation, filter consistency, region preservation, unknown IDs, and inactive region events. Preserve existing location/state/style tests. Verify actual WXML rendering in Developer Tools; CLI success alone is not interaction evidence.

Rollback removes the new component and mapMode integration, restoring native Explore without touching pre-existing dirty work or optional MAP_STYLE configuration.
