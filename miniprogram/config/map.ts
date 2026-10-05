export const DEFAULT_REGION = {
  latitude: 22.3193,
  longitude: 114.1694,
  scale: 15
};

export interface MapStyleConfig {
  enabled: boolean;
  subkey: string;
  layerStyle: number;
}

export interface MapStyleOptions {
  subkey: string;
  layerStyle: number;
}

export interface MapStyleResolution {
  options: MapStyleOptions;
  error: string;
}

// Configure these values only after enabling WeChat personalized map styling.
// layer-style is the numeric style value configured by the WeChat platform.
export const MAP_STYLE: MapStyleConfig = {
  enabled: false,
  subkey: '',
  layerStyle: 1
};

export const NATIVE_MAP_STYLE: MapStyleOptions = {
  subkey: '',
  layerStyle: 1
};

export function resolveMapStyle(config: MapStyleConfig = MAP_STYLE): MapStyleResolution {
  if (!config.enabled) return { options: NATIVE_MAP_STYLE, error: '' };
  if (typeof config.subkey !== 'string' || config.subkey.trim().length === 0) {
    return { options: NATIVE_MAP_STYLE, error: '个性化地图配置缺少有效 subkey，请在微信公众平台发布地图样式后填写。' };
  }
  if (!Number.isSafeInteger(config.layerStyle) || config.layerStyle <= 0) {
    return { options: NATIVE_MAP_STYLE, error: '个性化地图配置的 layerStyle 必须是正整数，请填写微信公众平台的样式值。' };
  }
  return { options: { subkey: config.subkey.trim(), layerStyle: config.layerStyle }, error: '' };
}
