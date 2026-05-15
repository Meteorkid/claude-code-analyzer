[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

# Claude Code Analyzer

交互式可视化分析 Claude Code 的内部架构、记忆系统、Prompt 管理、上下文窗口机制和模块设计。

> **注意：** 本项目所有分析基于官方文档、源码公开信息和可观测行为，非逆向工程。

## 功能

- **8 个分析维度**，覆盖 Claude Code 核心架构
- **ReactFlow 交互式架构图**与流程图（dagre 自动布局）
- **Mantine UI** 现代化界面设计
- 所有数据项标注**来源与置信度**
- 前后端分离，数据通过 REST API 加载

## 截图

### 项目概览

![Claude Code Analyzer 概览](docs/screenshots/claude-code-analyzer-overview.png)

## 分析维度

| 页面 | 内容 |
|------|------|
| Overview | Claude Code 定位、核心能力概览 |
| Architecture | 整体架构分层：CLI → Agent Loop → Tool System → LLM |
| Modules | 核心模块：Tool Registry、Permission System、Context Manager 等 |
| Flows | 对话流程、工具调用链、权限检查流程 |
| Prompts | System Prompt 结构、CLAUDE.md 注入机制、动态上下文组装 |
| Context | 上下文窗口管理、消息压缩、Token 预算分配 |
| Memory | 记忆系统：CLAUDE.md 层级、auto-memory、session memory |
| Tree | 代码库索引：AST 解析、语义搜索、文件依赖图 |

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 19 + TypeScript + Vite + Mantine UI v7 |
| 图表 | @xyflow/react + dagre 自动布局 |
| 后端 | Python Flask + flask-cors |
| 数据 | 静态 JSON（无数据库） |

## 快速开始

```bash
# 克隆
git clone https://github.com/Meteorkid/claude-code-analyzer.git
cd claude-code-analyzer

# 一键启动（前后端同时）
bash start.sh

# 访问 http://localhost:5173
```

### 手动启动

```bash
# 后端
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py  # http://localhost:5001

# 前端（新终端）
cd frontend
npm install
npm run dev    # http://localhost:5173
```

## 项目结构

```
claude-code-analyzer/
├── start.sh                    # 一键启动脚本
├── backend/
│   ├── app.py                  # Flask API（单文件）
│   ├── requirements.txt
│   └── data/                   # 8 个 JSON 数据文件
│       ├── overview.json
│       ├── architecture.json
│       ├── modules.json
│       ├── flows.json
│       ├── prompts.json
│       ├── context.json
│       ├── memory.json
│       └── tree.json
└── frontend/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx             # 布局 + 路由
        ├── components/         # 共用组件
        └── pages/              # 8 个页面组件
```

## 数据标注

每条数据包含两个元数据字段：

- `source`：数据来源（official-docs / source-code / inferred）
- `confidence`：置信度
  - `confirmed` — 官方明确说明或源码可验证
  - `inferred` — 基于可观测行为合理推断
  - `speculative` — 未经验证的推测

## 数据更新

所有页面内容从 `backend/data/*.json` 加载，前后端通过 REST API 通信。修改数据只需编辑 JSON 文件，无需改前端代码。

## 与 cursor-source-analyzer 的关系

本项目是 [cursor-source-analyzer](https://github.com/Meteorkid/cursor-source-analyzer) 的姊妹项目，采用相同的技术架构（Flask + React + ReactFlow），分析对象从 Cursor 替换为 Claude Code。

| 维度 | claude-code-analyzer | cursor-source-analyzer |
|------|---------------------|----------------------|
| 分析对象 | Claude Code | Cursor |
| 分析维度 | 8 个 | 9 个 |
| UI 框架 | Mantine UI | Mantine UI |
| 图表库 | @xyflow/react | @xyflow/react |

## License

[MIT](LICENSE)
