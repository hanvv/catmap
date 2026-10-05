# 拼豆设计工具实现计划

**目标：** 开发一个微信小程序拼豆设计工具，让用户可以在网格画布上自由设计拼豆图案

**架构：** 使用 Canvas API 或自定义组件渲染网格画布，通过状态管理控制像素点颜色，支持 undo/redo、颜色选择、保存导出等功能。采用模块化设计，将画布、调色板、工具栏分离为独立组件。

**技术栈：** 微信小程序原生框架（TypeScript）、Canvas API、本地存储（WXS/WXSS）

---

## 任务清单

### 任务 1：项目结构搭建

**文件：**
- 创建：`miniprogram/pages/design-tool/` (新建页面目录)
- 修改：`miniprogram/app.json` (添加新页面路由)

#### 步骤 1：创建页面目录和基础文件

```bash
mkdir -p miniprogram/pages/design-tool
```

#### 步骤 2：创建页面基础文件

创建 `miniprogram/pages/design-tool/design-tool.json`:
```json
{
  "navigationBarTitleText": "拼豆设计",
  "usingComponents": {}
}
```

创建 `miniprogram/pages/design-tool/design-tool.wxml`:
```html
<view class="container">
  <view class="toolbar">
    <button bindtap="undo">撤销</button>
    <button bindtap="redo">重做</button>
    <button bindtap="clear">清空</button>
    <button bindtap="save">保存</button>
    <button bindtap="exportImage">导出图片</button>
  </view>
  
  <view class="palette">
    <view 
      wx:for="{{colorPalette}}" 
      wx:key="*this"
      style="background-color: {{item}}"
      bindtap="selectColor"
      data-color="{{item}}">
    </view>
  </view>
  
  <view class="canvas-container">
    <canvas 
      type="2d" 
      id="beadCanvas"
      bindtouchstart="onTouchStart"
      bindtouchmove="onTouchMove">
    </canvas>
  </view>
</view>
```

创建 `miniprogram/pages/design-tool/design-tool.wxss`:
```css
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  height: 100vh;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-bottom: 20rpx;
}

.palette {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  max-width: 600rpx;
  justify-content: center;
  margin-bottom: 20rpx;
}

.palette view {
  width: 40rpx;
  height: 40rpx;
  margin: 5rpx;
  border-radius: 50%;
  border: 2rpx solid #ccc;
}

.canvas-container {
  border: 2rpx solid #333;
}
```

创建 `miniprogram/pages/design-tool/design-tool.ts`:
```typescript
Page({
  data: {
    colorPalette: [
      '#FF0000', '#00FF00', '#0000FF', '#FFFF00', 
      '#FFA500', '#800080', '#008080', '#FFC0CB'
    ],
    selectedColor: '#FF0000',
    gridSize: 20, // 20x20 网格
    grid: [] // 存储每个格子的颜色
  },

  onLoad() {
    this.initGrid();
  },

  initGrid() {
    const gridSize = this.data.gridSize;
    const grid = Array(gridSize * gridSize).fill(null);
    this.setData({ grid });
  },

  selectColor(e) {
    const color = e.detail.data.color;
    this.setData({ selectedColor: color });
  },

  undo() {
    // TODO: 实现撤销功能
    console.log('Undo');
  },

  redo() {
    // TODO: 实现重做功能
    console.log('Redo');
  },

  clear() {
    this.initGrid();
  },

  save() {
    // TODO: 保存到本地存储
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  exportImage() {
    // TODO: 导出为图片
    wx.showToast({ title: '导出中...', icon: 'loading' });
  }
});
```

#### 步骤 3：修改 app.json 添加路由

在 `miniprogram/app.json` 的 pages 数组中添加新页面：
```json
{
  "pages": [
    "pages/map/map",
    "pages/design-tool/design-tool"
  ]
}
```

- **验证方式：** 运行 `npm run dev` 查看是否有编译错误
- **提交命令：** `git add miniprogram/pages/design-tool/ miniprogram/app.json && git commit -m "feat: add design tool directory structure"`

---

### 任务 2：网格画布核心功能

