# 🐟 摸了么 (mole)

> 使用 Claude Code 的时候，你到底摸了多少鱼？

**摸了么** 是一个 Claude Code 插件，自动记录你从发出问题到 Claude Code 完成回答之间的等待时长，让你知道每天有多少"摸鱼时间"。

## 安装

### 方式一：从 Marketplace 安装（推荐）

在 Claude Code 中运行：

```
/plugin install lindaidai1996-ctrl/mole
```

### 方式二：本地安装

```bash
git clone https://github.com/lindaidai1996-ctrl/mole.git
cd mole
# 在 Claude Code 中运行：
/plugin install --local .
```

### 方式三：自定义 Marketplace

```
/plugin marketplace add lindaidai1996-ctrl/mole
/plugin install mole
```

安装后插件会自动注册 hooks，无需任何配置。

## 使用

在 Claude Code 中使用 `/mole:mole` 斜杠命令：

```
/mole:today             # 今日统计，含上午/下午/晚上分段
/mole:yesterday         # 昨日统计
/mole:week              # 本周统计，按天分列
/mole:history           # 最近 20 条记录
/mole:history 50        # 最近 50 条记录
/mole:total             # 全部历史汇总
```

也可以在终端直接运行 CLI（需要 Node.js）：

```bash
node /path/to/mole/bin/mole.js today
```

## 输出示例

```
🐟 摸了么 — 今日摸鱼报告 (2026-04-23)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
上午 (06:00-12:00):  15分32秒 (12次)
下午 (12:00-18:00):   8分15秒 (6次)
晚上 (18:00-24:00):   3分20秒 (4次)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
全天合计: 27分07秒 (22次)
平均每次: 1分14秒

最近5次:
  14:32   12.3s  帮我写一个功能，我不确定它是...
  14:28    5.1s  这个适合做成一个基于 Claude...
  14:15   45.2s  请帮我重构这段代码...
  13:50    8.7s  解释一下这个函数的作用...
  13:42   22.0s  添加单元测试...
```

## 工作原理

利用 Claude Code 的 [Hooks](https://docs.anthropic.com/en/docs/claude-code/hooks) 机制：

1. **`UserPromptSubmit`** — 当你发送消息时，记录开始时间和问题摘要
2. **`Stop`** — 当 Claude 完成回答时，计算等待时长并存入记录

数据以 JSONL 格式存储在 `~/.mole/data.jsonl`。

## 数据格式

每条记录是一行 JSON（JSONL）：

```json
{
  "ts": "2026-04-23T14:30:12.345Z",
  "duration": 12.3,
  "prompt_preview": "帮我写一个功能，我不确定它是...",
  "session": "abc123",
  "project": "/Users/user/my-project"
}
```

| 字段 | 说明 |
|------|------|
| `ts` | 完成时间（ISO 8601） |
| `duration` | 等待秒数 |
| `prompt_preview` | 问题前 30 个字符 |
| `session` | Claude Code session ID |
| `project` | 工作目录 |

## 跨平台支持

支持 macOS、Windows、Linux。唯一依赖是 Node.js（Claude Code 自带，无需额外安装）。

数据存储路径：
- macOS / Linux: `~/.mole/data.jsonl`
- Windows: `%USERPROFILE%\.mole\data.jsonl`

## 卸载

在 Claude Code 中运行：

```
/plugin uninstall mole
```

摸鱼数据保留在 `~/.mole/` 中，如需彻底删除：

```bash
# macOS / Linux
rm -rf ~/.mole

# Windows
rmdir /s /q %USERPROFILE%\.mole
```

## 文件结构

```
mole/
├── .claude-plugin/
│   └── plugin.json      # 插件清单
├── hooks/
│   ├── hooks.json        # Hook 注册配置
│   ├── on-prompt.js      # 记录开始时间（UserPromptSubmit）
│   └── on-stop.js        # 计算耗时并存储（Stop）
├── skills/
│   ├── today/
│   │   └── SKILL.md      # /mole:today
│   ├── yesterday/
│   │   └── SKILL.md      # /mole:yesterday
│   ├── week/
│   │   └── SKILL.md      # /mole:week
│   ├── history/
│   │   └── SKILL.md      # /mole:history [N]
│   └── total/
│       └── SKILL.md      # /mole:total
├── bin/
│   └── mole.js           # CLI 统计命令
└── README.md
```

## 常见问题

**Q: 为什么叫"摸了么"？**
A: 使用 Claude Code 等待回答的时候，你其实可以摸鱼。这个工具帮你统计到底摸了多少鱼 🐟

**Q: 需要安装什么依赖吗？**
A: 不需要。只要你能跑 Claude Code，就一定有 Node.js，这是唯一的依赖。

**Q: 会影响 Claude Code 的性能吗？**
A: 不会。Hooks 执行非常快（仅写入一行 JSON），不会阻塞 Claude Code 的正常工作。

**Q: 如何发布自己的 Claude Code 插件？**
A: 将代码推送到 GitHub，确保包含 `.claude-plugin/plugin.json`，然后用户可通过 `/plugin install <user>/<repo>` 安装。也可以创建 `marketplace.json` 构建自定义 Marketplace。

## License

MIT
