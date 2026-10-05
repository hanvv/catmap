import { MOCK_CATS } from '../../data/cats';
import { DEFAULT_REGION } from '../../config/map';
import { Cat, LocationState } from '../../types/cat';
import { CatFilter, filterCats, LOCATION_MESSAGES, resolveSelectedCat, navigateView, discoveryVisibility, MapView } from './state';
import { LocationRequestGate } from './location-flow';

type MapMode = 'scrapbook' | 'native';
interface MapPageData { view: MapView; mapMode: MapMode; isDiscoveryVisible: boolean; mapError: string; journalCats: Cat[]; emptyStamps: number[]; latitude: number; longitude: number; scale: number; visibleCats: Cat[]; selectedCat: Cat | null; query: string; filter: CatFilter; filterLabel: string; status: LocationState; statusTitle: string; statusMessage: string; canRetry: boolean; retryLabel: string; hasLocation: boolean; }
interface NativeRequest { id: number; session: number; }
type MapTapEvent = WechatMiniprogram.BaseEvent & { currentTarget?: { dataset?: { source?: MapMode } } };

Page({
  data: { view: 'map', mapMode: 'scrapbook', isDiscoveryVisible: false, mapError: '', journalCats: MOCK_CATS, emptyStamps: [4, 5, 6, 7, 8, 9], latitude: DEFAULT_REGION.latitude, longitude: DEFAULT_REGION.longitude, scale: DEFAULT_REGION.scale, visibleCats: MOCK_CATS, selectedCat: null, query: '', filter: 'all', filterLabel: '筛选', status: 'pending', statusTitle: '正在定位', statusMessage: LOCATION_MESSAGES.pending, canRetry: false, retryLabel: '重试定位', hasLocation: false } as MapPageData,
  locationGate: null as LocationRequestGate | null,
  nativeMapActivated: false,
  nativeSession: 0,
  unloaded: false,
  onLoad() { this.locationGate = new LocationRequestGate(); },
  onUnload() { this.unloaded = true; this.nativeSession += 1; this.cancelLocationRequest(); },
  handleExplore() { this.setData(navigateView('map')); },
  handleScrapbookMode() {
    if (this.data.mapMode === 'scrapbook') return;
    this.nativeSession += 1;
    this.cancelLocationRequest();
    this.setData({ mapMode: 'scrapbook', selectedCat: null, mapError: '' });
  },
  handleNativeMode() {
    if (this.data.mapMode === 'native') return;
    const firstActivation = !this.nativeMapActivated;
    this.nativeMapActivated = true;
    this.setData({ mapMode: 'native', selectedCat: null, mapError: '' });
    if (firstActivation) this.requestLocation();
  },
  handleJournal() { this.nativeSession += 1; this.cancelLocationRequest(); this.setData(navigateView('journal')); },
  handleDiscoveryOpen() { this.nativeSession += 1; this.cancelLocationRequest(); this.setData(discoveryVisibility(true)); },
  handleDiscoveryClose() { this.setData(discoveryVisibility(false)); },
  handleNewCat() { this.showDemoFeedback('新猫发布暂未开放'); },
  handleStatusUpdate() { this.showDemoFeedback('状态发布暂未开放'); },
  handleNavigate() { this.showDemoFeedback('路线导航暂未开放'); },
  handleLikeChange() { wx.showToast({ title: '喜欢仅在本次详情内有效', icon: 'none' }); },
  showDemoFeedback(action: string) { wx.showModal({ title: '演示模式', content: `${action}，此操作不会创建或保存记录。`, showCancel: false }); },
  noop() {},
  handleQueryInput(event: WechatMiniprogram.InputEvent) { this.setData({ query: event.detail.value, visibleCats: filterCats(MOCK_CATS, event.detail.value, this.data.filter) }); },
  handleFilter() { const filter: CatFilter = this.data.filter === 'all' ? 'friendly' : this.data.filter === 'friendly' ? 'active' : 'all'; this.setData({ filter, filterLabel: filter === 'all' ? '筛选' : filter === 'friendly' ? '亲人' : '活跃', visibleCats: filterCats(MOCK_CATS, this.data.query, filter) }); },
  handleMarkerTap(event: MapTapEvent) {
    if (this.data.view !== 'map' || this.data.isDiscoveryVisible) return;
    if (event.currentTarget?.dataset?.source && event.currentTarget.dataset.source !== this.data.mapMode) return;
    const cat = resolveSelectedCat(this.data.visibleCats, (event.detail as { catId?: string }).catId ?? null);
    if (cat) this.setData({ selectedCat: cat });
  },
  handleSheetClose() { this.setData({ selectedCat: null }); },
  handleMapTap(event?: MapTapEvent) {
    if (event?.currentTarget?.dataset?.source && event.currentTarget.dataset.source !== this.data.mapMode) return;
    this.setData({ selectedCat: null });
  },
  handleRegionChange(event: WechatMiniprogram.BaseEvent) { if (!this.isNativeActive()) return; const detail = event.detail as { latitude?: number; longitude?: number; scale?: number }; if (typeof detail.latitude !== 'number' || typeof detail.longitude !== 'number') return; const nextData: Partial<MapPageData> = { latitude: detail.latitude, longitude: detail.longitude }; if (typeof detail.scale === 'number') nextData.scale = detail.scale; this.setData(nextData); },
  handleMapError(event: WechatMiniprogram.BaseEvent) { if (!this.isNativeActive()) return; const detail = event.detail as { message?: string; errMsg?: string }; this.setData({ mapError: detail.message ?? detail.errMsg ?? '地图加载失败，请检查网络或开发者工具地图能力' }); },
  handleDemoRegion() { if (!this.isNativeActive()) return; this.setData({ latitude: DEFAULT_REGION.latitude, longitude: DEFAULT_REGION.longitude, scale: DEFAULT_REGION.scale, selectedCat: null, status: 'unavailable', statusTitle: '演示区域', statusMessage: '当前显示经过偏移的本地演示猫咪位置', canRetry: true, retryLabel: '尝试定位' }); },
  handleLocate() { this.requestLocation(); },
  handleRetry() {
    if (!this.isNativeActive()) return;
    if (this.data.status === 'denied') { this.openLocationSettings(); return; }
    this.requestLocation();
  },
  isNativeActive() { return !this.unloaded && this.data.view === 'map' && this.data.mapMode === 'native' && !this.data.isDiscoveryVisible; },
  cancelLocationRequest() {
    if (!this.locationGate?.isPending) return;
    this.locationGate.cancel();
    if (this.unloaded || this.data.status !== 'pending') return;
    this.setData({ status: 'unavailable', statusTitle: '定位已暂停', statusMessage: '定位请求已暂停，仍可浏览演示区域', canRetry: true, retryLabel: '重试定位' });
  },
  isNativeSession(session: number) { return this.isNativeActive() && this.nativeSession === session; },
  continueLocation(request: NativeRequest) {
    if (!this.locationGate?.isCurrent(request.id)) return false;
    if (this.isNativeSession(request.session)) return true;
    this.locationGate.finish(request);
    return false;
  },
  requestLocation() {
    if (!this.isNativeActive() || !this.locationGate) return;
    const token = this.locationGate.begin();
    if (!token) return;
    const request: NativeRequest = { ...token, session: this.nativeSession };
    this.setData({ status: 'pending', statusTitle: '正在定位', statusMessage: LOCATION_MESSAGES.pending, canRetry: false });
    wx.getSetting({
      success: (result) => {
        if (!this.continueLocation(request)) return;
        if (!result.authSetting['scope.userLocation']) { this.authorizeLocation(request); return; }
        this.getLocation(request);
      },
      fail: () => { if (this.locationGate?.finish(request) && this.isNativeSession(request.session)) this.setUnavailable('无法读取定位权限状态'); }
    });
  },
  authorizeLocation(request: NativeRequest) {
    if (!this.continueLocation(request)) return;
    wx.authorize({
      scope: 'scope.userLocation',
      success: () => { if (this.continueLocation(request)) this.getLocation(request); },
      fail: () => { if (this.locationGate?.finish(request) && this.isNativeSession(request.session)) this.setDenied(); }
    });
  },
  getLocation(request: NativeRequest) {
    if (!this.continueLocation(request)) return;
    wx.getLocation({
      type: 'gcj02',
      success: (location) => {
        if (!this.locationGate?.finish(request) || !this.isNativeSession(request.session)) return;
        this.setData({ latitude: location.latitude, longitude: location.longitude, hasLocation: true, status: 'granted', statusTitle: '定位成功', statusMessage: LOCATION_MESSAGES.granted, canRetry: false });
      },
      fail: () => { if (this.locationGate?.finish(request) && this.isNativeSession(request.session)) this.setUnavailable('请检查系统定位服务后重试'); }
    });
  },
  finishLocation(request: { id: number }) { this.locationGate?.finish(request); },
  openLocationSettings() {
    if (!this.isNativeActive()) return;
    const session = this.nativeSession;
    wx.openSetting({
      success: () => { if (this.isNativeSession(session)) this.requestLocation(); },
      fail: () => { if (this.isNativeSession(session)) this.setUnavailable('无法打开权限设置，请重试'); }
    });
  },
  setDenied() {
    if (!this.isNativeActive()) return;
    this.setData({ status: 'denied', statusTitle: '需要定位权限', statusMessage: LOCATION_MESSAGES.denied, canRetry: true, retryLabel: '打开设置' });
    const session = this.nativeSession;
    wx.showModal({ title: '开启定位权限', content: '允许 CatMap 使用位置后，可在地图上查看当前位置。猫咪仍为固定演示数据。', showCancel: true, success: (result) => { if (result.confirm && this.isNativeSession(session)) this.openLocationSettings(); } });
  },
  setUnavailable(message: string) { if (!this.isNativeActive()) return; this.setData({ status: 'unavailable', statusTitle: '定位不可用', statusMessage: `${message}，仍可浏览演示区域`, canRetry: true, retryLabel: '重试定位' }); }
});