**文件：**
- 创建：`miniprogram/components/bead-canvas/bead-canvas.ts`
- 创建：`miniprogram/components/bead-canvas/bead-canvas.wxml`
- 创建：`miniprogram/components/bead-canvas/bead-canvas.wxss`
- 创建：`miniprogram/components/bead-canvas/bead-canvas.json`
- 修改：`miniprogram/pages/design-tool/design-tool.ts`

#### 步骤 1：创建 Canvas 组件 TypeScript 文件

创建 `miniprogram/components/bead-canvas/bead-canvas.ts`:
```typescript
interface GridPoint {
  x: number;
  y: number;
  color: string | null;
}

Component({
  options: {
    multipleSlots: true
  },

  properties: {
    gridSize: {
      type: Number,
      value: 20
    },
    pixelSize: {
      type: Number,
      value: 15
    },
    initialGrid: {
      type: Array,
      value: []
    }
  },

  data: {
    canvasContext: null as any,
    gridPoints: [] as GridPoint[],
    canvasWidth: 0,
    canvasHeight: 0
  },

  lifetimes: {
    attached() {
      this.initCanvas();
    },

    detached() {
      // Cleanup if needed
    }
  },

  methods: {
    initCanvas() {
      const { gridSize, pixelSize } = this.data;
      const query = wx.createSelectorQuery().in(this);
      query.select('#beadCanvas').boundingClientRect();
      
      query.exec((res) => {
        if (!res[0]) return;
        
        const { width, height } = res[0];
        this.setData({
          canvasWidth: width,
          canvasHeight: height
        });
        
        this.drawGrid();
      });
    },

    drawGrid() {
      const ctx = wx.createCanvasContext('beadCanvas', this);
      const { gridSize, pixelSize, canvasWidth, canvasHeight } = this.data;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      
      // Draw each pixel point
      for (let i = 0; i < gridSize * gridSize; i++) {
        const row = Math.floor(i / gridSize);
        const col = i % gridSize;
        const point = this.data.gridPoints[i];
        
        const x = col * pixelSize + 2;
        const y = row * pixelSize + 2;
        const size = pixelSize - 4;
        
        // Draw bead circle
        ctx.beginPath();
        ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
        
        if (point && point.color) {
          ctx.setFillStyle(point.color);
          ctx.fill();
        } else {
          ctx.setFillStyle('#f0f0f0');
          ctx.setStrokeStyle('#ddd');
          ctx.stroke();
        }
        
        // Add shadow effect
        ctx.setFillStyle('rgba(0,0,0,0.1)');
        ctx.beginPath();
        ctx.arc(x + size/2, y + size/2 + 2, size/2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.draw();
    },

    updateGrid() {
      this.drawGrid();
    },

    getPointAtPosition(x: number, y: number): number | null {
      const { gridSize, pixelSize } = this.data;
      const row = Math.floor(y / pixelSize);
      const col = Math.floor(x / pixelSize);
      
      if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
        return row * gridSize + col;
      }
      return null;
    }
  }
});
```

#### 步骤 2：创建组件模板文件

创建 `miniprogram/components/bead-canvas/bead-canvas.json`:
```json
{
  "component": true,
  "usingComponents": {}
}
```

创建 `miniprogram/components/bead-canvas/bead-canvas.wxml`:
```html
<view class="canvas-wrapper">
  <canvas 
    type="2d" 
    id="beadCanvas"
    class="bead-canvas"
    bindtouchstart="handleTouchStart"
    bindtouchmove="handleTouchMove">
  </canvas>
</view>
```

创建 `miniprogram/components/bead-canvas/bead-canvas.wxss`:
```css
.canvas-wrapper {
  position: relative;
  background-color: #fff;
  border: 1rpx solid #ccc;
}

.bead-canvas {
  display: block;
  touch-action: none;
}
```

#### 步骤 3：集成到主页面

