Page({
  data: {
    openid: '',
    isStaff: false,
    nickname: '',
    avatarUrl: ''
  },

  async onShow() {
    this.loadFromGlobal()
  },

  loadFromGlobal() {
    const app = getApp()
    const userInfo = app.globalData.userInfo

    const openid = userInfo?.openid || ''
    this.setData({
      openid,
      nickname: userInfo?.user?.nickname || '',
      avatarUrl: userInfo?.user?.avatarPreview || userInfo?.user?.avatarUrl || '',
      isStaff: false
    })

    if (openid) {
      this.checkPermission()
    }
  },

  async doLogin() {
    const app = getApp()
    const userInfo = await app.loginAndInitUser({ showModalOnError: true })
    if (!userInfo) return
    this.loadFromGlobal()
  },

  async checkPermission() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'checkStaffPermission',
        data: {}
      })
      this.setData({
        isStaff: !!res?.result?.isStaff
      })
    } catch (e) {
      this.setData({ isStaff: false })
    }
  },

  goStaffEntry() {
    if (!this.data.isStaff) {
      wx.showToast({
        title: '无后台权限',
        icon: 'none'
      })
      return
    }
    wx.navigateTo({ url: '/pages/staffEntry/index' })
  },

  goOrderQuery() {
    wx.navigateTo({ url: '/pages/orderQuery/index' })
  },

  goProfileEdit() {
    if (!this.data.openid) {
      wx.showToast({ title: '请先点击头像登录', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/profileEdit/index' })
  },

  logout() {
    const app = getApp()
    app.globalData.userInfo = null
    this.setData({
      openid: '',
      nickname: '',
      avatarUrl: '',
      isStaff: false
    })
    wx.showToast({ title: '已退出登录', icon: 'none' })
  },
  // 昵称头像不再依赖微信授权，统一走手动设置资料页

  goHome() {
    wx.redirectTo({ url: '/pages/index/index' })
  },

  goOrderCreate() {
    wx.redirectTo({ url: '/pages/orderCreate/index' })
  }
})
