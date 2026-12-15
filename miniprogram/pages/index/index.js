Page({
  data: {
    banners: [
      {},
      {}
    ],
    userOpenId: ''
  },

  onShow() {
    this.initUser()
  },

  async initUser() {
    const app = getApp()
    let userInfo = app.globalData.userInfo
    if (!userInfo) {
      userInfo = await app.loginAndInitUser({ showModalOnError: true })
    }

    this.setData({
      userOpenId: userInfo?.openid || ''
    })
  },

  goOrderQuery() {
    wx.navigateTo({
      url: '/pages/orderQuery/index'
    })
  },

  goOrderCreate() {
    wx.redirectTo({ url: '/pages/orderCreate/index' })
  },

  goMine() {
    wx.redirectTo({ url: '/pages/mine/index' })
  }
})