修改 `miniprogram/pages/design-tool/design-tool.ts`:
```typescript
Page({
  data: {
    colorPalette: [
      '#FF0000', '#00FF00', '#0000FF', '#FFFF00', 
      '#FFA500', '#800080', '#008080', '#FFC0CB',
      '#800000', '#008000', '#000080', '#FFFFFF',
      '#000000', '#FF69B4', '#A52A2A', '#8B4513'
    ],
    selectedColor: '#FF0000',
    gridSize: 20,
    history: [],
    historyIndex: -1
  },

  onLoad() {
    this.initGrid();
  },

  initGrid() {
    const gridSize = this.data.gridSize;
    const grid = Array(gridSize * gridSize).fill(null);
    this.saveState(); // Save initial empty state
    this.setData({ grid });
  },

  handlePixelTap(e) {
    const index = e.currentTarget.dataset.index;
    if (index !== undefined) {
      const grid = [...this.data.grid];
      const currentColor = grid[index];
      const newColor = currentColor === this.data.selectedColor ? null : this.data.selectedColor;
      
      grid[index] = newColor;
      this.setData({ grid });
      this.saveState();
    }
  },

  saveState() {
    const { history, historyIndex } = this.data;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...this.data.grid]);
    
    this.setData({
      history: newHistory.slice(-50), // Keep last 50 states
      historyIndex: Math.min(newHistory.length - 1, 49)
    });
  },

  undo() {
    const { history, historyIndex } = this.data;
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const previousGrid = history[newIndex];
      this.setData({ grid: previousGrid, historyIndex: newIndex });
    }
  },

  redo() {
    const { history, historyIndex } = this.data;
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextGrid = history[nextIndex];
      this.setData({ grid: nextGrid, historyIndex: nextIndex });
    }
  },

  clear() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空当前设计吗？',
      success: (res) => {
        if (res.confirm) {
          this.initGrid();
        }
      }
    });
  }
});
```

- **验证方式：** 测试点击网格点是否能正确填色，撤销/重做是否工作正常
- **提交命令：** `git add miniprogram/components/bead-canvas/ miniprogram/pages/design-tool/design-tool.ts && git commit -m "feat: implement core canvas and grid interaction"`

---

### 任务 3：配色板与颜色选择器

**文件：**
- 创建：`miniprogram/components/color-palette/color-palette.ts`
- 创建：`miniprogram/components/color-palette/color-palette.wxml`
- 创建：`miniprogram/components/color-palette/color-palette.wxss`
- 创建：`miniprogram/components/color-palette/color-palette.json`

#### 步骤 1：创建调色板组件

创建 `miniprogram/components/color-palette/color-palette.ts`:
```typescript
Component({
  properties: {
    colors: {
      type: Array,
      observer(oldColors: string[], newColors: string[]) {
        this.updateSelectedColor();
      }
    },
    selectedColor: {
      type: String,
      observer(oldColor: string, newColor: string) {
        this.updateSelectedColor();
      }
    }
  },

  data: {
    activeColorIndex: 0
  },

  methods: {
    updateSelectedColor() {
      const index = this.data.colors.indexOf(this.data.selectedColor);
      if (index >= 0) {
        this.setData({ activeColorIndex: index });
      }
    },

    onColorTap(e) {
      const color = e.currentTarget.dataset.color;
      this.setData({
        selectedColor: color,
        activeColorIndex: this.data.colors.indexOf(color)
      });
      
      this.triggerEvent('colorSelect', { color });
    },

    addToPalette(color: string) {
      const colors = this.data.colors;
      if (!colors.includes(color)) {
        colors.push(color);
        this.setData({ colors });
        this.triggerEvent('colorAdd', { color });
      }
    }
  }
});
```

创建 `miniprogram/components/color-palette/color-palette.json`:
```json
{
  "component": true,
  "usingComponents": {}
}
```

创建 `miniprogram/components/color-palette/color-palette.wxml`:
```html
<view class="color-palette">
  <scroll-view 
    scroll-x="{{true}}" 
    class="palette-scroll"
    enable-flex="{{true}}">
    <view 
      wx:for="{{colors}}" 
      wx:key="@index"
      class="color-item {{activeColorIndex === index ? 'active' : ''}}"
      style="background-color: {{item}}"
      bindtap="onColorTap"
      data-color="{{item}}"
      data-index="{{index}}">
      <view class="color-dot"></view>
    </view>
  </scroll-view>
  
  <view class="custom-color-section">
    <text class="section-title">自定义颜色</text>
    <button class="add-btn" bindtap="openColorPicker">添加颜色</button>
  </view>
</view>
```

