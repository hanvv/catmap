Component({
  properties: {
    cat: Object,
  },

  data: {
    imageError: false,
  },

  observers: {
    cat() {
      this.setData({ imageError: false });
    },
  },

  methods: {
    handleTap() {
      const { cat } = this.properties;

      if (!cat?.id) {
        return;
      }

      this.triggerEvent('selectcat', { id: cat.id });
    },

    handleImageError() {
      this.setData({ imageError: true });
    },
  },
});
