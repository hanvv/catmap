declare namespace WechatMiniprogram {
  interface BaseEvent { detail: Record<string, unknown>; }
  interface InputEvent extends BaseEvent { detail: { value: string }; }
  interface MarkerTapEvent extends BaseEvent { detail: { markerId: number }; }
  interface RegionChangeEvent extends BaseEvent { detail: { type: 'begin' | 'end'; causedBy: 'gesture' | 'update' | 'drag'; centerLocation?: { latitude: number; longitude: number } }; }
  interface Location { latitude: number; longitude: number; accuracy?: number; }
  interface Error { errMsg: string; }
  interface MapContext { getCenterLocation(options: { success: (location: Location) => void; fail: (error: Error) => void }): void; getScale(options: { success: (result: { scale: number }) => void; fail: (error: Error) => void }): void; moveToLocation(options?: { latitude?: number; longitude?: number }): void; }
  interface MapOwner { }
  interface PageInstance { selectComponent(selector: string): MapContext | null; }
  interface ComponentInstance<D, P> { data: D; properties: P; setData(data: Partial<D>): void; triggerEvent(name: string, detail?: unknown): void; }
  interface ShowModalOptions { title: string; content: string; showCancel?: boolean; success?: (result: { confirm: boolean }) => void; }
  interface OpenSettingOptions { success?: (result: Record<string, unknown>) => void; fail?: (error: Error) => void; }
  interface LocationOptions { type: 'gcj02'; success: (location: Location) => void; fail: (error: Error) => void; }
  interface AuthSetting { 'scope.userLocation'?: boolean; }
}

type PageRuntime<T> = T & { data: T extends { data: infer D } ? D : Record<string, unknown>; setData(data: Partial<T extends { data: infer D } ? D : Record<string, unknown>>): void };
type ComponentRuntime<T> = T & { triggerEvent(name: string, detail?: Record<string, unknown>): void };
declare function App<T extends object>(options: T): void;
declare function Page<T extends object>(options: T & ThisType<PageRuntime<T>>): void;
declare function Component<T extends object>(options: T & ThisType<ComponentRuntime<T>>): void;
declare const wx: {
  getSetting(options: { success: (result: { authSetting: WechatMiniprogram.AuthSetting }) => void; fail: (error: WechatMiniprogram.Error) => void }): void;
  authorize(options: { scope: 'scope.userLocation'; success: () => void; fail: (error: WechatMiniprogram.Error) => void }): void;
  getLocation(options: WechatMiniprogram.LocationOptions): void;
  openSetting(options: WechatMiniprogram.OpenSettingOptions): void;
  showModal(options: WechatMiniprogram.ShowModalOptions): void;
  showToast(options: { title: string; icon?: 'none' | 'success' | 'loading'; duration?: number }): void;
  createMapContext(id: string, instance?: WechatMiniprogram.MapOwner): WechatMiniprogram.MapContext;
};
