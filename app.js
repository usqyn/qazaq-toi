App({
  onLaunch: function () {
    console.log('Qazaq Toi App Launched');
    // 检查本地存储的语言设置
    const savedLang = wx.getStorageSync('appLanguage');
    if (savedLang) {
      this.globalData.language = savedLang;
    }
  },

  globalData: {
    language: 'zh', // 默认中文
    userInfo: null
  }
});
