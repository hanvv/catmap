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
    this.setData({ view });
  },

  handleSelectCat(event) {
    const { id } = event.detail;
    this.setData({ selectedCat: id });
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
