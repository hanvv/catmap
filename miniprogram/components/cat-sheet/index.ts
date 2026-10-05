import type { Cat } from '../../types/cat';

export type CatSheetProperties = { cat: Cat | null };
type CatSheetData = { isLiked: boolean; likedCatId: string; stars: boolean[] };
type SheetInstance = WechatMiniprogram.ComponentInstance<CatSheetData, CatSheetProperties>;

Component({
  properties: { cat: { type: Object, value: null } },
  data: { isLiked: false, likedCatId: '', stars: [true, true, true, true, true] },
  observers: {
    cat(this: SheetInstance, cat: Cat | null): void {
      this.setData({ isLiked: false, likedCatId: cat?.id ?? '', stars: [0, 1, 2, 3, 4].map((index) => index < (cat?.friendliness ?? 0)) });
    }
  },
  methods: {
    noop(): void {},
    handleClose(): void { this.triggerEvent('close'); },
    handleLike(this: SheetInstance): void {
      if (!this.properties.cat) return;
      const isLiked = !this.data.isLiked;
      this.setData({ isLiked });
      this.triggerEvent('likechange', { catId: this.data.likedCatId, isLiked });
    },
    handleNavigate(): void { this.triggerEvent('navigate'); }
  }
});
