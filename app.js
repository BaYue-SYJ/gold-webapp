const usPriceEl = document.getElementById("usPrice");
const cnPriceEl = document.getElementById("cnPrice");
const statusEl = document.getElementById("status");
const updateTimeEl = document.getElementById("updateTime");
const refreshBtn = document.getElementById("refreshBtn");

const OUNCE_TO_GRAM = 31.1034768;
const GOLD_API_URL = "https://api.metals.live/v1/spot";
const FX_API_URL = "https://open.er-api.com/v6/latest/USD";

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#b00020" : "#1f1f1f";
}

function formatNumber(value, digits = 2) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function getGoldUsdPerOunce(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new Error("金价接口返回为空");
  }

  // metals.live 通常返回形如：[[timestamp, gold, silver, ...], ...]
  const latest = raw[0];
  if (Array.isArray(latest)) {
    const value = Number(latest[1]);
    if (Number.isFinite(value)) {
      return value;
    }
  }

  // 兼容某些场景下返回对象数组：[{ gold: 2345.67, ... }]
  if (typeof latest === "object" && latest !== null) {
    const value = Number(latest.gold);
    if (Number.isFinite(value)) {
      return value;
    }
  }

  throw new Error("无法解析金价数据");
}

async function fetchPrices() {
  setStatus("正在刷新数据...");
  refreshBtn.disabled = true;

  try {
    const [goldResp, fxResp] = await Promise.all([
      fetch(GOLD_API_URL),
      fetch(FX_API_URL),
    ]);

    if (!goldResp.ok) {
      throw new Error(`金价接口请求失败：${goldResp.status}`);
    }
    if (!fxResp.ok) {
      throw new Error(`汇率接口请求失败：${fxResp.status}`);
    }

    const goldData = await goldResp.json();
    const fxData = await fxResp.json();

    const usdPerOunce = getGoldUsdPerOunce(goldData);
    const cnyRate = Number(fxData?.rates?.CNY);

    if (!Number.isFinite(cnyRate)) {
      throw new Error("无法解析 USD/CNY 汇率");
    }

    const cnyPerGram = (usdPerOunce * cnyRate) / OUNCE_TO_GRAM;

    usPriceEl.textContent = `${formatNumber(usdPerOunce, 2)} USD`;
    cnPriceEl.textContent = `${formatNumber(cnyPerGram, 2)} CNY`;

    const now = new Date();
    updateTimeEl.textContent = `更新时间：${now.toLocaleString("zh-CN")}`;
    setStatus("数据更新成功");
  } catch (error) {
    setStatus(`更新失败：${error.message}`, true);
  } finally {
    refreshBtn.disabled = false;
  }
}

refreshBtn.addEventListener("click", fetchPrices);
fetchPrices();

setInterval(fetchPrices, 60 * 1000);