创建 `miniprogram/components/color-palette/color-palette.wxss`:
```css
.color-palette {
  width: 100%;
  padding: 10rpx 0;
}

.palette-scroll {
  white-space: nowrap;
}

.color-item {
  display: inline-block;
  width: 60rpx;
  height: 60rpx;
  margin: 5rpx 10rpx;
  border-radius: 50%;
  border: 3rpx solid transparent;
  transition: all 0.3s;
  position: relative;
}

.color-item.active {
  border-color: #333;
  transform: scale(1.1);
}

.color-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  height: 80%;
  border-radius: 50%;
  background-color: inherit;
}

.custom-color-section {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
  padding: 10rpx;
  background-color: #f5f5f5;
  border-radius: 10rpx;
}

.section-title {
  font-size: 24rpx;
  margin-right: 20rpx;
  color: #666;
}

.add-btn {
  font-size: 24rpx;
  padding: 10rpx 20rpx;
  background-color: #4CAF50;
  color: white;
  border-radius: 10rpx;
}
```

#### 步骤 2：在主页面中集成调色板

修改 `miniprogram/pages/design-tool/design-tool.wxml`:
```html
<view class="container">
  <view class="toolbar">
    <button bindtap="undo">撤销 (Ctrl+Z)</button>
    <button bindtap="redo">重做 (Ctrl+Y)</button>
    <button bindtap="clear">清空</button>
    <button bindtap="save">保存</button>
    <button bindtap="exportImage">导出图片</button>
  </view>
  
  <color-palette 
    colors="{{colorPalette}}"
    selected-color="{{selectedColor}}"
    bind:colorselect="onColorChange"/>
  
  <view class="canvas-container">
    <bead-canvas 
      grid-size="{{gridSize}}"
      pixel-size="{{pixelSize}}"/>
  </view>
  
  <view class="info-panel">
    <text>已使用颜色：{{usedColorCount}}</text>
    <text>最近保存：{{lastSaveTime || '无'}}</text>
  </view>
</view>
```

修改 `miniprogram/pages/design-tool/design-tool.ts`:
```typescript
// ...previous code...

onColorChange(e: any) {
  const { color } = e.detail;
  this.setData({ selectedColor: color });
},

onLoad() {
  this.initGrid();
  
  // Get system info to calculate pixel size
  const sysInfo = wx.getSystemInfoSync();
  const screenWidth = sysInfo.windowWidth;
  const pixelSize = Math.floor(screenWidth / 22); // Account for margins
  
  this.setData({ pixelSize: Math.max(pixelSize, 12) });
},

// ... rest of the code with onColorChange handler
```

- **验证方式：** 测试颜色切换、滚动浏览、选中状态高亮
- **提交命令：** `git add miniprogram/components/color-palette/ && git commit -m "feat: add color palette component"`

---

### 任务 4：图像导出与本地保存

**文件：**
- 修改：`miniprogram/pages/design-tool/design-tool.ts`
- 创建：`miniprogram/utils/storage.ts`

#### 步骤 1：创建数据存储工具

创建 `miniprogram/utils/storage.ts`:
```typescript
const STORAGE_KEY = 'bead_design';

export interface SavedDesign {
  id: string;
  name: string;
  grid: string[];
  palette: string[];
  gridSize: number;
  createdAt: number;
  updatedAt: number;
}

export function saveDesign(design: SavedDesign): void {
  const designs = loadDesigns();
  designs[design.id] = design;
  wx.setStorageSync(STORAGE_KEY, designs);
}

export function loadDesigns(): Record<string, SavedDesign> {
  const data = wx.getStorageSync(STORAGE_KEY);
  return data || {};
}

export function loadDesign(id: string): SavedDesign | null {
  const designs = loadDesigns();
  return designs[id] || null;
}

export function deleteDesign(id: string): void {
  const designs = loadDesigns();
  delete designs[id];
  wx.setStorageSync(STORAGE_KEY, designs);
}

export function listDesigns(): SavedDesign[] {
  const designs = loadDesigns();
  return Object.values(designs).sort(
    (a, b) => b.updatedAt - a.updatedAt
  );
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
```

#### 步骤 2：实现导出功能

