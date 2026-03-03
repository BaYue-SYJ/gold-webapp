# gold-price-weapp

一个简洁现代的微信小程序，用于实时查看国际黄金价格（XAU/USD），支持手动刷新、每60秒自动刷新、下拉刷新、异常处理与历史价格折线图展示。

## 项目介绍

`gold-price-weapp` 通过公开 API 实时获取国际黄金价格：

- 当前黄金价格（XAU/USD）
- 涨跌额与涨跌幅
- 最近更新时间
- 手动刷新与自动刷新
- 历史价格折线图（canvas）
- 错误提示与加载状态

## 技术栈

- 微信小程序原生框架
- JavaScript（ES6+）
- `wx.request` 网络请求
- `Promise + async/await`
- WXML + WXSS
- Canvas 绘制折线图

## 项目结构

```text
gold-price-weapp/
├── app.js
├── app.json
├── app.wxss
├── project.config.json
├── sitemap.json
├── README.md
├── utils/
│   └── api.js
└── pages/
    └── index/
        ├── index.js
        ├── index.json
        ├── index.wxml
        └── index.wxss
```

## 如何运行

1. 打开微信开发者工具。
2. 选择“导入项目”。
3. 项目目录选择当前仓库根目录。
4. AppID 可使用测试号（示例中为 `touristappid`）。
5. 编译并运行。

## 如何部署

1. 在微信开发者工具中完成代码检查与调试。
2. 点击“上传”并填写版本号与备注。
3. 登录微信公众平台，提交体验版/审核版。
4. 审核通过后发布。

## API 说明

- **接口地址**：`https://api.gold-api.com/v1/latest/XAU/USD`
- **请求方式**：`GET`
- **关键字段（示例）**：
  - `price`：当前价格
  - `ch`：涨跌额
  - `chp`：涨跌幅（百分比）
  - `timestamp`：时间戳（秒）

> 注意：接口字段可能随服务端变更，请在 `utils/api.js` 中按实际返回结构调整映射。

## 项目截图（占位）

- 首页价格卡片截图（待补充）
- 历史折线图截图（待补充）

