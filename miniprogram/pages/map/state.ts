import type { Cat } from '../../types/cat.ts';

export type CatFilter = 'all' | 'friendly' | 'active';

export function filterCats(cats: Cat[], query: string, filter: CatFilter): Cat[] {
  const normalizedQuery = query.trim().toLowerCase();
  return cats.filter((cat) => {
    const matchesQuery = normalizedQuery.length === 0 || [cat.name, cat.description, ...cat.badges].join(' ').toLowerCase().includes(normalizedQuery);
    const matchesFilter = filter === 'all' || (filter === 'friendly' && cat.friendliness >= 4) || (filter === 'active' && cat.status === 'active');
    return matchesQuery && matchesFilter;
  });
}

export function resolveSelectedCat(cats: Cat[], id: string | null): Cat | null {
  if (!id) return null;
  return cats.find((cat) => cat.id === id) ?? null;
}

export type MapView = 'map' | 'journal';
export type NavigationState = { view: MapView; selectedCat: null; isDiscoveryVisible: false };

export function navigateView(view: MapView): NavigationState {
  return { view, selectedCat: null, isDiscoveryVisible: false };
}

export function discoveryVisibility(isVisible: boolean): { isDiscoveryVisible: boolean; selectedCat: null } {
  return { isDiscoveryVisible: isVisible, selectedCat: null };
}

export interface LocationRequestState { status: 'pending' | 'granted' | 'denied' | 'unavailable'; message: string; }

export const LOCATION_MESSAGES: Record<LocationRequestState['status'], string> = {
  pending: '正在请求位置权限…',
  granted: '已定位；猫咪为固定演示数据，点击“演示区域”查看',
  denied: '定位权限未开启，你仍可浏览演示区域',
  unavailable: '暂时无法获取位置，你仍可浏览演示区域'
};