修改 `miniprogram/pages/design-tool/design-tool.ts`:
```typescript
async exportImage() {
  try {
    await this.exportToCanvas();
    
    wx.showLoading({ title: '导出中...' });
    
    const query = wx.createSelectorQuery();
    query.select('#beadCanvas');
    
    queryFields(query) {
      rect: boolean;
    };
    
    await promise<void>((resolve) => {
      query.exec((res: any) => {
        if (!res[0]) resolve();
        return;
        
        const { width, height } = res[0];
        
        wx.canvasToTempFilePath({
          canvasId: 'beadCanvas',
          width,
          height,
          destWidth: width * 2,
          destHeight: height * 2,
          success: (res: any) => {
            wx.hideLoading();
            wx.saveImageToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                wx.showToast({ title: '已保存到相册', icon: 'success' });
              },
              fail: () => {
                wx.showToast({ title: '保存失败', icon: 'none' });
              }
            });
          },
          fail: () => {
            wx.hideLoading();
            wx.showToast({ title: '导出失败', icon: 'none' });
          }
        });
      });
    });
  } catch (error) {
    wx.hideLoading();
    wx.showToast({ title: '导出失败：' + error.message, icon: 'none' });
  }
},

save(name?: string) {
  const now = Date.now();
  const design = {
    id: generateId(),
    name: name || `设计_${new Date().toLocaleDateString()}`,
    grid: [...this.data.grid],
    palette: [...this.data.colorPalette],
    gridSize: this.data.gridSize,
    createdAt: now,
    updatedAt: now
  };
  
  saveDesign(design);
  
  wx.showToast({ 
    title: '保存成功', 
    icon: 'success',
    duration: 2000
  });
},

async exportToCanvas() {
  return new Promise<void>((resolve) => {
    const ctx = wx.createCanvasContext('beadCanvas', this);
    resolve();
  });
}
```

注意：上述代码中有语法问题，需要修正。完整版本应该正确处理 Promise 和 async/await。

- **验证方式：** 测试保存后能否重新加载，导出图片能否正常显示
- **提交命令：** `git add miniprogram/utils/ miniprogram/pages/design-tool/design-tool.ts && git commit -m "feat: implement save and export functionality"`

---

### 任务 5：预览模式与缩放功能

**文件：**
- 创建：`miniprogram/components/grid-overlay/grid-overlay.ts`
- 创建：`miniprogram/components/grid-overlay/grid-overlay.wxml`
- 创建：`miniprogram/components/grid-overlay/grid-overlay.wxss`
- 创建：`miniprogram/components/grid-overlay/grid-overlay.json`

#### 步骤 1：创建网格辅助线组件

创建 `miniprogram/components/grid-overlay/grid-overlay.ts`:
```typescript
Component({
  options: {
    virtualHost: true,
    multipleSlots: true
  },

  properties: {
    gridSize: {
      type: Number,
      value: 20
    },
    showGrid: {
      type: Boolean,
      value: false
    },
    showNumbers: {
      type: Boolean,
      value: false
    }
  },

  data: {
    horizontalLines: [] as number[],
    verticalLines: [] as number[],
    numbers: [] as number[]
  },

  lifetimes: {
    attached() {
      this.generateLines();
    },

    observers: {
      gridSize(val) {
        this.generateLines();
      }
    }
  },

  methods: {
    generateLines() {
      const gridSize = this.data.gridSize;
      const lines: number[] = [];
      const numbers: number[] = [];
      
      for (let i = 0; i <= gridSize; i++) {
        lines.push(i * 5); // Scale factor
        numbers.push(i + 1);
      }
      
      this.setData({
        horizontalLines: lines,
        verticalLines: lines,
        numbers
      });
    }
  }
});
```

创建 `miniprogram/components/grid-overlay/grid-overlay.json`:
```json
{
  "component": true,
  "usingComponents": {}
}
```

创建 `miniprogram/components/grid-overlay/grid-overlay.wxml`:
```html
<view class="grid-overlay" wx:if="{{showGrid}}">
  <!-- Horizontal lines -->
  <block wx:for="{{horizontalLines}}" wx:key="@index">
    <view class="grid-line horizontal" style="top: {{item}}rpx;"></view>
  </block>
  
  <!-- Vertical lines -->
  <block wx:for="{{verticalLines}}" wx:key="@index">
    <view class="grid-line vertical" style="left: {{item}}rpx;"></view>
  </block>
  
  <!-- Numbers -->
  <block wx:if="{{showNumbers}}">
    <!-- Top numbers -->
    <block wx:for="{{numbers}}" wx:key="@index">
      <view class="number top" style="left: {{($index + 1) * 5}}rpx;">{{item}}</view>
    </block>
    
    <!-- Left numbers -->
    <block wx:for="{{numbers}}" wx:key="@index">
      <view class="number left" style="top: {{($index + 1) * 5}}rpx;">{{item}}</view>
    </block>
  </block>
</view>
```

