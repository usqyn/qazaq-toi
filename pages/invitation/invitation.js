/**
 * 哈萨克族婚礼请柬 - 逻辑层代码
 * 核心功能：
 * 1. 哈萨克文（RTL）与中文（LTR）双语切换
 * 2. 请柬数据绑定与表单交互
 * 3. 婚礼类型选择
 * 4. 请柬预览与保存
 */

// 获取当前日期，用于日期选择器的最小值
const currentDate = new Date();
const today = formatDate(currentDate);

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param {Date} date - 日期对象
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

Page({
  /**
   * 页面的初始数据
   * currentLang: 当前语言，'kz' 为哈萨克文（RTL），'zh' 为中文（LTR）
   */
  data: {
    // ==================== 语言状态 ====================
    currentLang: 'zh', // 默认中文，可改为 'kz' 默认哈萨克文

    // ==================== 请柬表单数据 ====================
    groomName: '',          // 新郎名字
    brideName: '',          // 新娘名字
    weddingDate: '',        // 婚礼日期
    weddingTime: '',        // 婚礼时间
    weddingLocation: '',    // 婚礼地点

    // ==================== 婚礼类型 ====================
    weddingType: 'toi',     // 默认选中"正宴"
    weddingTypeLabel: 'Toi / 正宴',

    // ==================== UI 状态 ====================
    showPreview: false,     // 是否显示预览卡片
    showToast: false,       // 是否显示提示
    toastMessage: '',       // 提示消息内容
    today: today,           // 日期选择器最小值（今天）

    // ==================== 婚礼类型选项映射 ====================
    weddingTypeMap: {
      'toi': {
        kz: 'Toi / 正宴',
        zh: 'Toi / 正宴'
      },
      'kyz-uzatu': {
        kz: 'Qyz Uzatu / 送亲宴',
        zh: 'Kyz Uzatu / 送亲宴'
      },
      'sunnet-toi': {
        kz: 'Sýnnet Toi / 割礼宴',
        zh: 'Sunnet Toi / 割礼宴'
      }
    }
  },

  /**
   * 页面加载时执行
   * 从本地缓存恢复已保存的请柬数据
   */
  onLoad: function () {
    this.loadSavedData();
  },

  /**
   * 语言切换方法
   * 在哈萨克文（RTL）和中文（LTR）之间切换
   * 切换时同步更新婚礼类型标签等依赖语言的文本
   */
  switchLanguage: function () {
    const newLang = this.data.currentLang === 'kz' ? 'zh' : 'kz';

    // 更新语言状态
    this.setData({
      currentLang: newLang
    });

    // 同步更新婚礼类型标签（根据新语言）
    this.updateWeddingTypeLabel();

    // 提示用户语言已切换
    this.showToast(newLang === 'kz' ? 'Qazaqshaǵa aýysty' : '已切换为中文');
  },

  /**
   * 更新婚礼类型标签
   * 根据当前语言和选中的婚礼类型，更新显示的标签文本
   */
  updateWeddingTypeLabel: function () {
    const { weddingType, weddingTypeMap, currentLang } = this.data;
    const label = weddingTypeMap[weddingType]
      ? weddingTypeMap[weddingType][currentLang]
      : weddingTypeMap['toi'][currentLang];

    this.setData({
      weddingTypeLabel: label
    });
  },

  // ==================== 表单输入事件处理 ====================

  /**
   * 新郎名字输入事件
   * @param {Object} e - 输入事件对象
   */
  onGroomNameInput: function (e) {
    this.setData({
      groomName: e.detail.value
    });
  },

  /**
   * 新娘名字输入事件
   * @param {Object} e - 输入事件对象
   */
  onBrideNameInput: function (e) {
    this.setData({
      brideName: e.detail.value
    });
  },

  /**
   * 婚礼日期选择事件
   * @param {Object} e - picker change 事件对象
   */
  onDateChange: function (e) {
    this.setData({
      weddingDate: e.detail.value
    });
  },

  /**
   * 婚礼时间选择事件
   * @param {Object} e - picker change 事件对象
   */
  onTimeChange: function (e) {
    this.setData({
      weddingTime: e.detail.value
    });
  },

  /**
   * 婚礼地点输入事件
   * @param {Object} e - 输入事件对象
   */
  onLocationInput: function (e) {
    this.setData({
      weddingLocation: e.detail.value
    });
  },

  // ==================== 婚礼类型选择 ====================

  /**
   * 婚礼类型选择事件
   * 通过 data-type 传递选中的类型值
   * @param {Object} e - 点击事件对象，e.currentTarget.dataset.type 为选中的类型
   */
  selectWeddingType: function (e) {
    const selectedType = e.currentTarget.dataset.type;

    this.setData({
      weddingType: selectedType
    });

    // 更新类型标签
    this.updateWeddingTypeLabel();
  },

  // ==================== 预览与保存功能 ====================

  /**
   * 预览请柬
   * 校验必填字段后显示预览卡片
   */
  previewInvitation: function () {
    // 表单校验
    if (!this.validateForm()) {
      return;
    }

    // 切换预览状态
    this.setData({
      showPreview: !this.data.showPreview
    });

    // 滚动到预览区域
    if (this.data.showPreview) {
      this.showToast(this.data.currentLang === 'kz' ? 'Aldyn alá qaraý' : '请柬预览已生成');
    }
  },

  /**
   * 保存请柬
   * 将请柬数据保存到本地缓存（Storage）
   * 在实际项目中可扩展为保存图片或发送到服务器
   */
  saveInvitation: function () {
    // 表单校验
    if (!this.validateForm()) {
      return;
    }

    // 构造请柬数据对象
    const invitationData = {
      groomName: this.data.groomName,
      brideName: this.data.brideName,
      weddingDate: this.data.weddingDate,
      weddingTime: this.data.weddingTime,
      weddingLocation: this.data.weddingLocation,
      weddingType: this.data.weddingType,
      weddingTypeLabel: this.data.weddingTypeLabel,
      currentLang: this.data.currentLang,
      savedAt: new Date().toISOString()
    };

    // 保存到微信本地缓存
    try {
      wx.setStorageSync('invitationData', invitationData);

      // 提示保存成功
      this.showToast(this.data.currentLang === 'kz' ? 'Saqtaý satty boldy!' : '请柬已保存成功！');

      // 可选：延迟后跳转到预览页面或生成图片
      setTimeout(() => {
        this.setData({ showPreview: true });
      }, 500);
    } catch (error) {
      console.error('保存请柬失败：', error);
      this.showToast(this.data.currentLang === 'kz' ? 'Saqtaý satsyz boldy' : '保存失败，请重试');
    }
  },

  /**
   * 从本地缓存加载已保存的请柬数据
   * 在页面加载时调用
   */
  loadSavedData: function () {
    try {
      const savedData = wx.getStorageSync('invitationData');
      if (savedData) {
        this.setData({
          groomName: savedData.groomName || '',
          brideName: savedData.brideName || '',
          weddingDate: savedData.weddingDate || '',
          weddingTime: savedData.weddingTime || '',
          weddingLocation: savedData.weddingLocation || '',
          weddingType: savedData.weddingType || 'toi',
          currentLang: savedData.currentLang || 'zh'
        });
        // 恢复婚礼类型标签
        this.updateWeddingTypeLabel();
      }
    } catch (error) {
      console.error('加载请柬数据失败：', error);
    }
  },

  /**
   * 表单校验
   * 检查必填字段是否已填写
   * @returns {boolean} 校验是否通过
   */
  validateForm: function () {
    const { groomName, brideName, weddingDate, weddingLocation, currentLang } = this.data;

    // 根据当前语言选择提示文本
    const isKz = currentLang === 'kz';

    if (!groomName.trim()) {
      this.showToast(isKz ? 'Jyýyldyqtyń atyn engizińiz' : '请输入新郎名字');
      return false;
    }

    if (!brideName.trim()) {
      this.showToast(isKz ? 'Kelinshektiń atyn engizińiz' : '请输入新娘名字');
      return false;
    }

    if (!weddingDate) {
      this.showToast(isKz ? 'Toi kúnin tańdańyz' : '请选择婚礼日期');
      return false;
    }

    if (!weddingLocation.trim()) {
      this.showToast(isKz ? 'Toi orny engizińiz' : '请输入婚礼地点');
      return false;
    }

    return true;
  },

  /**
   * 显示 Toast 提示
   * 使用自定义 toast 组件替代 wx.showToast，支持双语
   * @param {string} message - 提示消息
   * @param {number} duration - 显示时长（毫秒），默认 2000
   */
  showToast: function (message, duration = 2000) {
    this.setData({
      showToast: true,
      toastMessage: message
    });

    // 定时隐藏
    setTimeout(() => {
      this.setData({
        showToast: false,
        toastMessage: ''
      });
    }, duration);
  },

  /**
   * 分享请柬（微信小程序分享功能）
   * 支持用户将请柬分享给好友或群聊
   */
  onShareAppMessage: function () {
    const { groomName, brideName, currentLang } = this.data;

    // 根据语言生成分享标题
    let title = '';
    if (currentLang === 'kz') {
      title = `${groomName} men ${brideName} toi shaqyrý!`;
    } else {
      title = `${groomName} 与 ${brideName} 诚挚邀请您参加婚礼！`;
    }

    return {
      title: title,
      path: '/pages/invitation/invitation',
    };
  },

  /**
   * 页面卸载时清理
   */
  onUnload: function () {
    // 如有需要，可在此处执行清理操作
  }
});
