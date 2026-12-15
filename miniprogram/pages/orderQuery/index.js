Page({
  data: {
    keyword: '',
    result: null,
    loading: false
  },

  onInput(e) {
    this.setData({
      keyword: (e.detail.value || '').trim()
    })
  },

  async searchOrder() {
    const keyword = this.data.keyword

    if (!keyword) {
      wx.showToast({
        title: '请输入订单号或物流单号',
        icon: 'none'
      })
      return
    }

    if (this.data.loading) return

    this.setData({
      loading: true,
      result: null
    })

    wx.showLoading({
      title: '查询中...'
    })

    try {
      const res = await wx.cloud.callFunction({
        name: 'queryTrack',
        data: {
          trackingNo: keyword
        }
      })

      const result = res.result

      if (!result || !result.success) {
        wx.showToast({
          title: (result && result.message) || '未查询到订单',
          icon: 'none'
        })
        return
      }

      this.setData({
        result: result.data
      })
    } catch (err) {
      console.error('云函数调用失败', err)
      wx.showToast({
        title: '查询失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
      this.setData({
        loading: false
      })
    }
  }
})