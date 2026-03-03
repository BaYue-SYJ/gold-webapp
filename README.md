# gold-webapp

实时追踪黄金价格的小程序（网页版本），展示：

- 美国黄金价格（USD/oz）
- 中国黄金价格（按 USD/CNY 折算为 CNY/g）

## 免费 API

- 金价：`https://api.metals.live/v1/spot`
- 汇率：`https://open.er-api.com/v6/latest/USD`

## 本地运行

```bash
python3 -m http.server 8080
```

然后打开：`http://localhost:8080`
