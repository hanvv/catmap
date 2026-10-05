# Mini Program Map Style Setup

The mini program always keeps the native WeChat `map` component as the geographic renderer. Personalized colors are opt-in and require a published WeChat personalized map style; they cannot be validated from the Web prototype or by changing local CSS.

## Platform setup

1. In the WeChat public platform console, create and publish a personalized map style with the restrained palette: warm paper base, pale blue water, pale green parks, cocoa roads, and subdued labels.
2. Confirm the mini program account has the required map styling capability and that the published style is available to the target app and device.
3. Copy the published style `subkey` and numeric `layerStyle` into `miniprogram/config/map.ts`:

```ts
export const MAP_STYLE = {
  enabled: true,
  subkey: 'published-subkey',
  layerStyle: 1
};
```

`enabled` must be `true`, `subkey` must be a trimmed non-empty string, and `layerStyle` must be a positive safe integer. Invalid values report an actionable `maperror` and use native defaults. A native style/ability error also resets to defaults once while preserving the original platform error detail.

## Verification boundaries

Static checks validate configuration and component fallback. WeChat Developer Tools can validate compilation and basic map mounting. A real published style's final colors, labels, gesture behavior, marker hit areas, and safe-area layout require Developer Tools with the configured account and a real device; do not claim personalized-style fidelity without that runtime check.
