Component({
  properties: {
    selectedCat: Object,
    isLiked: Boolean,
  },

  data: {
    imageError: false,
  },

  observers: {
    selectedCat() {
      this.setData({ imageError: false });
    },
  },

  methods: {
    close() {
      this.triggerEvent('close');
    },

    toggleLike() {
      this.triggerEvent('togglelike');
    },

    handleImageError() {
      this.setData({ imageError: true });
    },
  },
});
