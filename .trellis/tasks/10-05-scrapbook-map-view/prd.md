# Scrapbook Map View

## Goal
Make Explore look like the scrapbook prototype by default, while offering the existing native real map as an explicit alternative without requiring paid personalized styling.

## Background
- The user approved a static schematic/native-map switch and selected the scrapbook view as the default.
- `miniprogram/pages/map/map.ts` owns filters, selected cat, native region, location, Journal, and Discovery state; `map.wxml` hosts the native component and detail sheet.
- `miniprogram/data/cats.ts` contains three synthetic demo cats with stable IDs and local avatars.
- `components/Map/ArtisticMap.tsx` is a decorative reference with paper background, curved roads, blue water, green parks, and pastel buildings, not geographic data.
- Personalized native styling remains disabled and this feature must work without it.

## Requirements
### R1. Two explicit modes
Default Explore to the scrapbook schematic on each page load. Provide a visible '手账 / 真实地图' switch within Explore. Preserve the chosen mode during in-page Journal/Explore navigation; no persisted preference is required.

### R2. Illustrated local view
Present warm paper, abstract roads, water/parks, pastel landmarks, and sticker-like demo cats. Keep a visible '演示示意图 · 非真实导航地图' label. Decorative positions and roads must not imply geographical accuracy or show live user location.

### R3. Shared cats and details
Reuse current query/filter and cat-sheet behavior in both modes. Place stickers by stable demo ID, not by geographical projection. Missing placements must produce visible feedback instead of invented or silently dropped locations. Unknown IDs must not open unrelated details. Distinguish no filter matches from unmapped records.

### R4. Preserve native behavior
Switching modes must retain query/filter and native latitude/longitude/scale. Clear open details on a mode switch. Native map pan/zoom, location, permission fallback, and error handling remain available in real-map mode. Keep location requests and permission prompts confined to real-map use; the default schematic must be browseable without requesting location. Journal and Discovery remain unchanged.

### R5. Safe presentation
Controls, schematic markers, details, labels, and bottom navigation must fit the viewport and safe areas. Do not place unproven texture overlays over the native map. Texture belongs to the schematic and surrounding surfaces only.

## Acceptance Criteria
- AC1 (R1): Fresh page load shows the illustration with a clear mode switch and schematic disclaimer; no initial location permission request occurs.
- AC2 (R2): Local artwork visibly resembles the reference palette and abstract illustrated geometry, without remote services.
- AC3 (R3): Both modes use identical filtered cat IDs; each mapped sticker opens matching details, and empty/unmapped states are explicit.
- AC4 (R1,R4): Switching clears selection, preserves filters and native region, and in-page navigation retains mode.
- AC5 (R4): Entering real-map mode supports location and default-map fallback; returning to the schematic never depicts live location.
- AC6 (R5): Switch, markers, disclaimer, details, and bottom navigation remain accessible without overlapping critical controls.
- AC7: Root/mini-program type checks, state/style tests, Web build, and whitespace checks pass. Developer Tools rendering, interactions, and device checks are recorded separately; unavailable checks are not claimed as passed.

## Out of Scope
Geographic projection, schematic pan/zoom, route navigation, accuracy of illustrated roads, persisted mode preference, production cat data, backend, new dependencies, AppID changes, paid services, and changes to the React/Vite reference.

## Constraints
Preserve all existing dirty work. The native map remains the geographic renderer in real-map mode. No placeholder personalized-style credentials are enabled.
