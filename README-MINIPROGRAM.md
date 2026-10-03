# CatMap Mini Program

Open the repository root in WeChat Developer Tools and select `project.config.json`. The checked-in config uses `touristappid` only as a compile placeholder; replace `appid` with the real Mini Program AppID before location and map capability validation.

## Required platform setup

- Complete WeChat privacy configuration and qualify the `scope.userLocation` permission. The app requests location with `wx.getLocation({ type: 'gcj02' })` and keeps the demo map usable when permission is denied.
- Personalized map styles require purchase/activation in WeChat public platform: Management → Paid management → Personalized map styles. Configure `MAP_STYLE.enabled`, `subkey` and numeric `layerStyle` in `miniprogram/config/map.ts`; the component binds these through `subkey` and `layer-style`. Default styling stays disabled until a real configuration exists. Custom style preview is not supported in Developer Tools; use a real WeChat client. Target colors: paper background `#F2EFE4`, water `#E0F7FA`, parks `#DCEDC8`, subdued cocoa roads/text. Actual palette must be published using the platform editor.
- Local 128px transparent PNG markers have circular crops, white/orange borders and status dots. Status labels also identify active/sleeping/hidden cats without relying solely on color. All cats currently share the demo illustration. Device touch areas remain unverified.
- Official reference: https://developers.weixin.qq.com/miniprogram/dev/component/map.html
- Developer Tools and a real device are required to validate real map tiles, marker rendering, privacy prompts, authorization recovery, safe-area spacing, and custom style fidelity. No device validation is claimed by this repository check.

## Local checks

```bash
npx tsc --noEmit
npx tsc -p miniprogram/tsconfig.json --noEmit
node --experimental-strip-types miniprogram/pages/map/state.test.ts
npm run build
```

The native project is excluded from the web `tsconfig.json`; it has narrow declarations in `miniprogram/types/wx.d.ts` and does not install a WeChat typings package.
