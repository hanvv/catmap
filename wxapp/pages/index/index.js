Page({
  data: {
    loading: true,
  },

  onLoad() {
    setTimeout(() => {
      this.setData({ loading: false });
    }, 2000);
  },
});
