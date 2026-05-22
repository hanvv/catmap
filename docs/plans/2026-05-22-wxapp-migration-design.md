# 微信小程序迁移设计说明

## 背景与目标

当前项目是一个 Vite + React 单页 Web App，展示城市猫咪地图、猫咪详情底部弹层、用户手账页和发现弹层。目标是在当前目录下新增 `wxapp/`，实现一个原生微信小程序版本，尽可能保留现有视觉风格与主要交互。

成功标准：
- 微信开发者工具可以直接打开 `wxapp/`。
- 保留地图页、猫咪 marker、详情 bottom sheet、Journal 页、Discovery 弹层、底部导航。
- 视觉尽量贴近现有 Web：暖纸背景、橙色主色、深棕文字、圆角、柔和阴影、手绘地图感。
- 第一版继续使用 mock 数据，不接真实后端、真实定位或真实地图 SDK。

## 现状与约束

现有实现：
- `App.tsx` 负责主状态切换、loading、选中猫咪与 discovery 弹层。
- `components/Map/ArtisticMap.tsx` 提供抽象手绘地图背景。
- `components/Map/Marker.tsx` 渲染猫咪头像 marker。
- `components/Sheet/CatBottomSheet.tsx` 渲染猫咪详情底部弹层。
- `components/Navigation/BottomNav.tsx` 渲染底部导航和中间发现按钮。
- `pages/Journal.tsx` 渲染用户手账页。
- `pages/Discovery.tsx` 渲染发现弹层。
- `constants.tsx` 提供 mock 数据。

迁移约束：
- 微信小程序不能直接运行 React / JSX。
- Tailwind CDN class 需要手工转换为 WXSS。
- `lucide-react` 图标不能直接使用，第一版用 emoji、文字符号或 WXSS 简化图形替代。
- Web 的 hover、backdrop-blur 和部分 CSS 动画需要用小程序支持的方式近似实现。
- 远程图片开发阶段可保留；上线时需要配置合法域名或改成本地资源。

## 方案对比

### 方案一：原生微信小程序组件化迁移

优点：
- 最符合微信小程序运行环境。
- 不引入额外跨端框架，结构清晰。
- 当前项目规模较小，手工迁移成本可控。
- 便于最大程度还原现有页面样式。

缺点：
- JSX 和 Tailwind 需要手工转换。
- 图标和部分 Web CSS 效果需要替代方案。

### 方案二：使用 Taro / uni-app 迁移

优点：
- 更接近 React / Vue 的开发方式。
- 后续如需多端构建更方便。

缺点：
- 会引入较重构建链。
- 当前代码仍需较多适配，不是零成本迁移。
- 若目标只是微信小程序，复杂度偏高。

### 方案三：静态小程序壳

优点：
- 最快看到小程序外观。
- 实现量最低。

缺点：
- 组件复用和状态维护较差。
- 后续接真实数据或继续扩展时容易返工。

## 推荐方案

采用方案一：在 `wxapp/` 下实现原生微信小程序组件化迁移。

推荐理由：当前 Web App 体量小、交互集中，直接转换为原生小程序可控且依赖最少。第一版优先保证视觉和主流程，后续再考虑真实地图、定位、拍照、云开发或接口接入。

## 详细设计

### 架构

新增目录结构：

```text
wxapp/
  app.js
  app.json
  app.wxss
  project.config.json
  sitemap.json
  pages/
    index/
      index.wxml
      index.wxss
      index.js
      index.json
  components/
    artistic-map/
    cat-marker/
    bottom-nav/
    cat-bottom-sheet/
    discovery-modal/
    badge/
    journal-panel/
  utils/
    constants.js
```

主页面 `pages/index` 维护状态：
- `view: 'map' | 'journal'`
- `selectedCat`
- `showDiscovery`
- `loading`
- `isLiked`
- `cats`
- `stats`

### 关键组件

- `artistic-map`：迁移手绘地图背景，用 WXSS 形状和 SVG-like 布局近似保留当前风格。
- `cat-marker`：展示猫咪头像、状态点和名称。
- `cat-bottom-sheet`：展示选中猫咪详情、徽章、亲近度、距离、喜欢按钮。
- `bottom-nav`：展示 Explore / Journal 两个 tab 和中间 paw action。
- `discovery-modal`：展示深色遮罩和 New Cat / Status Update 两个入口。
- `badge`：展示圆角徽章。
- `journal-panel`：展示用户头像、等级、统计、徽章和 stamp collection。

### 数据流 / 接口

- `utils/constants.js` 提供 `MOCK_CATS`、`USER_STATS`、`COLORS`。
- `pages/index/index.js` 引入 mock 数据作为初始页面数据。
- 子组件通过 `properties` 接收数据，通过 `triggerEvent` 通知父页面：
  - marker 点击：`selectcat`
  - bottom sheet 关闭：`close`
  - bottom nav 切换：`changeview`
  - discovery 打开 / 关闭：`opendiscovery` / `close`

### 异常与边界处理

- `selectedCat` 为空时不展示 bottom sheet。
- 图片加载失败时使用背景色和 emoji 占位，避免布局坍塌。
- discovery 关闭只修改 `showDiscovery`，不影响当前 tab。
- 切换 tab 时清空 `selectedCat`，避免弹层跨页面残留。
- 第一版不实现真实定位、真实地图缩放、搜索筛选和拍照功能，仅保留入口视觉。

### 测试策略

使用微信开发者工具打开 `wxapp/`，手动验证：
1. loading 出现并自动消失。
2. 地图页视觉接近现有 Web。
3. 点击猫咪 marker 后底部详情弹层出现。
4. 点击遮罩和关闭按钮后弹层关闭。
5. 点击 Journal 后手账页切换正常。
6. 点击中间 paw 按钮后 discovery 弹层出现。
7. 点击 discovery 遮罩或关闭按钮后弹层关闭。
8. 在常见模拟器尺寸下布局无明显溢出。

## 风险与待确认项

- 小程序上线前需处理远程图片域名白名单或改用本地图片。
- 图标第一版使用近似替代，视觉不会与 `lucide-react` 完全一致。
- 当前 Web 的手机模拟器黑色边框不会迁移，小程序使用全屏真实设备布局。
- 真实地图、定位、搜索、拍照、后端数据暂不在第一版范围内。

## 会话恢复说明

当前已确认方向：原生微信小程序 + mock 数据 + 尽量还原当前样式 + 不引入 Taro / uni-app。

下一步应创建实施计划，再按计划在 `wxapp/` 下实现小程序。每完成一个阶段，在 `docs/plans/2026-05-22-wxapp-migration-progress.md` 追加恢复信息，记录已完成内容、待办和验证结果。
