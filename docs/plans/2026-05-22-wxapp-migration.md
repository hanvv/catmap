# 微信小程序迁移实施计划

> **给 Claude：** 必须使用 `superpowers:executing-plans` 子技能，按任务逐项执行本计划。

**目标：** 在当前项目新增 `wxapp/`，实现原生微信小程序版本，尽可能保留现有 Web 的视觉样式和主要交互。

**架构方案：** 使用原生微信小程序结构，`pages/index` 作为单页容器维护 `map` / `journal` 视图、选中猫咪、loading 和 discovery 弹层状态。将现有 React 组件手工迁移为 WXML/WXSS/JS 小程序组件，mock 数据放入 `wxapp/utils/constants.js`，第一版不接真实地图、定位、搜索、拍照或后端。

**技术栈：** 微信小程序原生 WXML / WXSS / JS、Node.js 内置 `node:test` 做轻量结构与数据测试、现有 Git 仓库做阶段性提交。

---

## 执行原则

- 执行前使用 @superpowers:executing-plans。
- 如在当前会话拆分执行，使用 @superpowers:subagent-driven-development。
- 每个任务结束后更新 `docs/plans/2026-05-22-wxapp-migration-progress.md`，记录已完成内容、验证结果和下一步，作为会话中断恢复文件。
- 除非用户已确认执行阶段允许提交，否则实际执行 `git commit` 前需要再次确认；本计划仍保留推荐提交点。
- 第一版坚持 YAGNI：不加入地图 SDK、不接真实定位、不引入 Taro / uni-app、不新增图标库、不接后端。

## 任务拆解

### 任务 1：建立小程序工程骨架和结构测试

**涉及文件：**
- 新建：`wxapp/app.js`
- 新建：`wxapp/app.json`
- 新建：`wxapp/app.wxss`
- 新建：`wxapp/project.config.json`
- 新建：`wxapp/sitemap.json`
- 新建：`wxapp/pages/index/index.js`
- 新建：`wxapp/pages/index/index.json`
- 新建：`wxapp/pages/index/index.wxml`
- 新建：`wxapp/pages/index/index.wxss`
- 新建：`wxapp/tests/structure.test.mjs`
- 修改：`package.json`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写一个失败的结构测试**

在 `wxapp/tests/structure.test.mjs` 写入：

```js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const wxapp = path.join(root, 'wxapp');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

describe('wxapp structure', () => {
  it('has required mini program entry files', () => {
    for (const file of [
      'wxapp/app.js',
      'wxapp/app.json',
      'wxapp/app.wxss',
      'wxapp/project.config.json',
      'wxapp/sitemap.json',
      'wxapp/pages/index/index.js',
      'wxapp/pages/index/index.json',
      'wxapp/pages/index/index.wxml',
      'wxapp/pages/index/index.wxss',
    ]) {
      assert.equal(fs.existsSync(path.join(root, file)), true, `${file} should exist`);
    }
  });

  it('registers the index page in app.json', () => {
    const appJson = readJson('wxapp/app.json');
    assert.deepEqual(appJson.pages, ['pages/index/index']);
    assert.equal(appJson.window.navigationStyle, 'custom');
  });
});
```

**步骤 2：添加测试脚本**

