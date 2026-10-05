# Native Map Scrapbook Styling

## Goal
Apply the prototype's warm scrapbook visual language to the WeChat Mini Program's native map while preserving real map tiles, geographic positioning, panning, zooming, marker selection, and location fallback behavior.

## Background
- The mini program already uses the native WeChat `<map>` component and owns real streets and gestures.
- `miniprogram/config/map.ts` provides an opt-in `subkey` and numeric `layerStyle` binding. Personalized map styling requires a valid WeChat platform configuration and cannot be proven in Developer Tools alone.
- The React prototype's illustrated roads and paper-like background are visual references. Exact SVG-road parity is outside this task because it would replace or obscure native map behavior.
- Existing mini-program UI work is uncommitted; implementation must preserve unrelated user changes and the existing map contracts.

## Requirements

### R1. Preserve native map behavior
Keep the native map as the source of geographic rendering. Panning, zooming, region-change events, marker taps, location permission recovery, demo fallback coordinates, search/filter behavior, and cat detail selection must continue to work.

### R2. Support personalized map styling
Use the existing configuration boundary to support a published WeChat personalized map style. Keep styling disabled when no valid platform style is configured. The intended visual direction is a low-saturation paper base with pale blue water, pale green parks, subdued cocoa roads, and reduced visual noise.

### R3. Add non-invasive scrapbook presentation
Align the map page's surrounding visual layer with the prototype: warm paper colors, restrained texture if compatible, sticker-like cat markers, rounded search/filter controls, and the existing warm detail sheet/navigation hierarchy. Decorative layers must not cover map gestures, marker hit areas, status/error feedback, or safe-area controls.

### R4. Keep failures usable
If personalized styling is unavailable or the map reports a style/ability error, retain the native map and expose the existing actionable error behavior. Do not treat placeholder credentials or a failed style request as a reason to blank the map.

### R5. Validate platform-specific behavior
Document which checks can run statically and which require WeChat Developer Tools or a real device. Verify dimensions, map rendering, marker interaction, safe-area spacing, and personalized-style appearance where the platform permits.

## Acceptance Criteria
- [ ] Native map remains visible and usable with default styling when personalized-map configuration is disabled or unavailable.
- [ ] With a valid published personalized style, the map presents a restrained warm/paper palette with subdued roads, water, parks, and labels while preserving real geographic geometry.
- [ ] Map-page controls, cat markers, selected-cat sheet, and bottom navigation visibly follow the prototype's scrapbook direction without obscuring map interaction or essential feedback.
- [ ] Dragging, zooming, marker selection, region-change state updates, location permission fallback, search/filter, and sheet dismissal retain their existing behavior.
- [ ] A style/ability failure leaves the map browseable and reports an actionable error instead of hiding or replacing the map.
- [ ] Root and mini-program type checks, state tests, Web build, and `git diff --check` pass; runtime results clearly distinguish static checks from Developer Tools/device verification.

## Out Of Scope
- Replacing the native map with a canvas, SVG, custom tile renderer, or fully self-drawn map.
- Inventing abstract roads, water bodies, or buildings that do not correspond to real map geometry.
- Backend, login, production cat coordinates, navigation routing, new dependencies, AppID changes, or changes to the React/Vite reference.
- Claiming personalized-style fidelity based only on Developer Tools without a real configured style and client/device verification.

## Key Decisions
- Native map remains the rendering engine.
- Personalized styling is opt-in and configuration-driven; no placeholder style identifiers are enabled.
- Handwritten visual treatment is limited to the native map's published style plus lightweight page-owned overlays and controls.
- Existing map contracts and uncommitted work are preserved unless a directly related change is required.

## Blocking Open Questions
None. A valid WeChat personalized-map style credential and real-device access are environment prerequisites for final visual verification, not blockers for planning.
