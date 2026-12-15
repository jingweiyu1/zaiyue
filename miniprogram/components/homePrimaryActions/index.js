Component({
  methods: {
    onOrderCreate() {
      this.triggerEvent('orderCreate')
    },
    onOrderQuery() {
      this.triggerEvent('orderQuery')
    }
  }
})

