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
    const { view } = event.currentTarget.dataset;
    this.setData({ view });
  },

  handleSelectCat(event) {
    const { cat } = event.currentTarget.dataset;
    this.setData({ selectedCat: cat });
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
