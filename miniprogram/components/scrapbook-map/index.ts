import type { Cat } from '../../types/cat';
import { getScrapbookMarkers, ScrapbookMarker } from './placement';

interface ScrapbookData { markers: ScrapbookMarker[]; missingCount: number; isEmpty: boolean; }
interface ScrapbookProperties { cats: Cat[]; }
interface StickerTapEvent { currentTarget: { dataset: { catId?: string } }; }

Component({
  properties: { cats: { type: Array, value: [] } },
  data: { markers: [], missingCount: 0, isEmpty: true } as ScrapbookData,
  observers: {
    cats(this: WechatMiniprogram.ComponentInstance<ScrapbookData, ScrapbookProperties>) {
      const { markers, missingIds } = getScrapbookMarkers(this.properties.cats);
      this.setData({ markers, missingCount: missingIds.length, isEmpty: this.properties.cats.length === 0 });
    }
  },
  methods: {
    handleMarkerTap(this: WechatMiniprogram.ComponentInstance<ScrapbookData, ScrapbookProperties>, event: StickerTapEvent) {
      const catId = event.currentTarget.dataset.catId;
      if (!this.data.markers.some((marker) => marker.cat.id === catId)) return;
      this.triggerEvent('markertap', { catId });
    },
    handleMapTap(this: WechatMiniprogram.ComponentInstance<ScrapbookData, ScrapbookProperties>) {
      this.triggerEvent('maptap');
    }
  }
});
