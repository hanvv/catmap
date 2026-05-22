Component({
  properties: {
    currentView: String,
  },

  methods: {
    changeView(event) {
      this.triggerEvent('changeview', { view: event.currentTarget.dataset.view });
    },

    openDiscovery() {
      this.triggerEvent('opendiscovery');
    },
  },
});
