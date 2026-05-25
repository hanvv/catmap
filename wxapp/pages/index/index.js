import { MOCK_CATS, USER_STATS } from '../../utils/constants.js';

Page({
  data: {
    loading: true,
    view: 'map',
    cats: MOCK_CATS,
    stats: USER_STATS,
    selectedCat: null,
    showDiscovery: false,
    isLiked: false,
  },

  onLoad() {
    setTimeout(() => {
      this.setData({ loading: false });
    }, 2000);
  },

  handleChangeView(event) {
    const { view } = event.detail;
    this.setData({ view, selectedCat: null });
  },

  handleSelectCat(event) {
    const { id } = event.detail;
    const cat = this.data.cats.find((item) => item.id === id) || null;
    const selectedCat = cat
      ? {
          ...cat,
          friendlinessText: '★'.repeat(cat.friendliness) + '☆'.repeat(5 - cat.friendliness),
        }
      : null;

    this.setData({ selectedCat, isLiked: false });
  },

  handleCloseSheet() {
    this.setData({ selectedCat: null });
  },

  handleOpenDiscovery() {
    this.setData({ showDiscovery: true });
  },

  handleCloseDiscovery() {
    this.setData({ showDiscovery: false });
  },

  handleToggleLike() {
    this.setData({ isLiked: !this.data.isLiked });
  },
});
