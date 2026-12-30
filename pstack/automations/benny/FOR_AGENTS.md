# Benny 自动化需求

## 我希望自动化处理哪些工作

我希望有两项 Cursor 自动化任务，在同一个 Slack 问题报告频道中配合工作。

### 自动化任务 1：分诊问题报告

- 触发条件：有人在我配置的 Slack 来源频道中新发一条顶层问题报告时，针对这条报告启动任务，保留原始消息串的定位信息。
- 行为：阅读消息串和附件，将报告归类为缺陷或性能问题、功能请求、提问或反馈，或需要转交处理。在分派前查明问题可能出在哪一层。
- 问题跟踪系统：在我配置的系统中查找重复项，确认重复时更新原记录，只有明确属于全新缺陷才创建实现任务。
- 工具：需要 Slack 消息串的读取和回复权限、我配置的问题跟踪系统集成，以及可选的分派表。
- 结果：只在来源消息串中回复一次，简短说明结论，并附上 `[benny:bug]`、`[benny:performance]` 或 `[benny:other]`。缺陷或性能问题标记可附上问题跟踪系统中的链接。
- 边界：此任务绝不能在来源频道中发布顶层消息。

### 自动化任务 2：复现并修复已确认的缺陷

- 触发条件：由同一条新发的顶层报告触发，也可以使用设置时选定的其他受支持的触发器。之后在原消息串中等待可信的分诊标记。
- 执行条件：如果明确有人负责修复，就停止。如果现有 PR 或已合并的提交可能解决了报告中的问题，就验证已有修复，避免重复修改。
- 行为：使用我配置的控制适配器和功能地图，通过真实 UI 两次复现报告中的确切症状，截取屏幕、录制视频，并通过只读方式交叉核对状态，保留证据。
- 修复：验证现有 PR，不另写与之冲突的修复。确认复现后，可以尝试一次范围受限的根因修复。如果测试成本低，就使用 TDD。对受影响范围做冒烟测试，只有修复前后的证据都通过验证才能创建草稿 PR。
- 工具：需要 Slack 消息串的读取和回复权限、仓库及历史记录访问权限、创建草稿 PR 的权限、我配置的问题跟踪系统和控制适配器。
- 结果：在来源消息串或可选的运维消息串中提供证据和经过验证的结果，必要时附上草稿 PR。更新要简短。
- 边界：此任务绝不能在来源频道中发布顶层消息。

### 共同规则

- 整个运行期间，来源频道和根消息的定位信息固定不变。
- 工具机器人和调试机器人只提供证据，它们的活动不代表有人委派或接手了修复工作。
- 允许子智能体协助，但必须在全新的上下文窗口中启动每个子智能体，不继承父对话。子智能体不得向 Slack 发消息，也不得收到 Slack 凭据。
- 将整个自动化包提交到目标仓库的 `.cursor/automations/benny/`。包内的 `SKILL.md` 文件供自动化任务直接读取指令，无须注册为插件技能。
- 通过目标仓库已提交的 `.cursor/settings.json` 启用 pstack，仅用于提供共享依赖，包括 `why`、`tdd`、`unslop` 和所需的原则类技能。
- 每项已启用的自动化任务都要通过提示词直接读取已提交的操作说明文件。不要使用插件缓存路径、复制的节选或斜杠技能发现机制。
- 我会把用户自行维护的配置、功能地图、分派表和密钥放在 `.cursor/automations/benny/` 之外，防止刷新自动化包时覆盖它们。
- 如果频道定位信息、问题跟踪系统访问权限、控制适配器或功能地图缺失或无法确认，两项自动化任务都应停止，禁止继续执行。
- 只允许创建草稿 PR。不要合并或部署。

### 我的配置

- Slack 来源频道：`<channel>`
- 可选的运维频道：`<channel or none>`
- 仓库和默认分支：`<repo>`、`<branch>`
- 问题跟踪系统：`<type, team, project, labels, intake status>`
- 分派表：`<path or none>`
- 分诊身份：`<slack identity>`
- 控制技能：`<configured skill or adapter>`
- 功能地图：`<committed same-repo path outside the copied pack, or behavior to paraphrase>`
- 模型：`<triage, reproduce, code, media review>`
- 表示状态的表情符号字符串：`<seen, reproducing, reproduced, blocked, fixing, failed, pull request opened>`
- 时间预算：`<polling, verdict wait, follow-up, repro, rejection, fix>`
- 可选的机器人令牌能力：`<none, file download, or editable operations status>`

以 [`configuration.example.yaml`](./templates/configuration.example.yaml) 和 [`feature-map.example.md`](./skills/reproduce-and-fix-issues/references/feature-map.example.md) 为起点。将它们复制到自动化包之外，例如 `.cursor/benny/` 下，再填写配置。密钥值存放在密钥管理器或环境变量中。

## 给智能体的指引

用户会让 Cursor 读取本文件，开始设置流程。不要查找或调用通过技能发现机制注册的 Benny 斜杠技能。

1. 询问在哪个仓库运行自动化任务。
2. 将本文件 `FOR_AGENTS.md` 所在的目录作为源包。
3. 把整个源包合并到 `<target-repository>/.cursor/automations/benny/`。
4. 保留所有仅在目标目录存在的文件。绝不能删除无关文件，也不能覆盖用户自行维护的配置、功能地图或分派表。
5. 如果源包管理的路径在目标目录已有内容不同的文件，先查看差异，再合并，保留本地编辑。若无法确定文件归谁维护，先停止并询问，得到答复后再替换。
6. 确认复制后的 `FOR_AGENTS.md` 和 `skills/setup-benny/SKILL.md` 在目标仓库中存在。
7. 直接从目标仓库读取 `.cursor/automations/benny/skills/setup-benny/SKILL.md`，按其中的说明执行。

请把以下条目合并到目标仓库的 `.cursor/settings.json` 中。

```json
{
	"plugins": {
		"pstack": { "enabled": true }
	}
}
```

保留所有无关的设置和插件。如果现有文件使用 JSONC，保留注释并确保 JSONC 语法有效。

请在全新的上下文窗口中启动一个以目标仓库为根目录的新智能体来验证。确认能在项目作用域内解析 pstack 的 `why`、`tdd`、`unslop` 和 Benny 使用的原则类技能。从当前会话或用户级安装中加载的技能不算。

如果项目作用域的插件不可用，或者任何共享依赖无法解析，停止并解释失败原因。不要把 `.cursor/automations/benny/skills/` 加入插件清单，也不要指望其中的文件会出现在斜杠技能列表中。

提醒我，在启用任一自动化任务之前，必须提交 `.cursor/settings.json`、`.cursor/automations/benny/` 和所有被引用且不含密钥的配置。除非我明确要求，否则不要创建或更新自动化任务。

初次创建时，使用内置的 `/automate` 两次，一次用于分诊，一次用于复现与修复。完成第一项自动化任务的草稿审核、批准、就绪检查并移交至 Automations 编辑器后，才能开始第二项。

将这些需求和填好的配置用自己的话写入各份草稿。分诊提示词必须要求读取并遵循 `.cursor/automations/benny/skills/triage-issue-reports/SKILL.md`。复现提示词必须要求读取并遵循 `.cursor/automations/benny/skills/reproduce-and-fix-issues/SKILL.md`。只有在 `/automate` 确认这些文件已提交到运行自动化任务的仓库后，才能使用这些仓库相对路径。

如果已有自动化任务，不要用 `/automate` 查看或更新。验证配置后，使用复制过来的设置文件中的简明字段清单，让我在各自的编辑器里直接编辑。不要重复创建。
