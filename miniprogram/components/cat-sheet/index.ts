import { Cat } from '../../types/cat';

Component({
  properties: { cat: { type: Object, value: null } },
  methods: {
    handleClose() { this.triggerEvent('close'); }
  }
});

export interface CatSheetProperties { cat: Cat | null; }