修改根目录 `package.json`：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test:wxapp": "node --test wxapp/tests/*.test.mjs"
  }
}
```

**步骤 3：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**，因为 `wxapp/app.js` 等文件还不存在。

**步骤 4：创建最小小程序骨架，让测试通过**

创建 `wxapp/app.js`：

```js
App({
  globalData: {},
});
```

创建 `wxapp/app.json`：

```json
{
  "pages": ["pages/index/index"],
  "window": {
    "navigationStyle": "custom",
    "backgroundColor": "#FDFBF7",
    "backgroundTextStyle": "dark"
  },
  "sitemapLocation": "sitemap.json"
}
```

创建 `wxapp/app.wxss`：

```css
page {
  min-height: 100%;
  background: #FDFBF7;
  color: #5D4037;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif;
}

button {
  padding: 0;
  margin: 0;
  background: transparent;
  border: 0;
  line-height: normal;
}

button::after {
  border: 0;
}
```

创建 `wxapp/project.config.json`：

```json
{
  "description": "Catmap 微信小程序迁移版",
  "packOptions": { "ignore": [] },
  "setting": {
    "urlCheck": false,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "minified": true
  },
  "compileType": "miniprogram",
  "libVersion": "latest",
  "appid": "touristappid",
  "projectname": "catmap-wxapp",
  "condition": {}
}
```

创建 `wxapp/sitemap.json`：

```json
{
  "desc": "sitemap configuration",
  "rules": [{ "action": "allow", "page": "*" }]
}
```

创建 `wxapp/pages/index/index.json`：

```json
{
  "usingComponents": {}
}
```

创建 `wxapp/pages/index/index.js`：

```js
Page({
  data: {
    loading: true,
  },
  onLoad() {
    setTimeout(() => {
      this.setData({ loading: false });
    }, 2000);
  },
});
```

创建 `wxapp/pages/index/index.wxml`：

```xml
<view class="page-shell">
  <view wx:if="{{loading}}" class="loading-screen">
    <view class="spinner-wrap">
      <view class="spinner"></view>
      <view class="spinner-cat">🐱</view>
    </view>
    <text class="loading-text">Tracking paws...</text>
  </view>
  <view wx:else class="app-screen"></view>
</view>
```

创建 `wxapp/pages/index/index.wxss`：

```css
.page-shell {
  min-height: 100vh;
  background: #FDFBF7;
}

.loading-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #5D4037;
}

.spinner-wrap {
  position: relative;
  width: 128rpx;
  height: 128rpx;
}

.spinner {
  width: 128rpx;
  height: 128rpx;
  border: 8rpx solid #FF9F43;
  border-top-color: transparent;
  border-radius: 999rpx;
  box-sizing: border-box;
  animation: spin 1s linear infinite;
}

.spinner-cat {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  font-weight: 700;
}

.loading-text {
  margin-top: 32rpx;
  font-size: 28rpx;
  font-weight: 700;
  animation: pulse 1.5s ease-in-out infinite;
}

.app-screen {
  min-height: 100vh;
  background: #FDFBF7;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}
```

**步骤 5：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 6：更新恢复记录**

向 `docs/plans/2026-05-22-wxapp-migration-progress.md` 追加：

```markdown
## 任务 1 完成：小程序工程骨架

已完成：
- 创建 `wxapp/` 原生小程序基础结构。
- 添加 `npm run test:wxapp` 结构测试。

验证：
- `npm run test:wxapp` 通过。

下一步：
- 迁移 mock 数据和页面状态。
```

**步骤 7：提交变更**

```bash
git add package.json wxapp/app.js wxapp/app.json wxapp/app.wxss wxapp/project.config.json wxapp/sitemap.json wxapp/pages/index/index.js wxapp/pages/index/index.json wxapp/pages/index/index.wxml wxapp/pages/index/index.wxss wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
chore: scaffold wxapp project

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 2：迁移 mock 数据和主页面状态

**涉及文件：**
- 新建：`wxapp/utils/constants.js`
- 修改：`wxapp/pages/index/index.js`
- 修改：`wxapp/pages/index/index.wxml`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败的数据测试**

扩展 `wxapp/tests/structure.test.mjs`：

```js
it('provides cat and user mock data', async () => {
  const constants = await import('../utils/constants.js');
  assert.equal(constants.MOCK_CATS.length, 3);
  assert.equal(constants.MOCK_CATS[0].name, 'Boss Orange');
  assert.equal(constants.MOCK_CATS[0].status, 'active');
  assert.equal(constants.USER_STATS.level, 'Cat Whisperer');
  assert.equal(constants.COLORS.primary, '#FF9F43');
});

it('index page wires the main view placeholders', () => {
  const wxml = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxml'), 'utf8');
  assert.match(wxml, /wx:if="{{view === 'map'}}"/);
  assert.match(wxml, /wx:if="{{view === 'journal'}}"/);
  assert.match(wxml, /showDiscovery/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**，因为 `wxapp/utils/constants.js` 和页面状态尚未实现。

**步骤 3：迁移 mock 数据**

创建 `wxapp/utils/constants.js`：

```js
export const MOCK_CATS = [
  {
    id: '1',
    name: 'Boss Orange',
    avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    lat: 40,
    lng: 50,
    status: 'active',
    badges: ['💊 Pharmacy Security', '👑 King of the Street'],
    distance: 120,
    friendliness: 4,
    description: 'The undisputed ruler of the dried seafood street. Loves dried scallops but hates loud motorcycles.',
    lastSeen: '10 mins ago',
  },
  {
    id: '2',
    name: 'Mochi',
    avatar: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    lat: 60,
    lng: 30,
    status: 'sleeping',
    badges: ['☕ Cafe Manager', '😴 Professional Napper'],
    distance: 350,
    friendliness: 5,
    description: "Sleeps on the espresso machine because it's warm. Very friendly if you have treats.",
    lastSeen: '2 hours ago',
  },
  {
    id: '3',
    name: 'Shadow',
    avatar: 'https://images.unsplash.com/photo-1495360019602-e001922271aa?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverImage: 'https://images.unsplash.com/photo-1495360019602-e001922271aa?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    lat: 20,
    lng: 70,
    status: 'hidden',
    badges: ['👻 Ninja', '🐟 Fish Thief'],
    distance: 800,
    friendliness: 2,
    description: 'Hard to catch. Usually hiding behind the old bookstore boxes.',
    lastSeen: 'Yesterday',
  },
];

export const USER_STATS = {
  stamps: 12,
  photos: 45,
  level: 'Cat Whisperer',
  badges: ['Tsim Sha Tsui Patroller', 'Canned Food Tycoon'],
};

export const COLORS = {
  primary: '#FF9F43',
  text: '#5D4037',
  bg: '#FDFBF7',
  success: '#2ED573',
  inactive: '#A4B0BE',
};
```

**步骤 4：接入主页面状态**

修改 `wxapp/pages/index/index.js`：

```js
import { MOCK_CATS, USER_STATS } from '../../utils/constants.js';

Page({
  data: {
    loading: true,
    view: 'map',
    cats: MOCK_CATS,
    stats: USER_STATS,
    selectedCat: null,
    showDiscovery: false,
    isLiked: false,
  },

  onLoad() {
    setTimeout(() => {
      this.setData({ loading: false });
    }, 2000);
  },

  handleChangeView(event) {
    const view = event.currentTarget.dataset.view;
    this.setData({ view, selectedCat: null });
  },

  handleSelectCat(event) {
    const { id } = event.currentTarget.dataset;
    const selectedCat = this.data.cats.find((cat) => cat.id === id) || null;
    this.setData({ selectedCat, isLiked: false });
  },

  handleCloseSheet() {
    this.setData({ selectedCat: null });
  },

  handleOpenDiscovery() {
    this.setData({ showDiscovery: true });
  },

  handleCloseDiscovery() {
    this.setData({ showDiscovery: false });
  },

  handleToggleLike() {
    this.setData({ isLiked: !this.data.isLiked });
  },
});
```

修改 `wxapp/pages/index/index.wxml` 为占位结构：

```xml
<view class="page-shell">
  <view wx:if="{{loading}}" class="loading-screen">
    <view class="spinner-wrap">
      <view class="spinner"></view>
      <view class="spinner-cat">🐱</view>
    </view>
    <text class="loading-text">Tracking paws...</text>
  </view>

  <view wx:else class="app-screen">
    <view wx:if="{{view === 'map'}}" class="map-view"></view>
    <view wx:if="{{view === 'journal'}}" class="journal-view"></view>
    <view wx:if="{{showDiscovery}}" class="discovery-placeholder"></view>
  </view>
</view>
```

**步骤 5：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 6：更新恢复记录**

追加任务 2 的完成记录和下一步。

**步骤 7：提交变更**

```bash
git add wxapp/utils/constants.js wxapp/pages/index/index.js wxapp/pages/index/index.wxml wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
feat: add wxapp mock state

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 3：迁移地图页、猫咪 marker 和底部导航

**涉及文件：**
- 新建：`wxapp/components/artistic-map/artistic-map.js`
- 新建：`wxapp/components/artistic-map/artistic-map.json`
- 新建：`wxapp/components/artistic-map/artistic-map.wxml`
- 新建：`wxapp/components/artistic-map/artistic-map.wxss`
- 新建：`wxapp/components/cat-marker/cat-marker.js`
- 新建：`wxapp/components/cat-marker/cat-marker.json`
- 新建：`wxapp/components/cat-marker/cat-marker.wxml`
- 新建：`wxapp/components/cat-marker/cat-marker.wxss`
- 新建：`wxapp/components/bottom-nav/bottom-nav.js`
- 新建：`wxapp/components/bottom-nav/bottom-nav.json`
- 新建：`wxapp/components/bottom-nav/bottom-nav.wxml`
- 新建：`wxapp/components/bottom-nav/bottom-nav.wxss`
- 修改：`wxapp/pages/index/index.json`
- 修改：`wxapp/pages/index/index.wxml`
- 修改：`wxapp/pages/index/index.wxss`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败的组件结构测试**

在 `wxapp/tests/structure.test.mjs` 增加：

```js
it('registers map components on the index page', () => {
  const indexJson = readJson('wxapp/pages/index/index.json');
  assert.equal(indexJson.usingComponents['artistic-map'], '../../components/artistic-map/artistic-map');
  assert.equal(indexJson.usingComponents['cat-marker'], '../../components/cat-marker/cat-marker');
  assert.equal(indexJson.usingComponents['bottom-nav'], '../../components/bottom-nav/bottom-nav');
});

it('renders map markers and bottom navigation', () => {
  const wxml = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxml'), 'utf8');
  assert.match(wxml, /<artistic-map/);
  assert.match(wxml, /<cat-marker/);
  assert.match(wxml, /wx:for="{{cats}}"/);
  assert.match(wxml, /<bottom-nav/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**，因为组件尚未注册和渲染。

**步骤 3：实现 `artistic-map`**

`wxapp/components/artistic-map/artistic-map.json`：

```json
{
  "component": true
}
```

`wxapp/components/artistic-map/artistic-map.js`：

```js
Component({});
```

`wxapp/components/artistic-map/artistic-map.wxml`：

```xml
<view class="artistic-map">
  <view class="water"></view>
  <view class="park park-a"></view>
  <view class="park park-b"></view>
  <view class="road road-a"></view>
  <view class="road road-b"></view>
  <view class="road road-c"></view>
  <view class="road road-d"></view>
  <view class="building building-a"></view>
  <view class="building building-b"></view>
  <view class="building building-c"></view>
</view>
```

`wxapp/components/artistic-map/artistic-map.wxss`：实现 `#f2efe4` 底色、水域、公园、道路和建筑抽象形状，近似 `ArtisticMap.tsx`。

**步骤 4：实现 `cat-marker`**

`wxapp/components/cat-marker/cat-marker.json`：

```json
{
  "component": true
}
```

`wxapp/components/cat-marker/cat-marker.js`：

```js
Component({
  properties: {
    cat: Object,
  },
  methods: {
    handleTap() {
      this.triggerEvent('selectcat', { id: this.properties.cat.id });
    },
    handleImageError() {
      this.setData({ imageError: true });
    },
  },
  data: {
    imageError: false,
  },
});
```

`wxapp/components/cat-marker/cat-marker.wxml`：

```xml
<view class="marker" style="top: {{cat.lat}}%; left: {{cat.lng}}%;" bindtap="handleTap">
  <view class="marker-bounce">
    <view class="avatar-wrap">
      <image wx:if="{{!imageError}}" class="avatar" src="{{cat.avatar}}" mode="aspectFill" binderror="handleImageError" />
      <view wx:else class="avatar-fallback">🐱</view>
    </view>
    <view class="status-dot status-{{cat.status}}"></view>
  </view>
  <view class="name-label">{{cat.name}}</view>
</view>
```

`wxapp/components/cat-marker/cat-marker.wxss`：实现绝对定位、头像圆形、橙色 ring、状态点、轻微 bounce 动画。

**步骤 5：实现 `bottom-nav`**

`wxapp/components/bottom-nav/bottom-nav.json`：

```json
{
  "component": true
}
```

`wxapp/components/bottom-nav/bottom-nav.js`：

```js
Component({
  properties: {
    currentView: String,
  },
  methods: {
    changeView(event) {
      this.triggerEvent('changeview', { view: event.currentTarget.dataset.view });
    },
    openDiscovery() {
      this.triggerEvent('opendiscovery');
    },
  },
});
```

`wxapp/components/bottom-nav/bottom-nav.wxml`：

```xml
<view class="nav-shell">
  <view class="nav-card">
    <button class="nav-item {{currentView === 'map' ? 'active' : ''}}" data-view="map" bindtap="changeView">
      <text class="nav-icon">🧭</text>
      <text class="nav-label">Explore</text>
    </button>
    <view class="nav-action-wrap">
      <button class="nav-action" bindtap="openDiscovery">🐾</button>
    </view>
    <button class="nav-item {{currentView === 'journal' ? 'active' : ''}}" data-view="journal" bindtap="changeView">
      <text class="nav-icon">📖</text>
      <text class="nav-label">Journal</text>
    </button>
  </view>
</view>
```

`wxapp/components/bottom-nav/bottom-nav.wxss`：实现白色半透明胶囊、橙色中间按钮、底部悬浮定位。

**步骤 6：注册和使用组件**

修改 `wxapp/pages/index/index.json`：

```json
{
  "usingComponents": {
    "artistic-map": "../../components/artistic-map/artistic-map",
    "cat-marker": "../../components/cat-marker/cat-marker",
    "bottom-nav": "../../components/bottom-nav/bottom-nav"
  }
}
```

修改 `wxapp/pages/index/index.wxml` 的 map 部分：

```xml
<view wx:if="{{view === 'map'}}" class="map-view">
  <artistic-map />
  <view class="markers-layer">
    <cat-marker wx:for="{{cats}}" wx:key="id" cat="{{item}}" bind:selectcat="handleSelectCat" />
  </view>
  <view class="search-row">
    <button class="avatar-button">🐱</button>
    <view class="search-box">
      <text class="search-icon">⌕</text>
      <input class="search-input" placeholder="Search: Orange Boss..." />
    </view>
    <button class="filter-button">☰</button>
  </view>
</view>

<bottom-nav current-view="{{view}}" bind:changeview="handleChangeView" bind:opendiscovery="handleOpenDiscovery" />
```

补充 `wxapp/pages/index/index.wxss` 中 `.map-view`、`.markers-layer`、`.search-row`、`.search-box` 等样式。

**步骤 7：修正事件参数**

`handleChangeView` 应使用 `event.detail.view`：

```js
handleChangeView(event) {
  this.setData({ view: event.detail.view, selectedCat: null });
},

handleSelectCat(event) {
  const { id } = event.detail;
  const selectedCat = this.data.cats.find((cat) => cat.id === id) || null;
  this.setData({ selectedCat, isLiked: false });
},
```

**步骤 8：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 9：更新恢复记录**

追加任务 3 的完成记录和下一步。

**步骤 10：提交变更**

```bash
git add wxapp/components/artistic-map wxapp/components/cat-marker wxapp/components/bottom-nav wxapp/pages/index/index.json wxapp/pages/index/index.wxml wxapp/pages/index/index.wxss wxapp/pages/index/index.js wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
feat: migrate wxapp map view

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 4：迁移猫咪详情 bottom sheet 和 badge

**涉及文件：**
- 新建：`wxapp/components/badge/badge.js`
- 新建：`wxapp/components/badge/badge.json`
- 新建：`wxapp/components/badge/badge.wxml`
- 新建：`wxapp/components/badge/badge.wxss`
- 新建：`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.js`
- 新建：`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.json`
- 新建：`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.wxml`
- 新建：`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.wxss`
- 修改：`wxapp/pages/index/index.json`
- 修改：`wxapp/pages/index/index.wxml`
- 修改：`wxapp/pages/index/index.js`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败测试**

增加测试：

```js
it('registers and renders the cat bottom sheet', () => {
  const indexJson = readJson('wxapp/pages/index/index.json');
  assert.equal(indexJson.usingComponents['cat-bottom-sheet'], '../../components/cat-bottom-sheet/cat-bottom-sheet');
  const wxml = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxml'), 'utf8');
  assert.match(wxml, /<cat-bottom-sheet/);
  assert.match(wxml, /selected-cat="{{selectedCat}}"/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**。

**步骤 3：实现 `badge` 组件**

`wxapp/components/badge/badge.json`：

```json
{
  "component": true
}
```

`wxapp/components/badge/badge.js`：

```js
Component({
  properties: {
    text: String,
  },
});
```

`wxapp/components/badge/badge.wxml`：

```xml
<text class="badge">{{text}}</text>
```

`wxapp/components/badge/badge.wxss`：实现橙色浅底、圆角、深棕文字。

**步骤 4：实现 `cat-bottom-sheet`**

`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.json`：

```json
{
  "component": true,
  "usingComponents": {
    "badge": "../badge/badge"
  }
}
```

`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.js`：

```js
Component({
  properties: {
    selectedCat: Object,
    isLiked: Boolean,
  },
  methods: {
    close() {
      this.triggerEvent('close');
    },
    toggleLike() {
      this.triggerEvent('togglelike');
    },
    handleImageError() {
      this.setData({ imageError: true });
    },
  },
  data: {
    imageError: false,
  },
});
```

`wxapp/components/cat-bottom-sheet/cat-bottom-sheet.wxml`：

```xml
<view wx:if="{{selectedCat}}" class="sheet-root">
  <view class="sheet-backdrop" bindtap="close"></view>
  <view class="sheet-card">
    <view class="sheet-handle"></view>
    <view class="sheet-main">
      <view class="hero-image">
        <image wx:if="{{!imageError}}" src="{{selectedCat.avatar}}" mode="aspectFill" binderror="handleImageError" />
        <view wx:else class="hero-fallback">🐱</view>
      </view>
      <view class="cat-info">
        <view class="title-row">
          <view class="cat-title">{{selectedCat.name}} <text class="gender-pill">♀</text></view>
          <button class="close-button" bindtap="close">×</button>
        </view>
        <view class="badges-row">
          <badge wx:for="{{selectedCat.badges}}" wx:key="*this" text="{{item}}" />
        </view>
        <view class="meta-list">
          <view>♥ Friendliness: <text class="stars">{{selectedCat.friendlinessText}}</text></view>
          <view>📍 {{selectedCat.distance}}m away</view>
        </view>
      </view>
    </view>
    <view class="action-row">
      <button class="primary-action">➤ Take me there</button>
      <button class="like-action {{isLiked ? 'liked' : ''}}" bindtap="toggleLike">♥</button>
    </view>
  </view>
</view>
```

**步骤 5：补充 friendliness 文本**

在 `wxapp/pages/index/index.js` 的 `handleSelectCat` 中生成展示字段：

```js
const cat = this.data.cats.find((item) => item.id === id);
const selectedCat = cat
  ? {
      ...cat,
      friendlinessText: '★'.repeat(cat.friendliness) + '☆'.repeat(5 - cat.friendliness),
    }
  : null;
this.setData({ selectedCat, isLiked: false });
```

**步骤 6：注册和使用组件**

`wxapp/pages/index/index.json` 增加：

```json
"cat-bottom-sheet": "../../components/cat-bottom-sheet/cat-bottom-sheet"
```

`wxapp/pages/index/index.wxml` 增加：

```xml
<cat-bottom-sheet
  selected-cat="{{selectedCat}}"
  is-liked="{{isLiked}}"
  bind:close="handleCloseSheet"
  bind:togglelike="handleToggleLike"
/>
```

**步骤 7：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 8：更新恢复记录**

追加任务 4 的完成记录和下一步。

**步骤 9：提交变更**

```bash
git add wxapp/components/badge wxapp/components/cat-bottom-sheet wxapp/pages/index/index.json wxapp/pages/index/index.wxml wxapp/pages/index/index.js wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
feat: add wxapp cat detail sheet

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 5：迁移 Journal 页面

**涉及文件：**
- 新建：`wxapp/components/journal-panel/journal-panel.js`
- 新建：`wxapp/components/journal-panel/journal-panel.json`
- 新建：`wxapp/components/journal-panel/journal-panel.wxml`
- 新建：`wxapp/components/journal-panel/journal-panel.wxss`
- 修改：`wxapp/pages/index/index.json`
- 修改：`wxapp/pages/index/index.wxml`
- 修改：`wxapp/pages/index/index.wxss`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败测试**

增加：

```js
it('registers and renders journal panel', () => {
  const indexJson = readJson('wxapp/pages/index/index.json');
  assert.equal(indexJson.usingComponents['journal-panel'], '../../components/journal-panel/journal-panel');
  const wxml = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxml'), 'utf8');
  assert.match(wxml, /<journal-panel/);
  assert.match(wxml, /stats="{{stats}}"/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**。

**步骤 3：实现 `journal-panel`**

`wxapp/components/journal-panel/journal-panel.json`：

```json
{
  "component": true
}
```

`wxapp/components/journal-panel/journal-panel.js`：

```js
Component({
  properties: {
    stats: Object,
  },
  data: {
    stamps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  },
});
```

`wxapp/components/journal-panel/journal-panel.wxml`：

```xml
<scroll-view class="journal" scroll-y>
  <view class="journal-header">
    <view class="stamp-watermark">◎</view>
    <view class="profile-row">
      <view class="profile-avatar">🐱</view>
      <view>
        <view class="profile-name">Meow Walker</view>
        <view class="level-pill">Lv.5 {{stats.level}}</view>
      </view>
    </view>
    <view class="stats-row">
      <view><view class="stat-number">{{stats.stamps}}</view><view class="stat-label">Stamps</view></view>
      <view><view class="stat-number">{{stats.photos}}</view><view class="stat-label">Photos</view></view>
      <view><view class="stat-number">14</view><view class="stat-label">Days</view></view>
    </view>
  </view>

  <view class="journal-content">
    <view class="section-title">🏅 My Badges</view>
    <view class="badge-grid">
      <view wx:for="{{stats.badges}}" wx:key="*this" class="badge-card">
        <view class="badge-icon">{{index === 0 ? '👮' : '🥫'}}</view>
        <text>{{item}}</text>
      </view>
    </view>

    <view class="section-title">🏆 Stamp Collection</view>
    <view class="stamp-grid">
      <view wx:for="{{stamps}}" wx:key="*this" class="stamp-card {{item <= 3 ? 'unlocked' : 'locked'}}">
        <view class="stamp-border"></view>
        <text wx:if="{{item <= 3}}">🐾</text>
        <text wx:else>🐾</text>
      </view>
    </view>
  </view>
</scroll-view>
```

`wxapp/components/journal-panel/journal-panel.wxss`：迁移深棕 header、圆角底部、统计区域、徽章网格和 stamp collection。

**步骤 4：注册和渲染组件**

`wxapp/pages/index/index.json` 增加：

```json
"journal-panel": "../../components/journal-panel/journal-panel"
```

`wxapp/pages/index/index.wxml` 替换 journal 占位：

```xml
<view wx:if="{{view === 'journal'}}" class="journal-view">
  <journal-panel stats="{{stats}}" />
</view>
```

**步骤 5：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 6：更新恢复记录**

追加任务 5 的完成记录和下一步。

**步骤 7：提交变更**

```bash
git add wxapp/components/journal-panel wxapp/pages/index/index.json wxapp/pages/index/index.wxml wxapp/pages/index/index.wxss wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
feat: migrate wxapp journal view

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 6：迁移 Discovery 弹层

**涉及文件：**
- 新建：`wxapp/components/discovery-modal/discovery-modal.js`
- 新建：`wxapp/components/discovery-modal/discovery-modal.json`
- 新建：`wxapp/components/discovery-modal/discovery-modal.wxml`
- 新建：`wxapp/components/discovery-modal/discovery-modal.wxss`
- 修改：`wxapp/pages/index/index.json`
- 修改：`wxapp/pages/index/index.wxml`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败测试**

增加：

```js
it('registers and renders discovery modal', () => {
  const indexJson = readJson('wxapp/pages/index/index.json');
  assert.equal(indexJson.usingComponents['discovery-modal'], '../../components/discovery-modal/discovery-modal');
  const wxml = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxml'), 'utf8');
  assert.match(wxml, /<discovery-modal/);
  assert.match(wxml, /show="{{showDiscovery}}"/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**。

**步骤 3：实现 `discovery-modal`**

`wxapp/components/discovery-modal/discovery-modal.json`：

```json
{
  "component": true
}
```

`wxapp/components/discovery-modal/discovery-modal.js`：

```js
Component({
  properties: {
    show: Boolean,
  },
  methods: {
    close() {
      this.triggerEvent('close');
    },
  },
});
```

`wxapp/components/discovery-modal/discovery-modal.wxml`：

```xml
<view wx:if="{{show}}" class="discovery-root">
  <view class="discovery-backdrop" bindtap="close"></view>
  <view class="discovery-content">
    <view class="discovery-title">What did you find?</view>
    <view class="discovery-actions">
      <button class="discovery-option orange">
        <view class="option-icon">⌕</view>
        <text>New Cat</text>
      </button>
      <button class="discovery-option green">
        <view class="option-icon">📷</view>
        <text>Status Update</text>
      </button>
    </view>
    <button class="discovery-close" bindtap="close">×</button>
  </view>
</view>
```

`wxapp/components/discovery-modal/discovery-modal.wxss`：实现深棕半透明全屏遮罩、居中内容、橙色 / 绿色圆形按钮、进入动画。

**步骤 4：注册和使用组件**

`wxapp/pages/index/index.json` 增加：

```json
"discovery-modal": "../../components/discovery-modal/discovery-modal"
```

`wxapp/pages/index/index.wxml` 增加：

```xml
<discovery-modal show="{{showDiscovery}}" bind:close="handleCloseDiscovery" />
```

**步骤 5：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 6：更新恢复记录**

追加任务 6 的完成记录和下一步。

**步骤 7：提交变更**

```bash
git add wxapp/components/discovery-modal wxapp/pages/index/index.json wxapp/pages/index/index.wxml wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
feat: add wxapp discovery modal

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

### 任务 7：整体样式收敛和手动验证说明

**涉及文件：**
- 修改：`wxapp/app.wxss`
- 修改：`wxapp/pages/index/index.wxss`
- 修改：各 `wxapp/components/**/*.wxss`
- 新建：`wxapp/README.md`
- 修改：`wxapp/tests/structure.test.mjs`
- 修改：`docs/plans/2026-05-22-wxapp-migration-progress.md`

**步骤 1：先写失败的 README / 视觉 token 测试**

增加测试：

```js
it('documents how to open and verify the wxapp', () => {
  const readmePath = path.join(root, 'wxapp/README.md');
  assert.equal(fs.existsSync(readmePath), true);
  const readme = fs.readFileSync(readmePath, 'utf8');
  assert.match(readme, /微信开发者工具/);
  assert.match(readme, /点击猫咪 marker/);
  assert.match(readme, /点击 Journal/);
});

