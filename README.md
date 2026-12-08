# 小丑牌 Wiki（Balatro Chinese Wiki）

中文为主的 Balatro 图鉴站：完整卡牌数据、本地镜像原画，以及通关技巧。

- 仓库：https://github.com/BugDesigner-Hy/balatro-wiki
- 在线：https://bugdesigner-hy.github.io/balatro-wiki/

推送到 `main` 会自动通过 GitHub Actions 构建并部署到 Pages。

## 本地启动

```bash
npm install
npm run build:data   # 从 localization + game.lua 生成 data/*.json（可选，仓库已含生成结果）
npm run validate     # 校验数量与必填字段
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 数据来源

- 数值与原型：游戏 `game.lua` 物品定义（经社区逆向仓库对照）
- 中英名称与效果：官方 `zh_CN` / `en-us` 本地化
- 原画：`https://balatrowiki.org/images/...`（仅展示，不入库）

本站为非官方粉丝项目。Balatro 与卡牌美术 © LocalThunk / Playstack。

## 脚本

| 命令 | 说明 |
|------|------|
| `npm run build:data` | 重新生成图鉴 JSON |
| `npm run validate` | 校验图鉴完整性 |
| `npm run build` | 生产构建 |
| `npm run dev` | 开发服务器 |
