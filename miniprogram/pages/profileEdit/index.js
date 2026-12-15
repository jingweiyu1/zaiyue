Page({
  data: {
    nickname: '',
    avatarPreview: '',
    avatarFileId: '',
    loading: false
  },

  async onShow() {
    const app = getApp()
    const userInfo = app.globalData.userInfo
    this.setData({
      nickname: userInfo?.user?.nickname || '',
      avatarPreview: userInfo?.user?.avatarPreview || userInfo?.user?.avatarUrl || '',
      avatarFileId: userInfo?.user?.avatarFileId || ''
    })
  },

  onNickInput(e) {
    this.setData({ nickname: (e.detail.value || '').trim() })
  },

  async chooseAvatar() {
    try {
      const choose = await new Promise((resolve, reject) => {
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          success: resolve,
          fail: reject
        })
      })

      const filePath = choose?.tempFiles?.[0]?.tempFilePath
      if (!filePath) return

      wx.showLoading({ title: '上传中...' })
      const app = getApp()
      const openid = app.globalData.userInfo?.openid || ''
      const ext = (filePath.split('.').pop() || 'jpg').toLowerCase()
      const cloudPath = `avatars/${openid || 'anon'}/${Date.now()}.${ext}`

      const uploadRes = await wx.cloud.uploadFile({
        cloudPath,
        filePath
      })

      const fileID = uploadRes.fileID || ''
      this.setData({
        avatarPreview: filePath,
        avatarFileId: fileID
      })
      wx.hideLoading()
      wx.showToast({ title: '已选择', icon: 'success' })
    } catch (e) {
      wx.hideLoading()
      wx.showToast({ title: '选择失败', icon: 'none' })
    }
  },

  async save() {
    if (this.data.loading) return

    const app = getApp()
    if (!app.globalData.userInfo?.openid) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    this.setData({ loading: true })
    wx.showLoading({ title: '保存中...' })

    try {
      const nickname = this.data.nickname
      const avatarFileId = this.data.avatarFileId
      const avatarUrl = avatarFileId // 统一用 fileID 作为头像源

      const res = await wx.cloud.callFunction({
        name: 'updateUserProfile',
        data: {
          userInfo: {
            nickname,
            avatarUrl,
            avatarFileId
          }
        }
      })

      if (!res?.result?.success) {
        throw new Error(res?.result?.message || 'updateUserProfile failed')
      }

      app.globalData.userInfo = {
        openid: app.globalData.userInfo.openid,
        user: {
          ...(app.globalData.userInfo.user || {}),
          nickname,
          avatarUrl,
          avatarFileId,
          // 用本地预览优化回显
          avatarPreview: this.data.avatarPreview
        }
      }

      wx.hideLoading()
      wx.showToast({ title: '已保存', icon: 'success' })
      wx.navigateBack()
    } catch (e) {
      wx.hideLoading()
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  }
})

