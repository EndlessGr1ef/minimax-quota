# MiniMax Quota

[![VSCode Extension](https://img.shields.io/badge/VSCode-Extension-blue?style=flat-square)](https://marketplace.visualstudio.com/items?itemName=EndlessGr1ef.minimax-quota)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

在 VSCode 状态栏监控 MiniMax Token Plan 配额。

![Demo](demo.png)

---

## 安装

```bash
# VSCode 应用市场
# Cmd+Shift+P → Extensions → 搜索 "MiniMax Quota" → Install

# 或 VSIX
# Cmd+Shift+P → Extensions: Install from VSIX...
```

## 使用

```
1. 点击状态栏 🔑 图标
2. 输入 API Key
3. 状态栏显示 🟢🟡🔴
```

## 配置

| 键值 | 默认值 | 说明 |
|------|--------|------|
| `minimax.tokenPlanApiKey` | — | API Key |
| `minimax.thresholdGreen` | 50 | >50% 🟢 |
| `minimax.thresholdYellow` | 20 | >20% 🟡, ≤20% 🔴 |

```bash
# 获取 API Key
# https://platform.minimaxi.com/user-center/basic-information/interface-key
```

## 状态栏

```
🟢 MiniMax-M* 20%
```

悬停提示:
```
MiniMax-M*: 306/1500 (1h 22m)
speech-hd: 0/9000 (1h 22m)
image-01: 0/100 (1h 22m)
```

## API

```http
GET https://www.minimaxi.com/v1/api/openplatform/coding_plan/remains
Authorization: Bearer <API_KEY>
```

## 构建

```bash
npm install && npm run compile && npm run package
```

## License

MIT
