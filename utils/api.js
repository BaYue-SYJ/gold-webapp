const API_URL = 'https://api.gold-api.com/v1/latest/XAU/USD';

function request(url, method = 'GET') {
  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method,
      timeout: 10000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }
        reject(new Error(`请求失败，状态码：${res.statusCode}`));
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络请求失败'));
      }
    });
  });
}

async function fetchGoldPrice() {
  const data = await request(API_URL);

  const price = Number(data.price);
  const ch = Number(data.ch);
  const chp = Number(data.chp);
  const timestamp = Number(data.timestamp || data.ts || Date.now() / 1000);

  if (Number.isNaN(price)) {
    throw new Error('API 返回数据异常：缺少有效价格');
  }

  return {
    price,
    change: Number.isNaN(ch) ? 0 : ch,
    changePercent: Number.isNaN(chp) ? 0 : chp,
    timestamp,
    raw: data
  };
}

module.exports = {
  fetchGoldPrice
};
