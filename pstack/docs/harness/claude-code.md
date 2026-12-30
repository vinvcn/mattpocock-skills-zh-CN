# 在 Claude Code 中使用 pstack

pstack 技能采用 Cursor 的名称。在 Claude Code 中，每次会话先阅读一遍本文件，再用下表把技能中出现的 Cursor 名称逐一映射到 Claude Code。`<pstack>` 指包含 `skills/` 和 `docs/` 的目录。如果表里没有某个 Cursor 字段，就省略它并说明情况。绝不传递工具 schema 不接受的字段或值。

## 工具

| Cursor | Claude Code |
| --- | --- |
| `Task` | `Agent` |
| `AskQuestion` | `AskUserQuestion`。`-p` 模式下没有这个工具，改用纯文本提问。 |
| 创建待办清单，或把步骤复制到待办清单工具 | 如果会话提供 `TodoWrite`，就使用它。否则在回复中维护清单，每个阶段都更新一次。 |
| 运行另一个 pstack 技能（`/name` 或「**name** 技能」） | 用 `Read` 阅读 `<pstack>/skills/<name>/SKILL.md` 并照做。`Skill` 工具会拒绝大多数 pstack 技能。提示用户输入命令时，写成 `/pstack:<name>`。 |
| `Grep`、`Glob` | 在 `Bash` 中使用 `rg`，适用于会话没有 `Grep` 或 `Glob` 的情况。 |

## 子智能体字段

| Cursor | Claude Code |
| --- | --- |
| `subagent_type: generalPurpose` | `subagent_type: "general-purpose"` |
| `poteto-agent`、`comment-sicko` | `pstack:poteto-agent`、`pstack:comment-sicko` |
| `model:` 行（位于 `poteto-agent` 文件中） | 这里存的是 Cursor 模型标识符。按「模型」表映射出 `model` 和 `effort`，每次调用 `Agent` 启动 `pstack:poteto-agent` 时都要传入这两个字段，确保 Cursor 标识符不会传到 API。 |
| `readonly: true` | `subagent_type: "Explore"`。它仍保留 `Bash`，因此任务说明里也要写明「不要编辑文件」，事后还要检查 `git status`。 |
| `readonly: false` | `general-purpose`。它会保留会话的 MCP 服务器。 |
| `environment: "cloud"` | `isolation: "worktree"`。明确告诉执行智能体要检出哪个分支或提交。 |
| `environment: "local"` | 省略。 |
| `cloud_base_branch: <b>` | 告诉执行智能体先检出 `<b>`。 |
| `run_in_background: true` | 省略。子智能体默认在后台运行，结束时会通知你。 |
| `resume` | 在全新的上下文窗口中启动一个新智能体，把先前的结果粘贴到任务说明里。 |
| `file_attachments` | 在任务说明中列出路径。 |

## 模型

| Cursor | Claude Code |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`，例如 `claude-opus-5-5-xhigh` | `model: "opus"` 和 `effort: "xhigh"`。`model` 只接受 `opus`、`sonnet`、`haiku`、`fable`。去掉 `-fast`。 |
| `gemini-*` 或其他非 Claude 模型标识符 | 省略 `model`，让智能体使用会话模型，并说明情况。 |
| `auto` 或 `inherit-parent` | 省略 `model`。 |
| `pstack-models.mdc` 规则，路径为 `~/.cursor/rules/pstack-models.mdc` | `~/.claude/rules/pstack-models.md`。Claude Code 会在每个新会话中加载它，因此各角色的配置行应该已在上下文中。如果没有，就读取该文件。如果文件或相应角色的配置行不存在，使用技能的默认模型标识符。 |
| 角色配置值 `<model> <effort>`，例如 `opus high` | `model: "opus"` 和 `effort: "high"`。 |

## setup-pstack

Claude Code 会在每个新会话中加载所有 `.md` 规则文件，目录为 `~/.claude/rules/`，所以 `setup-pstack` 会把规则写到这里。执行技能步骤时，按以下方式调整。

- 检测。检测 `model` 可选值，以 `Agent` 工具 schema 列出的模型为准，每个模型搭配一个取自 `effort` 可选值的推理级别。实际模型写成 `<model> <effort>`，例如 `opus xhigh`。推理级别位于最后一段，因此预算步骤可以照原样执行。
- 默认值。按上表映射每个默认标识符。`claude-opus-5-5-xhigh-fast` 对应 `opus xhigh`，`claude-opus-5-5-high-fast` 对应 `opus high`，`claude-fable-5-2-high` 对应 `fable high`，`gemini-4-neon-xhigh` 对应 `inherit-parent`。
- 写入。将规则写入 `~/.claude/rules/pstack-models.md`，省略 frontmatter，然后依次写入注释行、`# budget` 行以及第 5 步中每个角色各自的配置行。覆盖整个文件。绝不要把角色配置行写入 `CLAUDE.md` 或 `AGENTS.md`。

## 路径

| Cursor | Claude Code |
| --- | --- |
| `.cursor/skills/`、`~/.cursor/skills/` | `.claude/skills/`、`~/.claude/skills/` |
| `~/.cursor/plugins/`、`.cursor-plugin/plugin.json` | `~/.claude/plugins/`、`.claude-plugin/plugin.json` |
| `.cursor/rules/*.mdc`，始终应用的规则 | 优先用 `CLAUDE.md`。`AGENTS.md` 仅在没有 `CLAUDE.md` 时使用。Claude Code 从不读取 `.mdc` 文件。模型规则的映射是个例外，见「模型」一节。 |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | 如果文件存在，使用 `<pstack>/<path>`。插件包含技能、`docs/guide/` 和 `README.md`。请读取本地副本，绝不从远端获取。用户需要链接时，给出 URL。 |
| `~/.cursor/projects/<slug>/agent-transcripts/` 下的会话记录 | `~/.claude/projects/<slug>/<session>.jsonl`。将工作区路径中的每个 `/` 和 `.` 都换成 `-`，就得到目录标识符。例如，`/Users/you/proj` 对应 `-Users-you-proj`。该目录直属的最新 `.jsonl` 文件就是当前会话，子智能体的会话记录存放在相应的 `<session>/subagents/` 目录中。只读取当前工作区的目录。 |

## Cursor 专属功能

Claude Code 没有 Cursor Automations、Bugbot、Cursor 云端智能体或内置 PR 工具。某一步需要这些功能时，在回复中写一行 `Skipped in Claude Code: <step>. <reason>.`，然后继续下一步。不要停下来，不要询问，也不要重试。如果后续步骤需要被跳过的步骤原本应该生成的内容，例如 URL 或密钥，就留一个占位符，并在这一行中注明它。

| Cursor | Claude Code |
| --- | --- |
| Cursor Automations 中的例程、`update_state` 例程调用、`api2.cursor.sh/automations` webhook、例程唤醒，以及 `SendToUser` 密钥请求 | 跳过并按上述格式写一行说明。 |
| Bugbot | GitHub PR 中的 Bugbot 评论属于普通评审讨论串，按该步骤给出的代码托管平台命令进行分诊。如果 PR 里没有 Bugbot 检查或评论，跳过启动、等待或配置 Bugbot 的步骤。 |
| Cursor 云端智能体 | 如「子智能体字段」所述，`environment: "cloud"` 映射到工作树。依赖云端智能体本身的步骤应跳过，例如需要查看其控制面板状态或使用其独立机器的步骤。 |
| 内置 PR 工具 | 使用该步骤给出的代码托管平台命令，例如 `gh pr create`。这种情况仍然执行了该步骤，无需写跳过说明。 |
