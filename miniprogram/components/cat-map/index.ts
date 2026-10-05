import { NATIVE_MAP_STYLE, resolveMapStyle } from '../../config/map';
import { Cat } from '../../types/cat';

interface MarkerData { id: number; latitude: number; longitude: number; title: string; iconPath: string; width: number; height: number; anchor: { x: number; y: number }; label?: { content: string; color: string; fontSize: number; bgColor: string; borderWidth: number; borderColor: string; borderRadius: number; padding: number; anchorX: number; anchorY: number }; callout?: { content: string; display: 'ALWAYS' | 'BYCLICK'; bgColor: string; color: string; borderRadius: number; padding: number }; }
interface MapErrorDetail { message?: string; errMsg?: string; [key: string]: unknown; }
interface ComponentData { markers: MarkerData[]; pendingCenterRead: boolean; regionRequestId: number; detached: boolean; subkey: string; layerStyle: number; styleFallback: boolean; }
interface ComponentProperties { cats: Cat[]; latitude: number; longitude: number; scale: number; showLocation: boolean; }

Component({
  properties: {
    cats: { type: Array, value: [] },
    latitude: { type: Number, value: 22.3193 },
    longitude: { type: Number, value: 114.1694 },
    scale: { type: Number, value: 15 },
    showLocation: { type: Boolean, value: false }
  },
  data: { markers: [], pendingCenterRead: false, regionRequestId: 0, detached: false, ...resolveMapStyle().options, styleFallback: false } as ComponentData,

  lifetimes: {
    attached(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>) {
      this.data.detached = false;
      const resolution = resolveMapStyle();

      if (resolution.error) {
        this.triggerEvent('maperror', {
          message: `${resolution.error} 当前使用默认地图。`,
          source: 'configuration'
        });
      }
    },
    detached(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>) {
      this.data.detached = true;
      this.data.regionRequestId += 1;
      this.data.pendingCenterRead = false;
    }
  },

  // Properties are template-visible; only derived markers need synchronization.
  observers: {
    cats(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>) {
      this.setData({ markers: toMarkers(this.properties.cats) });
    }
  },
  methods: {
    handleMarkerTap(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.MarkerTapEvent) {
      const cat = this.properties.cats.find((item) => Number(item.id) === event.detail.markerId);
      if (cat) this.triggerEvent('markertap', { catId: cat.id });
    },
    handleRegionChange(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.RegionChangeEvent) {
      if (this.data.detached || event.detail.type !== 'end' || this.data.pendingCenterRead) return;
      this.data.pendingCenterRead = true;
      const requestId = ++this.data.regionRequestId;
      const mapContext = wx.createMapContext('cat-map', this);
      const isCurrent = () => !this.data.detached && this.data.regionRequestId === requestId;
      mapContext.getCenterLocation({
        success: (location) => {
          if (!isCurrent()) return;
          mapContext.getScale({
            success: ({ scale }) => { if (!isCurrent()) return; this.data.pendingCenterRead = false; this.triggerEvent('regionchange', { ...location, scale }); },
            fail: (error) => { if (!isCurrent()) return; this.data.pendingCenterRead = false; this.triggerEvent('maperror', { message: error.errMsg }); }
          });
        },
        fail: (error) => { if (!isCurrent()) return; this.data.pendingCenterRead = false; this.triggerEvent('maperror', { message: error.errMsg }); }
      });
    },
    handleMapError(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.BaseEvent) {
      if (this.data.detached) return;
      const detail = event.detail as MapErrorDetail;
      const nativeMessage = detail.message ?? detail.errMsg;
      const hasActiveStyle = this.data.subkey.length > 0;
      const shouldFallback = hasActiveStyle && !this.data.styleFallback;
      if (shouldFallback) {
        this.setData({ ...NATIVE_MAP_STYLE, styleFallback: true });
      }
      const message = shouldFallback || this.data.styleFallback
        ? `${nativeMessage ?? '地图样式能力不可用'}，已切换为默认地图，仍可继续浏览。`
        : nativeMessage;
      this.triggerEvent('maperror', message ? { ...detail, message } : detail);
    },
    handleMapTap(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>) {
      this.triggerEvent('maptap');
    }
  }
});

function toMarkers(cats: Cat[]): MarkerData[] {
  return cats.map((cat) => ({
    id: Number(cat.id),
    latitude: cat.latitude,
    longitude: cat.longitude,
    title: cat.name,
    iconPath: `/assets/markers/${cat.status}.png`,
    width: 60,
    height: 60,
    anchor: { x: 0.5, y: 0.5 },
    callout: { content: cat.name, display: 'BYCLICK', bgColor: '#FFFFFF', color: '#5D4037', borderRadius: 8, padding: 6 }
  }));
}
