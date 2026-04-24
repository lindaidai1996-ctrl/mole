---
name: history
description: "查看最近 N 条 Claude Code 摸鱼记录。用法: /mole:history 或 /mole:history 50"
allowed-tools: Bash
---

运行以下命令并将输出原样展示给用户。`$ARGUMENTS` 为可选的记录数量（默认20）：

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/mole.js" history $ARGUMENTS
```
