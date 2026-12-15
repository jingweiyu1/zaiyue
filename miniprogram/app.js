// app.js
App({
  onLaunch: async function () {
    this.globalData = {
      // env 参数说明：
      // env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会请求到哪个云环境的资源
      // 此处请填入环境 ID, 环境 ID 可在微信开发者工具右上顶部工具栏点击云开发按钮打开获取
      env: "cloud1-0gh96kdvbaa7d54c",
      userInfo: null,
    };
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
      await this.loginAndInitUser({ showModalOnError: true });
    }
  },

  loginAndInitUser: async function (options = {}) {
    const showModalOnError = !!options.showModalOnError;
    try {
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject,
        });
      });

      const code = loginRes.code || "";
      const resp = await wx.cloud.callFunction({
        name: "authLogin",
        data: { code },
      });

      const result = resp.result || {};
      if (!result.success) {
        throw new Error(result.message || "登录失败");
      }

      this.globalData.userInfo = {
        openid: result.openid,
        user: result.user || {},
      };
      return this.globalData.userInfo;
    } catch (error) {
      console.error("loginAndInitUser error:", error);
      if (showModalOnError) {
        wx.showModal({
          title: "登录提示",
          content: "登录初始化失败，是否重试？",
          confirmText: "重试",
          cancelText: "稍后",
          success: async (res) => {
            if (res.confirm) {
              await this.loginAndInitUser({ showModalOnError: true });
            }
          },
        });
      } else {
        wx.showToast({
          title: "登录失败，请重试",
          icon: "none",
        });
      }
      return null;
    }
  },
});
