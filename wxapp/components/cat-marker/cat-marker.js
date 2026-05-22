Component({
  properties: {
    cat: Object,
  },

  data: {
    imageError: false,
  },

  methods: {
    handleTap() {
      this.triggerEvent('selectcat', { id: this.properties.cat.id });
    },

    handleImageError() {
      this.setData({ imageError: true });
    },
  },
});
