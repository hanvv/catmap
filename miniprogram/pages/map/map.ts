import { MOCK_CATS } from '../../data/cats';
import { DEFAULT_REGION } from '../../config/map';
import { Cat, LocationState } from '../../types/cat';
import { CatFilter, filterCats, LOCATION_MESSAGES, resolveSelectedCat } from './state';
import { LocationRequestGate } from './location-flow';

interface MapPageData { latitude: number; longitude: number; scale: number; visibleCats: Cat[]; selectedCat: Cat | null; query: string; filter: CatFilter; filterLabel: string; status: LocationState; statusTitle: string; statusMessage: string; canRetry: boolean; retryLabel: string; hasLocation: boolean; }

const locationGate = new LocationRequestGate();

Page({
  data: { latitude: DEFAULT_REGION.latitude, longitude: DEFAULT_REGION.longitude, scale: DEFAULT_REGION.scale, visibleCats: MOCK_CATS, selectedCat: null, query: '', filter: 'all', filterLabel: '筛选', status: 'pending', statusTitle: '正在定位', statusMessage: LOCATION_MESSAGES.pending, canRetry: false, retryLabel: '重试定位', hasLocation: false } as MapPageData,
  onLoad() { this.requestLocation(); },
  handleQueryInput(event: WechatMiniprogram.InputEvent) { this.setData({ query: event.detail.value, visibleCats: filterCats(MOCK_CATS, event.detail.value, this.data.filter) }); },
  handleFilter() { const filter: CatFilter = this.data.filter === 'all' ? 'friendly' : this.data.filter === 'friendly' ? 'active' : 'all'; this.setData({ filter, filterLabel: filter === 'all' ? '筛选' : filter === 'friendly' ? '亲人' : '活跃', visibleCats: filterCats(MOCK_CATS, this.data.query, filter) }); },
  handleMarkerTap(event: WechatMiniprogram.BaseEvent) { const detail = event.detail as { catId?: string }; if (detail.catId) this.setData({ selectedCat: resolveSelectedCat(MOCK_CATS, detail.catId) }); },
  handleSheetClose() { this.setData({ selectedCat: null }); },
  handleMapTap() { this.setData({ selectedCat: null }); },
  handleRegionChange(event: WechatMiniprogram.BaseEvent) { const detail = event.detail as { latitude?: number; longitude?: number; scale?: number }; if (typeof detail.latitude !== 'number' || typeof detail.longitude !== 'number') return; const nextData: Partial<MapPageData> = { latitude: detail.latitude, longitude: detail.longitude }; if (typeof detail.scale === 'number') nextData.scale = detail.scale; this.setData(nextData); },
  handleMapError(event: WechatMiniprogram.BaseEvent) { const detail = event.detail as { message?: string; errMsg?: string }; this.setUnavailable(detail.message ?? detail.errMsg ?? '地图加载失败'); },
  handleDemoRegion() { this.setData({ latitude: DEFAULT_REGION.latitude, longitude: DEFAULT_REGION.longitude, scale: DEFAULT_REGION.scale, status: 'unavailable', statusTitle: '演示区域', statusMessage: '当前显示经过偏移的本地演示猫咪位置', canRetry: true, retryLabel: '尝试定位' }); },
  handleLocate() { this.requestLocation(); },
  handleRetry() { if (this.data.status === 'denied') { wx.openSetting({ success: () => this.requestLocation() }); return; } this.requestLocation(); },
  requestLocation() { const request = locationGate.begin(); if (!request) return; this.setData({ status: 'pending', statusTitle: '正在定位', statusMessage: LOCATION_MESSAGES.pending, canRetry: false }); wx.getSetting({ success: (result) => { if (!result.authSetting['scope.userLocation']) { this.authorizeLocation(request); return; } this.getLocation(request); }, fail: () => { if (!locationGate.finish(request)) return; this.setUnavailable('无法读取定位权限状态'); } }); },
  authorizeLocation(request: { id: number }) { wx.authorize({ scope: 'scope.userLocation', success: () => this.getLocation(request), fail: () => { if (!locationGate.finish(request)) return; this.setDenied(); } }); },
  getLocation(request: { id: number }) { wx.getLocation({ type: 'gcj02', success: (location) => { if (!locationGate.finish(request)) return; this.setData({ latitude: location.latitude, longitude: location.longitude, hasLocation: true, status: 'granted', statusTitle: '定位成功', statusMessage: LOCATION_MESSAGES.granted, canRetry: false }); }, fail: () => { if (!locationGate.finish(request)) return; this.setUnavailable('请检查系统定位服务后重试'); } }); },
  finishLocation(request: { id: number }) { locationGate.finish(request); },
  setDenied() { this.setData({ status: 'denied', statusTitle: '需要定位权限', statusMessage: LOCATION_MESSAGES.denied, canRetry: true, retryLabel: '打开设置' }); wx.showModal({ title: '开启定位权限', content: '允许 CatMap 使用位置后，可在地图上查看当前位置。猫咪仍为固定演示数据。', showCancel: true, success: (result) => { if (result.confirm) wx.openSetting({ success: () => this.requestLocation() }); } }); },
  setUnavailable(message: string) { this.setData({ status: 'unavailable', statusTitle: '定位不可用', statusMessage: `${message}，仍可浏览演示区域`, canRetry: true, retryLabel: '重试定位' }); }
});
