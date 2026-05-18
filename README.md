# VoicePrompt

语音转文字，再交给 AI 润色，输出完整的 Prompt。

## 功能

- 🎙️ **语音输入** — 点击按钮开始录音，再次点击停止，自动将语音转为文字
- ✨ **AI 润色** — 将识别出的口语化文字交给大模型（Kimi / 智谱），自动润色为结构清晰、表达完整的 Prompt
- 📋 **一键复制** — 润色结果支持一键复制到剪贴板

## 技术栈

- **前端框架**: React 19 + TypeScript
- **构建工具**: Vite
- **样式方案**: Tailwind CSS 4
- **状态管理**: Zustand
- **AI 接口**: Kimi API、智谱 API（通过 Vite 代理转发）

## 本地运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

> 注意：需要自行配置 AI 服务的 API Key，相关代理配置见 `vite.config.ts`。

## 工作流程

```
语音录入 → 语音转文字 → AI 润色 → 输出完整 Prompt → 复制使用
```
