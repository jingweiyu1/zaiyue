Page({
  data: {
    orderNo: '',
    trackingNo: '',
    carrierCode: '',
    carrierName: '',
    packageNo: '',
    userId: '',
    packageStatus: '已入库',
    registerTrackNow: true,
    loading: false,
    checkingPermission: true,
    opOrderNo: '',
    warehouseRemark: '',
    logisticsProvider: '',
    logisticsTrackingNo: '',
    logisticsRemark: '',
    opLoading: false,
    shipRegisterTrackNow: true
  },

  async onShow() {
    await this.checkPermission()
  },

  async checkPermission() {
    this.setData({ checkingPermission: true })
    try {
      const res = await wx.cloud.callFunction({
        name: 'checkStaffPermission',
        data: {}
      })
      const result = res.result || {}
      if (!result.isStaff) {
        wx.showToast({
          title: '无后台权限',
          icon: 'none'
        })
        setTimeout(() => {
          wx.navigateBack()
        }, 500)
        return
      }
    } catch (e) {
      wx.showToast({
        title: '权限校验失败',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 500)
      return
    } finally {
      this.setData({ checkingPermission: false })
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [field]: (e.detail.value || '').trim()
    })
  },

  onOpInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [field]: (e.detail.value || '').trim()
    })
  },

  onSwitchChange(e) {
    this.setData({
      registerTrackNow: !!e.detail.value
    })
  },

  onShipRegisterSwitch(e) {
    this.setData({
      shipRegisterTrackNow: !!e.detail.value
    })
  },

  async submit() {
    if (this.data.checkingPermission) return
    const {
      orderNo,
      trackingNo,
      packageNo,
      userId,
      packageStatus,
      carrierCode,
      carrierName,
      registerTrackNow
    } = this.data

    if (!orderNo || !trackingNo || !packageNo || !userId) {
      wx.showToast({
        title: '请填写必填项',
        icon: 'none'
      })
      return
    }

    if (this.data.loading) return

    this.setData({ loading: true })
    wx.showLoading({ title: '提交中...' })

    try {
      const res = await wx.cloud.callFunction({
        name: 'staffManageOrder',
        data: {
          type: 'upsertPackage',
          data: {
            orderNo,
            trackingNo,
            packageNo,
            userId,
            packageStatus,
            carrierCode,
            carrierName,
            registerTrackNow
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
        title: '录入成功',
        icon: 'success'
      })

      this.setData({
        packageNo: '',
        userId: ''
      })
    } catch (error) {
      wx.showToast({
        title: '提交失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  },
  async markInbounded() {
    const orderNo = this.data.opOrderNo
    if (!orderNo) {
      wx.showToast({ title: '请填写订单号', icon: 'none' })
      return
    }
    if (this.data.opLoading) return
    this.setData({ opLoading: true })
    wx.showLoading({ title: '处理中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'staffManageOrder',
        data: {
          type: 'markInbounded',
          data: {
            orderNo,
            warehouseRemark: this.data.warehouseRemark
          }
        }
      })
      const result = res.result || {}
      if (!result.success) {
        wx.showToast({ title: result.message || '操作失败', icon: 'none' })
        return
      }
      wx.showToast({ title: '已改为已入库', icon: 'success' })
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    } finally {
      wx.hideLoading()
      this.setData({ opLoading: false })
    }
  },

  async markShipped() {
    const { opOrderNo, logisticsProvider, logisticsTrackingNo, logisticsRemark, shipRegisterTrackNow } = this.data
    if (!opOrderNo || !logisticsTrackingNo) {
      wx.showToast({ title: '请填写订单号/物流单号', icon: 'none' })
      return
    }
    if (this.data.opLoading) return
    this.setData({ opLoading: true })
    wx.showLoading({ title: '处理中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'staffManageOrder',
        data: {
          type: 'markShipped',
          data: {
            orderNo: opOrderNo,
            logisticsProvider,
            logisticsTrackingNo,
            logisticsRemark,
            registerTrackAfterShip: shipRegisterTrackNow
          }
        }
      })
      const result = res.result || {}
      if (!result.success) {
        wx.showToast({ title: result.message || '操作失败', icon: 'none' })
        return
      }
      const reg = result.data && result.data.registerTrack
      if (shipRegisterTrackNow && reg && reg.success === false) {
        wx.showModal({
          title: '订单已更新',
          content: `数据库已写入物流单号，但 17TRACK 注册失败：${reg.message || '未知原因'}。请检查云函数 registerTrack 是否已部署，或在 17TRACK 控制台手动添加单号。`,
          showCancel: false
        })
      } else {
        wx.showToast({ title: '已改为已送出', icon: 'success' })
      }
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    } finally {
      wx.hideLoading()
      this.setData({ opLoading: false })
    }
  }
})
