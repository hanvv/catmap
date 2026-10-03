import { MAP_STYLE } from '../../config/map';
import { Cat } from '../../types/cat';

interface MarkerData { id: number; latitude: number; longitude: number; title: string; iconPath: string; width: number; height: number; anchor: { x: number; y: number }; callout?: { content: string; display: 'ALWAYS' | 'BYCLICK'; bgColor: string; color: string; borderRadius: number; padding: number }; }

interface ComponentData { latitude: number; longitude: number; scale: number; markers: MarkerData[]; showLocation: boolean; pendingCenterRead: boolean; subkey: string; layerStyle: number; }
interface ComponentProperties { cats: Cat[]; latitude: number; longitude: number; scale: number; showLocation: boolean; }

Component({
  properties: {
    cats: { type: Array, value: [] },
    latitude: { type: Number, value: 22.3193 },
    longitude: { type: Number, value: 114.1694 },
    scale: { type: Number, value: 15 },
    showLocation: { type: Boolean, value: false }
  },
  data: { latitude: 22.3193, longitude: 114.1694, scale: 15, markers: [], showLocation: false, pendingCenterRead: false, subkey: MAP_STYLE.enabled ? MAP_STYLE.subkey : '', layerStyle: MAP_STYLE.enabled ? MAP_STYLE.layerStyle : 1 } as ComponentData,

  observers: {
    'cats, latitude, longitude, scale, showLocation': function(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>) {
      const cats = this.properties.cats;
      this.setData({
        latitude: this.properties.latitude,
        longitude: this.properties.longitude,
        scale: this.properties.scale,
        showLocation: this.properties.showLocation,
        markers: toMarkers(cats)
      });
    }
  },
  methods: {
    handleMarkerTap(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.MarkerTapEvent) {
      const cat = this.properties.cats.find((item) => Number(item.id) === event.detail.markerId);
      if (cat) this.triggerEvent('markertap', { catId: cat.id });
    },
    handleRegionChange(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.RegionChangeEvent) {
      if (event.detail.type !== 'end' || this.data.pendingCenterRead) return;
      this.data.pendingCenterRead = true;
      const mapContext = wx.createMapContext('cat-map', this);
      mapContext.getCenterLocation({
        success: (location) => {
          mapContext.getScale({
            success: ({ scale }) => { this.data.pendingCenterRead = false; this.triggerEvent('regionchange', { ...location, scale }); },
            fail: (error) => { this.data.pendingCenterRead = false; this.triggerEvent('maperror', { message: error.errMsg }); }
          });
        },
        fail: (error) => { this.data.pendingCenterRead = false; this.triggerEvent('maperror', { message: error.errMsg }); }
      });
    },
    handleMapError(this: WechatMiniprogram.ComponentInstance<ComponentData, ComponentProperties>, event: WechatMiniprogram.BaseEvent) {
      this.triggerEvent('maperror', event.detail);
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
    iconPath: cat.avatar,
    width: 52,
    height: 52,
    anchor: { x: 0.5, y: 0.5 },
    label: { content: cat.status === 'active' ? '活跃' : cat.status === 'sleeping' ? '休息中' : '难发现', color: '#5D4037', fontSize: 11, bgColor: '#FDFBF7', borderWidth: 1, borderColor: '#FF9F43', borderRadius: 8, padding: 4, anchorX: 0, anchorY: -32 },
    callout: { content: cat.name, display: 'BYCLICK', bgColor: '#FFFFFF', color: '#5D4037', borderRadius: 8, padding: 6 }
  }));
}
