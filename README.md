### 产品需求文档 (PRD) - 概念版

如果您想开发一款类似的 App，这份文档可以作为基础框架。

#### 1. 项目背景 (Background)
*   **目标：** 创建一个基于地理位置的社区平台，帮助用户发现城市中的公共猫咪（店猫/社区猫），并记录猫咪的健康与生活状态。
*   **核心价值：** 娱乐（吸猫）、社区（爱猫人交流）、公益（关注流浪猫/店猫生存状况）。

#### 2. 用户画像 (User Personas)
*   **探险者 (The Explorer)：** 喜欢城市漫步 (City Walk)，想知道哪里有猫可以看。
*   **贡献者 (The Contributor)：** 经常喂猫或路过店铺，乐于上传照片和更新猫咪状态。
*   **店主 (The Shop Owner)：** (潜在用户) 希望通过猫咪吸引顾客，或者希望声明“请勿投喂”。

#### 3. 功能需求 (Functional Requirements)

| 模块 | 功能点 | 详细描述 | 优先级 |
| :--- | :--- | :--- | :--- |
| **地图主页** | 附近猫咪 | 基于用户 GPS 显示方圆 2km 内的猫咪标记 (Pin)。 | P0 |
| | 筛选器 | 可按“店猫”、“社区猫”、“亲人程度”进行筛选。 | P1 |
| | 导航 | 调起 Google Maps/Apple Maps 进行导航。 | P0 |
| **猫咪档案** | 基本信息 | 名字、品种、照片、常驻地点、性格标签（如：可摸/不可摸）。 | P0 |
| | 状态更新 | 用户可标记：今日已见、猫咪生病、猫咪搬家。 | P1 |
| | 众包编辑 | 用户可提交新猫咪信息，需后台或高等级用户审核。 | P1 |
| **互动社交** | 打卡签到 | 用户在猫咪范围内可点击“吸猫”，增加经验值。 | P1 |
| | 动态墙 | 类似 Instagram 的照片流，显示最新上传的猫片。 | P2 |
| | 评论区 | 针对每只猫的讨论（例：“今天去它在睡觉”）。 | P2 |
| **个人中心** | 足迹地图 | 点亮去过的区域，生成“吸猫成就报告”。 | P2 |
| | 勋章系统 | 根据贡献度获得“铲屎官”、“猫咪星探”等勋章。 | P2 |

#### 4. 非功能需求 (Non-functional Requirements)
*   **隐私与安全（重中之重）：**
    *   **模糊处理：** 对于非店铺的社区流浪猫，位置坐标应随机偏移 50-100 米，防止虐猫者精确定位。
    *   **审核机制：** 所有上传的照片和新建地点必须经过 AI 鉴黄 + 人工/社区审核。
*   **性能：** 地图加载需流畅，图片需进行压缩处理以节省流量。

---

## Native Mini Program Map Palette

The mini program uses native WeChat map tiles, not the illustrated Web roads. Paper/sticker treatment is limited to existing controls, local markers, and the detail sheet; no map-wide tint, filter, or texture is applied.

### Publish and enable a personalized style

1. Use the WeChat public platform's personalized map configuration for the target mini program account. Enable the required capability, create a style, and **publish it** before using its credentials. Local WXSS cannot recolor native geographic features.
2. In the style editor, start with these restrained colors. Preserve road geometry and essential labels; reduce secondary POI noise rather than hiding navigation information.

   | Feature | Suggested color |
   | --- | --- |
   | Land / paper base | `#FDFBF7` |
   | Water | `#DCEAF0` |
   | Parks | `#E2EAD8` |
   | Buildings | `#EFE7DC` |
   | Minor roads | `#E2D3BF` |
   | Major roads | `#C7AE95` |
   | Labels / cocoa | `#76645D` |

3. In `miniprogram/config/map.ts`, set `MAP_STYLE.enabled` to `true`, fill the actual published `subkey`, and set `layerStyle` to the platform-provided numeric style value. Do not use example credentials. The key is trimmed and must be nonempty; the style value must be a positive safe integer. Keep `enabled: false` until this platform configuration is ready.
4. Invalid enabled configuration uses native defaults and reports an actionable error on component attachment. If an active style encounters a native map/ability error, the component clears the key and resets the style once, retains the platform error details, and explains the default-map fallback. Later errors are still reported without retry loops. Disable `MAP_STYLE.enabled` to roll back.

### Validation

```bash
npx tsc --noEmit
npx tsc -p miniprogram/tsconfig.json --noEmit
node --experimental-strip-types miniprogram/pages/map/state.test.ts
node miniprogram/components/cat-map/style.test.mjs
npm run build
git diff --check
```

The new harness executes the actual component callbacks with a mocked WeChat registration boundary; it is not a map rendering test. Compile in WeChat Developer Tools, then verify real tiles, panning/zooming, marker taps and sheet dismissal, location denial/recovery, search/filter, error readability, and safe-area spacing on a device. **Published platform configuration and a compatible real client/device are required to verify personalized palette appearance**; static checks or an IDE connection alone do not prove it.