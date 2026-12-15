Page({
  data: {
    activeTab: 'declare',
    loading: false,
    submitting: false,
    showConfirm: false,
    countries: ['中国', '美国', '加拿大', '澳大利亚', '英国'],
    warehouses: ['1仓库', '2仓库'],
    couriers: ['顺丰', '中通', '圆通', '韵达', '申通', '邮政', '其他'],
    productTypes: ['服饰鞋包', '数码产品', '食品保健', '家居日用', '其他'],
    itemAttrs: ['普通货物', '敏感货物'],
    packages: []
  },

  onLoad() {
    this.resetPackages()
  },

  createEmptyPackage() {
    return {
      shipCountry: '',
      targetWarehouse: '',
      courierName: '',
      trackingNo: '',
      itemName: '',
      itemValue: '',
      productType: '',
      itemAttr: '普通货物',
      quantity: 1,
      remark: ''
    }
  },

  resetPackages() {
    this.setData({
      packages: [this.createEmptyPackage()]
    })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      activeTab: tab || 'declare'
    })
  },

  onFieldInput(e) {
    const index = Number(e.currentTarget.dataset.index)
    const field = e.currentTarget.dataset.field
    const value = (e.detail.value || '').trim()
    const list = [...this.data.packages]
    if (!list[index]) return
    list[index][field] = value
    this.setData({ packages: list })
  },

  onPickerChange(e) {
    const index = Number(e.currentTarget.dataset.index)
    const field = e.currentTarget.dataset.field
    const optionsType = e.currentTarget.dataset.options
    const optionIndex = Number(e.detail.value)
    const options = this.data[optionsType] || []
    const value = options[optionIndex] || ''
    const list = [...this.data.packages]
    if (!list[index]) return
    list[index][field] = value
    this.setData({ packages: list })
  },

  changeQuantity(e) {
    const index = Number(e.currentTarget.dataset.index)
    const step = Number(e.currentTarget.dataset.step || 0)
    const list = [...this.data.packages]
    if (!list[index]) return
    const current = Number(list[index].quantity || 1)
    const next = Math.max(1, current + step)
    list[index].quantity = next
    this.setData({ packages: list })
  },

  async scanTracking(e) {
    const index = Number(e.currentTarget.dataset.index)
    try {
      const scanRes = await new Promise((resolve, reject) => {
        wx.scanCode({
          scanType: ['qrCode', 'barCode'],
          success: resolve,
          fail: reject
        })
      })
      const value = (scanRes?.result || '').trim()
      if (!value) return
      const list = [...this.data.packages]
      if (!list[index]) return
      list[index].trackingNo = value
      this.setData({ packages: list })
    } catch (e2) {
      wx.showToast({
        title: '扫码已取消',
        icon: 'none'
      })
    }
  },

  addPackage() {
    const list = [...this.data.packages, this.createEmptyPackage()]
    this.setData({ packages: list })
  },

  removePackage(e) {
    const index = Number(e.currentTarget.dataset.index)
    const list = [...this.data.packages]
    if (list.length <= 1) {
      wx.showToast({
        title: '至少保留一个包裹',
        icon: 'none'
      })
      return
    }
    list.splice(index, 1)
    this.setData({ packages: list })
  },

  validatePackages() {
    const requiredMap = [
      ['shipCountry', '寄送国家'],
      ['targetWarehouse', '寄往仓库'],
      ['courierName', '快递名称'],
      ['trackingNo', '快递单号'],
      ['itemName', '物品名称'],
      ['itemValue', '物品价值'],
      ['productType', '商品类型'],
      ['itemAttr', '商品属性']
    ]
    const validAttrs = new Set(['普通货物', '敏感货物'])

    for (let i = 0; i < this.data.packages.length; i++) {
      const item = this.data.packages[i]
      const rowNo = i + 1
      for (const [k, n] of requiredMap) {
        if (!String(item[k] || '').trim()) {
          return `第${rowNo}个包裹请填写${n}`
        }
      }
      if (!validAttrs.has(item.itemAttr)) {
        return `第${rowNo}个包裹商品属性仅支持普通货物/敏感货物`
      }
      if (Number(item.quantity || 0) <= 0) {
        return `第${rowNo}个包裹商品数量必须大于0`
      }
    }
    return ''
  },

  submitDeclaration() {
    const err = this.validatePackages()
    if (err) {
      wx.showToast({
        title: err,
        icon: 'none'
      })
      return
    }
    this.setData({ showConfirm: true })
  },

  closeConfirm() {
    this.setData({ showConfirm: false })
  },

  async confirmSubmit() {
    if (this.data.submitting) return
    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中...' })

    try {
      const payload = this.data.packages.map(item => ({
        ...item,
        itemValue: Number(item.itemValue || 0),
        quantity: Number(item.quantity || 1)
      }))

      const res = await wx.cloud.callFunction({
        name: 'orderCenter',
        data: {
          type: 'submitDeclaration',
          data: {
            packages: payload
          }
        }
      })
      const result = res.result || {}
      if (!result.success) {
        wx.showToast({
          title: result.message || '提交失败',
          icon: 'none'
        })
        return
      }

      wx.showToast({
        title: '申报成功',
        icon: 'success'
      })
      this.setData({
        showConfirm: false
      })
      this.resetPackages()
    } catch (e) {
      wx.showToast({
        title: '提交失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
      this.setData({ submitting: false })
    }
  },

  goHome() {
    wx.redirectTo({ url: '/pages/index/index' })
  },

  goMine() {
    wx.redirectTo({ url: '/pages/mine/index' })
  }
})
