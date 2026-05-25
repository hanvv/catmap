Component({
  properties: {
    show: Boolean,
  },

  methods: {
    close() {
      this.triggerEvent('close');
    },
  },
});