it('keeps the core visual colors', () => {
  const appWxss = fs.readFileSync(path.join(root, 'wxapp/app.wxss'), 'utf8');
  const indexWxss = fs.readFileSync(path.join(root, 'wxapp/pages/index/index.wxss'), 'utf8');
  assert.match(appWxss + indexWxss, /#FDFBF7/);
  assert.match(appWxss + indexWxss, /#5D4037/);
  assert.match(appWxss + indexWxss, /#FF9F43/);
});
```

**步骤 2：运行测试，确认它先失败**

运行：

```bash
npm run test:wxapp
```

预期：**失败（FAIL）**，因为 README 尚未创建或视觉 token 不完整。

**步骤 3：整理全局样式**

确认以下颜色和阴影在 WXSS 中统一使用：

```css
/* 核心视觉 token */
#FDFBF7 /* warm paper */
#5D4037 /* cocoa brown */
#FF9F43 /* warm orange */
#2ED573 /* success green */
```

统一关键阴影：

```css
box-shadow: 0 20rpx 50rpx rgba(255, 159, 67, 0.25);
box-shadow: 0 40rpx 50rpx rgba(0, 0, 0, 0.06);
```

**步骤 4：创建 `wxapp/README.md`**

内容：

```markdown
# Catmap 微信小程序迁移版

## 打开方式

1. 打开微信开发者工具。
2. 选择“导入项目”。
3. 项目目录选择本仓库下的 `wxapp/`。
4. AppID 可使用测试号或继续使用 `touristappid`。

## 手动验证清单

- loading 出现并自动消失。
- 地图页显示暖色手绘地图背景。
- 点击猫咪 marker 后，底部详情弹层出现。
- 点击弹层遮罩或关闭按钮后，底部详情弹层关闭。
- 点击底部 Journal 后，手账页出现。
- 点击底部中间爪印按钮后，Discovery 弹层出现。
- 点击 Discovery 遮罩或关闭按钮后，弹层关闭。

## 当前范围

第一版使用 mock 数据，不接真实地图、定位、后端、搜索筛选或拍照功能。
```

**步骤 5：再次运行测试，确认它通过**

运行：

```bash
npm run test:wxapp
```

预期：**通过（PASS）**。

**步骤 6：尝试 Web 侧构建回归**

运行：

```bash
npm run build
```

预期：**通过（PASS）**，确认新增 `wxapp/` 没有破坏现有 Web 构建。

**步骤 7：更新恢复记录**

追加任务 7 的完成记录，记录 `npm run test:wxapp` 和 `npm run build` 的结果。

**步骤 8：提交变更**

```bash
git add wxapp/README.md wxapp/app.wxss wxapp/pages/index/index.wxss wxapp/components wxapp/tests/structure.test.mjs docs/plans/2026-05-22-wxapp-migration-progress.md
git commit -m "$(cat <<'EOF'
docs: add wxapp verification guide

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## 最终验证方式

自动验证：

```bash
npm run test:wxapp
npm run build
```

预期：两条命令均通过。

手动验证：

- 使用微信开发者工具导入 `wxapp/`。
- 按 `wxapp/README.md` 的手动验证清单逐项检查。
- 若当前环境无法打开微信开发者工具，需要在最终说明中明确说明“自动验证已完成，微信开发者工具手动验证需用户本地执行”。

## 风险与注意事项

- 小程序上线需要处理远程图片合法域名；第一版仅作为开发预览迁移。
- 小程序不支持 Web hover；marker 名称可常显或简化显示。
- `backdrop-blur` 可能无法完全还原，使用半透明遮罩近似。
- `lucide-react` 图标不迁移，第一版用 emoji / 文字符号替代。
- 如果执行期间需要安装新依赖，先暂停并询问用户；当前计划不需要新增依赖。
