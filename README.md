# MiniMax Quota

[![VSCode Extension](https://img.shields.io/badge/VSCode-Extension-blue?style=flat-square)](https://marketplace.visualstudio.com/items?itemName=EndlessGr1ef.minimax-quota)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

VSCode status bar extension for monitoring MiniMax Token Plan usage.

![Demo](demo.png)

---

## Install

```bash
# VSCode Marketplace
# Cmd+Shift+P → Extensions → Search "MiniMax Quota" → Install

# Or VSIX
# Cmd+Shift+P → Extensions: Install from VSIX...
```

## Usage

```
1. Click 🔑 in status bar
2. Enter API Key
3. Status bar shows 🟢🟡🔴
```

## Config

| Key | Default | Description |
|-----|---------|-------------|
| `minimax.tokenPlanApiKey` | — | API Key |
| `minimax.thresholdGreen` | 50 | >50% 🟢 |
| `minimax.thresholdYellow` | 20 | >20% 🟡, ≤20% 🔴 |

```bash
# Get API Key
# https://platform.minimaxi.com/user-center/basic-information/interface-key
```

## Status Bar

```
🟢 MiniMax-M* 20%
```

Hover tooltip:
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

## Build

```bash
npm install && npm run compile && npm run package
```

## License

MIT
