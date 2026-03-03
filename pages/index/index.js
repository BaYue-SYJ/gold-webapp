const { fetchGoldPrice } = require('../../utils/api');

const REFRESH_INTERVAL = 60000;
const MAX_HISTORY_POINTS = 20;

function formatTime(timestampSeconds) {
  const date = new Date(timestampSeconds * 1000);
  const yyyy = date.getFullYear();
  const mm = `${date.getMonth() + 1}`.padStart(2, '0');
  const dd = `${date.getDate()}`.padStart(2, '0');
  const hh = `${date.getHours()}`.padStart(2, '0');
  const min = `${date.getMinutes()}`.padStart(2, '0');
  const ss = `${date.getSeconds()}`.padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

Page({
  data: {
    price: null,
    change: 0,
    changePercent: 0,
    updateTimeText: '--',
    priceText: '--',
    changeText: '--',
    trendClass: 'flat',
    loading: false,
    error: '',
    history: [],
    canvasWidth: 320,
    canvasHeight: 140
  },

  refreshTimer: null,
  isFetching: false,
  lastFetchAt: 0,

  onLoad() {
    this.loadPriceData({ showLoading: true });
    this.startAutoRefresh();
  },

  onShow() {
    if (!this.refreshTimer) {
      this.startAutoRefresh();
    }

    const now = Date.now();
    if (now - this.lastFetchAt > REFRESH_INTERVAL) {
      this.loadPriceData({ showLoading: false, silent: true });
    }
  },

  onHide() {
    this.stopAutoRefresh();
  },

  onUnload() {
    this.stopAutoRefresh();
  },

  async onPullDownRefresh() {
    await this.loadPriceData({ showLoading: false, silent: true });
    wx.stopPullDownRefresh();
  },

  async handleManualRefresh() {
    await this.loadPriceData({ showLoading: true });
  },

  startAutoRefresh() {
    this.stopAutoRefresh();
    this.refreshTimer = setInterval(() => {
      this.loadPriceData({ showLoading: false, silent: true });
    }, REFRESH_INTERVAL);
  },

  stopAutoRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  },

  async loadPriceData({ showLoading = false, silent = false } = {}) {
    if (this.isFetching) {
      return;
    }

    this.isFetching = true;
    try {
      this.setData({ loading: true, error: '' });

      if (showLoading) {
        wx.showLoading({
          title: '正在获取金价...',
          mask: true
        });
      }

      const result = await fetchGoldPrice();
      const trendClass = result.change > 0 ? 'up' : (result.change < 0 ? 'down' : 'flat');
      const signed = result.change > 0 ? '+' : '';
      const changeText = `${signed}${result.change.toFixed(2)} (${signed}${result.changePercent.toFixed(2)}%)`;
      const history = [...this.data.history, result.price].slice(-MAX_HISTORY_POINTS);

      this.setData({
        price: result.price,
        change: result.change,
        changePercent: result.changePercent,
        updateTimeText: formatTime(result.timestamp),
        priceText: result.price.toFixed(2),
        changeText,
        trendClass,
        history,
        error: ''
      });

      this.drawPriceChart(history);
      this.lastFetchAt = Date.now();
    } catch (error) {
      console.error('加载金价失败:', error);
      this.setData({
        error: error.message || '获取数据失败，请稍后重试'
      });

      if (!silent) {
        wx.showToast({
          title: '获取数据失败',
          icon: 'none'
        });
      }
    } finally {
      if (showLoading) {
        wx.hideLoading();
      }
      this.setData({ loading: false });
      this.isFetching = false;
    }
  },

  drawPriceChart(history) {
    if (!history || history.length < 2) {
      return;
    }

    const query = wx.createSelectorQuery();
    query.select('.chart-canvas').boundingClientRect();
    query.exec((res) => {
      const rect = res && res[0];
      if (!rect) {
        return;
      }

      const dpr = wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 1;
      const width = Math.max(Math.floor(rect.width), 1);
      const height = Math.max(Math.floor(rect.height), 1);
      this.setData({
        canvasWidth: width * dpr,
        canvasHeight: height * dpr
      });
      const padding = 16;
      const minPrice = Math.min(...history);
      const maxPrice = Math.max(...history);
      const range = Math.max(maxPrice - minPrice, 1);
      const stepX = (width - padding * 2) / (history.length - 1);

      const ctx = wx.createCanvasContext('priceChart', this);
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      ctx.setStrokeStyle('#d1d5db');
      ctx.setLineWidth(1);
      ctx.moveTo(padding, height - padding);
      ctx.lineTo(width - padding, height - padding);
      ctx.stroke();

      ctx.beginPath();
      ctx.setStrokeStyle('#f59e0b');
      ctx.setLineWidth(2);

      history.forEach((price, index) => {
        const x = padding + stepX * index;
        const y = height - padding - ((price - minPrice) / range) * (height - padding * 2);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      const lastPrice = history[history.length - 1];
      const lastX = padding + stepX * (history.length - 1);
      const lastY = height - padding - ((lastPrice - minPrice) / range) * (height - padding * 2);

      ctx.beginPath();
      ctx.setFillStyle('#f97316');
      ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.draw();
    });
  }
});