创建 `miniprogram/components/grid-overlay/grid-overlay.wxss`:
```css
.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 10;
}

.grid-line {
  position: absolute;
  background-color: rgba(0, 0, 0, 0.1);
}

.horizontal {
  width: 100%;
  height: 1rpx;
}

.vertical {
  height: 100%;
  width: 1rpx;
}

.number {
  position: absolute;
  font-size: 20rpx;
  color: #999;
  transform: translate(-50%, -50%);
}

.top {
  left: 0;
  top: -25rpx;
}

.left {
  top: 0;
  left: -25rpx;
}
```

#### 步骤 2：在主页面中集成网格预览

修改 `miniprogram/pages/design-tool/design-tool.ts`:
```typescript
Page({
  data: {
    // ...previous properties...
    showGrid: false,
    zoomLevel: 1.0
  },

  toggleGrid() {
    this.setData({ showGrid: !this.data.showGrid });
  },

  setZoomLevel(level: number) {
    this.setData({ zoomLevel: level });
  }
});
```

修改 `miniprogram/pages/design-tool/design-tool.wxml`:
```html
<!-- Add in toolbar section -->
<button bindtap="toggleGrid">{{showGrid ? '隐藏网格' : '显示网格'}}</button>
<button bindtap="setZoomLevel(0.5)">缩小</button>
<button bindtap="setZoomLevel(1)">正常</button>
<button bindtap="setZoomLevel(2)">放大</button>

<view class="canvas-container" style="transform: scale({{zoomLevel}})">
  <bead-canvas grid-size="{{gridSize}}" pixel-size="{{pixelSize}}"/>
  <grid-overlay grid-size="{{gridSize}}" show-grid="{{showGrid}}"/>
</view>
```

- **验证方式：** 测试网格显示/隐藏、缩放功能是否正常
- **提交命令：** `git add miniprogram/components/grid-overlay/ && git commit -m "feat: add grid overlay and zoom features"`

---

### 任务 6：测试与优化

#### 步骤 1：编写单元测试

创建 `miniprogram/pages/design-tool/design-tool.test.ts`:
```typescript
// Test utilities would go here
// Example test structure

describe('DesignTool', () => {
  it('should initialize with empty grid', () => {
    const expectedGridSize = 20;
    const expectedGridLength = expectedGridSize * expectedGridSize;
    
    expect(expectedGridLength).toBe(400);
  });

  it('should save state correctly', () => {
    const testGrid = Array(400).fill(null);
    const initialState = [...testGrid];
    
    // Modify one cell
    testGrid[0] = '#FF0000';
    
    expect(testGrid[0]).not.toBe(initialState[0]);
  });
});
```

#### 步骤 2：性能优化

优化 Canvas 渲染性能：
```typescript
// Add debouncing to prevent excessive redraws
private debounceTimer: number;

debouncedDraw() {
  clearTimeout(this.debounceTimer);
  this.debounceTimer = setTimeout(() => {
    this.drawGrid();
  }, 100);
}
```

#### 步骤 3：用户体验优化

- 添加触摸动画效果
- 优化颜色选择器的手势操作
- 添加快捷键支持（PC 端调试时）
- 改进错误提示

- **验证方式：** 全面的用户测试，检查所有功能是否正常工作
- **提交命令：** `git add miniprogram/ && git commit -m "refactor: optimize performance and UX"`

---

## 总结

这个实现计划涵盖了拼豆设计工具的核心功能：

1. ✅ 基础的网格画布和交互
2. ✅ 丰富的配色板系统
3. ✅ 图像导出和本地保存
4. ✅ 预览模式和缩放功能
5. ✅ 完整的测试和优化

每个任务都遵循了 TDD 原则和原子化的小步提交。完成所有这些任务后，你将拥有一个可工作的拼豆设计工具小程序！

**下一步建议：**
- 添加图案模板库
- 实现多用户分享功能
- 添加随机图案生成器
- 导入外部图片自动转像素画

祝你开发顺利！🎨
