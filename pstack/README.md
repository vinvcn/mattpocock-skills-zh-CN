# pstack 工程技能集（简体中文版）

[Lauren Tan（poteto）](https://x.com/poteto) 在 Cursor 日常使用的 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 的第三方简体中文译本。用一句话描述目标和验收条件，[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 会从 22 份操作手册中选出合适的流程，按需调用技能，并用可复查的证据说明做到了什么。

例如，在 Cursor 中选中 [`/poteto-mode`](./skills/poteto-mode/SKILL.md)，再输入下面这段话。

> 聊天列表静止时，每隔 750 毫秒会自己滚一下。先复现，再修复。用同样的操作验证，给我看修复前后的结果。

第一次用，可以从[十章使用指南](./docs/guide/README.md)开始。只想弄懂一段代码，用 [`/how`](./skills/how/SKILL.md)。要追溯当初的设计决定，用 [`/why`](./skills/why/SKILL.md)。不知道选哪个，问 [`/poteto-help`](./skills/poteto-help/SKILL.md)。

## 30 秒安装

从本仓库根目录执行下面的命令。获取源码时使用 `git clone https://github.com/vinvcn/mattpocock-skills-zh-CN.git`。已经有本地副本时，直接进入仓库根目录即可。

**Cursor 本地插件**

```sh
target="$HOME/.cursor/plugins/local/pstack"
mkdir -p "$HOME/.cursor/plugins/local"
mkdir "$target" && git archive HEAD:pstack | tar -x -C "$target"
```

重载 Cursor 窗口，运行 [`/setup-pstack`](./skills/setup-pstack/SKILL.md) 选择推理预算和模型。命令只在新建的目录里展开已提交的文件。若该目录已存在，先核对已有版本。安装方式见 [Cursor 本地插件说明](https://cursor.com/docs/plugins#test-plugins-locally)。

**DeepSeek Harness（dsh）**

```sh
(cd pstack/dsh-plugin && npm ci && npm pack)
version=$(node -p "require('./pstack/dsh-plugin/package.json').version")
dsh plugin --profile web add "$PWD/pstack/dsh-plugin/vinvcn-dsh-pstack-zh-${version}.tgz"
```

启动 `dsh web`，输入 `/zh-pstack-poteto-help`。这个包使用独立前缀，能与 Matt 中文版共存。安装检查和平台限制见 [dsh 插件说明](./dsh-plugin/README.md)与[适配说明](./docs/harness/dsh.md)。

<details>
<summary><strong>Claude Code 与其他支持 Agent Skills 的工具</strong></summary>

在 Claude Code 中从本地加载中文插件。每次会话首次使用前，让智能体先读[适配说明](./docs/harness/claude-code.md)，再输入 `/pstack:setup-pstack` 或 `/pstack:poteto-mode`。

```sh
claude --plugin-dir "$PWD/pstack"
```

也可以只安装技能文件。先列出技能，再按需选择。

```sh
npx skills@latest add ./pstack/skills --list
npx skills@latest add ./pstack/skills
```

单独安装技能不会带上插件根目录的 `agents/` 和 `docs/`。依赖同级技能文件的流程需要一起安装相关技能。已有 Matt 中文版时，留意同名的 [`/teach`](./skills/teach/SKILL.md) 和 [`/tdd`](./skills/tdd/SKILL.md)，避免覆盖。

</details>

## 关于这个中文版

本目录独立维护 [cursor/plugins 的 pstack 子目录](https://github.com/cursor/plugins/tree/af458a9b16b38f5777f6961c27cd628910380dfa/pstack)，对应上游 `0.15.51`。顶层 Matt 插件的安装命令、技能清单和版本保持不变。具体来源、同步范围和检查结果见[同步记录](./SYNC.md)。

翻译由 Codex 按本仓库的 [`translate-skill` 规则](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/.skills/translate-skill/SKILL.md)完成，采用 **skill-guided content localization**。只按内容刷新，保留上游署名、目录布局和 [MIT 许可](./LICENSE)（[非官方中文译本](./LICENSE.zh-CN.md)）。标题、使用说明、技能描述和面向智能体的指令使用简体中文。命令、代码块、行内代码、路径、链接目标、配置键、模型标识和行为关键标签保持原样。下文代码块中的英文提示词也按原文保留，实际使用时可用中文描述需求。

- [领域术语表](./GLOSSARY.md)解释各个概念如何配合。[翻译术语表](./TRANSLATION-GLOSSARY.md)记录中英对照和保留原文的场合。
- [技能索引](#技能索引)覆盖 60 个主技能，包括 [24 条原则](#工程原则)。Benny 的 3 个技能只用于[自动化](#自动化)。
- 校验覆盖文件完整性、调用设置、代码片段、脚本权限、相对链接、操作手册和技能索引。dsh 插件另做打包与加载验证。

## 贡献软件工程 Skills

遇到不好懂的译文，请在[本仓库](https://github.com/vinvcn/mattpocock-skills-zh-CN/issues)提供文件路径、原文和使用场景。新增术语先按[贡献指南](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/CONTRIBUTING.md)提出建议。修改技能时保留原有的触发条件、停止条件和验证要求。功能改进也可以向[上游](https://github.com/cursor/plugins)提出。

## 原版 README 翻译

我是 [poteto](https://x.com/poteto)。我没当过总裁或 CEO，但在 Meta、Netflix 和 Cursor 都维护过几百万行规模的代码。我也是 React 核心团队的成员，参与开发和维护 React Compiler。

越来越多人觉得 AI 写了太多粗制滥造的代码。我也这么看。我可不想把烂代码的产量提高到二十人团队的水平。只求产量，质量跟不上，对我没什么意义。想跑得快，先把问题吃透。

**我的做法就是 pstack。** 这是我每天在 Cursor 用来交付高质量代码的那套技能。它能让 Cursor 像一支真正的工程团队那样工作。我希望代码越少越好，同时质量更高。

**有了 pstack，我敢放心并行。** 先跟一个智能体深入做完一件事，确认它能写出好代码，而且结果经得起检验，才有把握让多个智能体一起干。用 `poteto-mode` 启动多个智能体，让它们都遵守严谨的工程原则。

**Cursor 让你用上不同模型的长处。** 每个前沿模型各有优缺点。pstack 可以配合任意模型使用。我的许多技能本来就会在同一个工作流中使用多个模型，发挥各自的优势。

欢迎 fork、改进，把它变成你自己的一套工具。也欢迎提交 PR！

### 安装

> 以下命令来自原版，安装上游英文插件。要使用简体中文版，请看[30 秒安装](#30-秒安装)。

```bash
/add-plugin pstack
```

在 Claude Code 中运行以下命令。

```bash
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

Claude Code 默认关闭第三方插件市场的自动更新，因此 pstack 会停留在安装时的版本。要开启自动更新，运行 `/plugin`，打开 **marketplaces** 选项卡，选中 `cursor-plugins`，再选择 **enable auto-update**。只想手动更新一次，运行 `claude plugin update pstack@cursor-plugins`。

Claude Code 会给插件命令和智能体加前缀，例如 `/poteto-mode` 在这里写成 `/pstack:poteto-mode`。其他 Cursor 名称的对应关系见 [Claude Code 适配说明](./docs/harness/claude-code.md)。在 Claude Code 中，`/pstack:setup-pstack` 会把模型选择写入 `~/.claude/rules/pstack-models.md`。某个步骤依赖 Bugbot 或 Automations 等 Cursor 独有的功能时，会跳过并用一行解释原因。

上游的 Claude Code 插件安装自仓库根目录 [`harness/pstack/`](https://github.com/cursor/plugins/tree/main/harness/pstack) 下生成的 pstack 副本，其中也包括这份 README 和使用指南。修改上游 pstack 后，要在上游仓库根目录运行 `node scripts/generate-pstack-harness-trees.mjs`，并一并提交结果。生成的副本没有及时更新，CI 就会失败。

### 快速上手

只要两步。

1. 运行 [`/setup-pstack`](./skills/setup-pstack/SKILL.md)，选择推理预算和想用的模型。
2. 凡是需要严谨处理的任务，用 [`/poteto-mode`](./skills/poteto-mode/SKILL.md)。

刚接触 pstack？[使用指南](./docs/guide/README.md)会带你做完第一个真实任务，从设置、编写提示词，到验证结果、让任务整夜运行。遇到困难或拿不准用哪个技能，问 [`/poteto-help`](./skills/poteto-help/SKILL.md)。

其余技能只在特定场合用到，模式技能会按需调用。默认情况下，委派的编码任务（功能、重构、缺陷修复、性能、爬山优化）、写作和判断都交给推理级别为 xhigh 的 Opus 5.5，各角色的推理级别都不超过 xhigh。除了评审小组，只有你明确点名，或 Opus 5.5 按同一份任务说明连续失败两次，才会用 Fable 5.2。默认评审小组由 Fable 5.2、Opus 5.5 和 Gemini 4 Neon 组成。用 [`/setup-pstack`](./skills/setup-pstack/SKILL.md) 可以逐项调整。

### 使用方法

在任务开始时使用 [`/poteto-mode`](./skills/poteto-mode/SKILL.md)。它读完你的请求，选择操作手册，再按步骤调用其他技能。

先从 `/` 菜单选中 `/poteto-mode`，再输入任务，让 Cursor 把该技能附到消息上。

#### 直接用 [`/poteto-mode`](./skills/poteto-mode/SKILL.md)

这是最常用的入口。每当需要智能体严谨地完成工程任务时，我就用它。它有 22 份操作手册。

```
/poteto-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro
first, then fix and verify.
```

```
/poteto-mode i'm going to bed. land the stack even if ci flakes. i want everything merged by
morning.
```

<details>
<summary>查看全部 22 份操作手册</summary>

| 操作手册 | 适用场景 |
|---|---|
| [investigation](./skills/poteto-mode/playbooks/investigation.md) | 只读调查，例如 X 怎么运作、Y 为什么这样设计、结论有没有把握。 |
| [bug fix](./skills/poteto-mode/playbooks/bug-fix.md) | 复现缺陷、定位根因，用运行时证据验证修复。 |
| [perf](./skills/poteto-mode/playbooks/perf-issue.md) | 追踪已测出的性能问题，并对照基线改进。 |
| [hillclimb](./skills/poteto-mode/playbooks/hillclimb.md) | 围绕一个目标反复优化单项指标。逐轮提出假设、测量前后差异，每项确认有效的改进各提交一次。 |
| [runtime forensics](./skills/poteto-mode/playbooks/runtime-forensics.md) | 通过运行时采集的数据诊断内存泄漏、空闲时 CPU 空转、卡顿等现场症状。 |
| [trace forensics](./skills/poteto-mode/playbooks/trace-forensics.md) | 分析已采集的性能资料，如 cpuprofile、trace、spindump 或堆快照。 |
| [feature](./skills/poteto-mode/playbooks/feature.md) | 先给数据结构命名，再据此新增或改变行为。 |
| [refactoring](./skills/poteto-mode/playbooks/refactoring.md) | 调整结构，保持对外行为不变。 |
| [prototype](./skills/poteto-mode/playbooks/prototype.md) | 用做完即弃的原型低成本地做设计或行为决策，或通过观察在几种猜想间作出选择。 |
| [visual parity](./skills/poteto-mode/playbooks/visual-parity.md) | 让两套实现的界面逐像素一致。 |
| [authoring a skill](./skills/poteto-mode/playbooks/authoring-a-skill.md) | 编写或修改 SKILL.md。 |
| [eval](./skills/poteto-mode/playbooks/eval.md) | 通过盲测检查技能或提示词变更如何影响智能体行为。 |
| [babysit](./skills/poteto-mode/playbooks/babysit.md) | 处理冲突、评审讨论和 CI，让一个 PR 或整组 PR 达到可合并状态。 |
| [shipping](./skills/poteto-mode/playbooks/shipping.md) | 独立验证检查已通过的 PR 栈，从底部向上合并连续通过验证的部分。默认走 GitHub，也可在 origin 可用时使用它。 |
| [autonomous run](./skills/poteto-mode/playbooks/autonomous-run.md) | 持续推进长任务，直到完成。 |
| [autopilot-full](./skills/poteto-mode/playbooks/autopilot-full.md) | 每个独立 PR 由一名负责人跟进到合并。代码就绪时由多个智能体检查最新提交，之后每次修改补丁都重新检查。 |
| [autopilot-stack](./skills/poteto-mode/playbooks/autopilot-stack.md) | 执行 autopilot-full 的构建和验证步骤，把评审与合并留给操作者。只在确有依赖的 PR 之上叠加新 PR。 |
| [session pickup](./skills/poteto-mode/playbooks/session-pickup.md) | 恢复或接手上一个智能体尚未做完的工作。 |
| [pause safely](./skills/poteto-mode/playbooks/pause-safely.md) | 妥善暂停未完成的工作，方便之后恢复。 |
| [multi-phase plan](./skills/poteto-mode/playbooks/multi-phase-plan.md) | 规划跨阶段或涉及多个堆叠 PR 的工作。 |
| [worktree cleanup](./skills/poteto-mode/playbooks/worktree-cleanup.md) | 通过安全检查后，清理已合并或废弃的工作树和闲置的 iOS 模拟器，释放磁盘空间。 |
| [opening a pr](./skills/poteto-mode/playbooks/opening-a-pr.md) | 把小而有序的提交整理成可评审的 PR，标题遵循 Conventional Commits，正文写成简报。其他操作手册都在收尾时用到它。 |

</details>

调用后，它会依次完成以下工作。

1. 为任务匹配一份[操作手册](./skills/poteto-mode/playbooks/)，创建待办清单，原样抄入手册步骤，排在清单最前面。
2. 执行到相应步骤时，调用其他技能。
3. 分别从使用者和维护者关心的事情出发，写出没有 AI 套话的回复。

完整规则和操作手册见 [`skills/poteto-mode/SKILL.md`](./skills/poteto-mode/SKILL.md)。

要让 [`/poteto-mode`](./skills/poteto-mode/SKILL.md) 在多轮对话中持续生效，从 `/` 菜单选中它，按 Option+Enter（Mac）或 Alt+Enter（Windows）。这会启用 Cursor 智能体窗口和 CLI 支持的[自定义模式](https://cursor.com/docs/skills#using-a-skill-as-a-custom-mode)。在退出模式前，每一轮都会保留这份上下文。单按 Enter 则只对当前消息生效。

[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 很适合搭配 Cursor 的 `/loop` 命令。即便连续运行数小时，Cursor 也能保持同样的严谨程度。

### 技能索引

[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 会在需要时替你运行其中大多数技能（`why`、`architect`、`arena`、`swarm`、`interrogate`、`unslop`、`no-comments`、`technical-writing`、`tdd` 和各条原则）。想直接用某个技能时，可以查下表。

```
/how do we cancel runs? do we have an n+1 when we look up every run to cancel?
```

```
/interrogate review this pr.
```

#### User-invoked

需要用户显式调用。下面列出 35 个常用技能，另有 [24 条工程原则](#工程原则)。

<details>
<summary>查看 35 个技能及使用场景</summary>

| 技能 | 什么时候用 |
|---|---|
| [`/poteto-mode`](./skills/poteto-mode/SKILL.md) | 大多数有一定难度的任务都可以从这里开始。 |
| [`/poteto-help`](./skills/poteto-help/SKILL.md) | 刚接触 pstack，或拿不准用哪个技能、操作手册或原则时，先讲清目标。它会回答相关部分，并给你一段可直接输入的提示词。只有输入 `/poteto-help` 才会启动。 |
| [`/in-your-own-words`](./skills/in-your-own-words/SKILL.md) | 开工前让智能体用自己的话复述你的目标和要解决的问题。只在输入 `/in-your-own-words` 时启动。 |
| [`/sharpen`](./skills/sharpen/SKILL.md) | 发出提示词前，先想深一层。看看专业人士还会做什么、从哪些原始材料入手、用什么方法和工具、如何独立核验。改写后的提示词要求智能体用原型试出能用实验决定的方案，把产品和偏好选择留给你。只改写，不执行。用 `/sharpen` 调用。 |
| [`/reframe`](./skills/reframe/SKILL.md) | 不知道手头的东西该叫什么，很难讲清要做什么。它从你的文件和原话出发，必要时列出两三个可能的问题、区分信号及最可能的一项。再按对实现的影响列出 8 至 12 个专业术语，逐个对应原描述和查证过链接的真实项目。还会借鉴 2 至 3 个相邻领域的术语，说明类比在哪里失效，最后用新词改写描述。用 `/reframe` 调用。 |
| [`/how`](./skills/how/SKILL.md) | 逐步了解一个子系统怎样运作。 |
| [`/why`](./skills/why/SKILL.md) | 追溯设计原因。查阅最初引入这项设计及之后每次变更的提交和 PR 讨论，线索不足时再查其他来源。引用作者的记录，标明自己的推断和记录没有回答的问题。 |
| [`/recall`](./skills/recall/SKILL.md) | 开始或恢复工作前，从你自己的聊天历史和共享记录中还原近期背景，整理成简明的现状说明。 |
| [`/ketchup`](./skills/ketchup/SKILL.md) | 用平实的文字和小图说明自你上次发言后，本次聊天里发生了什么。列全所有等你决定的事项，让你只读回复就能做决定，哪怕回复会变长。 |
| [`/ketchup-video`](./skills/ketchup-video/SKILL.md) | 把 `/ketchup` 的进展回顾做成带字幕的幻灯片短视频，在下方用文字列出待决定事项。 |
| [`/blast-radius`](./skills/blast-radius/SKILL.md) | 看似很小的改动还可能破坏什么？运行真实代码，验证它能安全上线所依赖的关键事实。 |
| [`/architect`](./skills/architect/SKILL.md) | 写跨越函数边界的代码前，先定好调用方式、类型和模块结构。 |
| [`/arena`](./skills/arena/SKILL.md) | 让 N 个执行者并行试做同一件事，再取各自的长处。 |
| [`/swarm`](./skills/swarm/SKILL.md) | 让 N 个执行者并行处理不同部分或竞赛任务，最后汇总成一份报告。 |
| [`/interrogate`](./skills/interrogate/SKILL.md) | 让不同模型从多个角度检验一份 diff，只留下实际运行能证实的问题。 |
| [`/automate-me`](./skills/automate-me/SKILL.md) | 根据你过去实际工作的方式，起草个人 `-mode` 技能。 |
| [`/make-bot-ui`](./skills/make-bot-ui/SKILL.md) | 制作页面或仪表盘，点击按钮即可通过 webhook 唤醒 Grok Bot。包含发送密钥的交接和 Tailscale 设置。 |
| [`/reflect`](./skills/reflect/SKILL.md) | 长任务完成后，把可复用的做法整理成对已有技能的修改。 |
| [`/correct`](./skills/correct/SKILL.md) | 同样的错误反复需要你纠正时，从历史记录归纳错误类型，尽量在更上层消除。依次考虑架构、类型、静态检查和 CI、测试，最后才写文档。维护一张规则与执行机制对照表。 |
| [`/no-prose`](./skills/no-prose/SKILL.md) | 精简给智能体看的 Markdown。盘点文档、规则和技能，用代码、类型、静态检查或测试落实可强制执行的规则，清掉多余文字，再用盲法消融实验筛选剩余内容。 |
| [`/teach`](./skills/teach/SKILL.md) | 真正弄懂一次改动或一个子系统。把 how 和 why 的结果串成通俗的讲解，用一张张图逐步说明。 |
| [`/tdd`](./skills/tdd/SKILL.md) | 修复缺陷时有低成本的本地测试途径，先写出失败的测试，再动手修复。 |
| [`/benchmark-checklist`](./skills/benchmark-checklist/SKILL.md) | 做完基准测试，测到提速或回退时，先核对瓶颈、调优、错误、重复测量和端到端影响，再汇报或据此行动。 |
| [`/no-comments`](./skills/no-comments/SKILL.md) | 评审前清理注释。启动 Comment Sicko，修复采纳的问题，为注释里的约束提出可执行方案。 |
| [`/typescript-best-practices`](./skills/typescript-best-practices/SKILL.md) | 阅读或修改 TypeScript 时，把类型系统纪律落实到具体语法。 |
| [`/figure-it-out`](./skills/figure-it-out/SKILL.md) | 没有合适的内置操作手册时，为任务设计一套严谨、可核查的流程。 |
| [`/show-me-your-work`](./skills/show-me-your-work/SKILL.md) | 保留可供评审的决策记录，写入可随代码提交的 TSV 文件。 |
| [`/create-verification-skill`](./skills/create-verification-skill/SKILL.md) | 项目还没有通过脚本验证应用行为的办法时，生成带功能地图的项目专用验证技能，适用于各种语言和平台。 |
| [`/maintain-verification-skill`](./skills/maintain-verification-skill/SKILL.md) | 验证技能的功能地图与应用不再一致时，先查源码，再实测一轮。最多提交一个 PR，只收录有证据的修正。 |
| [`/create-formal-verification-skill`](./skills/create-formal-verification-skill/SKILL.md) | 当测试覆盖不到竞态、重试、状态机、解析器或不安全代码的出错情形时，用合适的工具验证一条性质，再生成项目专用技能，让每次变更都能复查。 |
| [`/maintain-formal-verification-skill`](./skills/maintain-formal-verification-skill/SKILL.md) | 形式化验证所覆盖的代码发生变化后，同步更新模型、验证工具或性质，重跑并区分哪些失败来自验证与代码脱节，哪些是真正的代码缺陷。 |
| [`/statechart`](./skills/statechart/SKILL.md) | 让负责行为或证明的人直接看懂结果。检查 TLA+ 模型或 Lean 4 证明，绘制 Mermaid 图，标出每处违反规则或尚未证明的地方，给出到达各处的最短路径。 |
| [`/unslop`](./skills/unslop/SKILL.md) | 润色文字，去掉常见的 AI 写作痕迹。 |
| [`/bro`](./skills/bro/SKILL.md) | 去掉行话，用平实的语言重新解释上一条消息。 |
| [`/technical-writing`](./skills/technical-writing/SKILL.md) | 撰写文档、RFC、README、PR 描述和提交信息时，分层使用 Diátaxis、Google 开发者风格、STE 和 Global English 规范。 |

</details>

#### Model-invoked

用户可以直接调用，模型也可以在任务匹配时使用。

| 技能 | 什么时候用 |
|---|---|
| [`/setup-pstack`](./skills/setup-pstack/SKILL.md) | 选择 pstack 每个角色使用的模型。它会检测可用模型并写入配置规则。 |

#### 示例

我通常在任务开始时输入 [`/poteto-mode`](./skills/poteto-mode/SKILL.md)，让它选择操作手册。执行到相应步骤时，它会调用其他技能。有几个技能我也会直接用。

<details>
<summary>查看全部示例</summary>

```
bug fix:           /poteto-mode this pr has a subtle bug where the scroll drifts every 750ms even
                   when idle. repro first, then fix and verify.
perf:              /poteto-mode a big list takes a second or two to load even though we virtualize.
                   run a cpu trace and tell me why.
feature:           /poteto-mode build a small feature behind a feature flag. verify it really works.
prototype:         /poteto-mode build two prototypes of the markdown renderer so we can compare.
                   spawn an agent for each.
multi-phase:       /poteto-mode open source these skills as a plugin. nothing internal leaks, work
                   in a temp dir, show me the dependency graph first.
overnight run:     /poteto-mode i'm going to bed. land the stack even if ci flakes. i want
                   everything merged by morning.
babysit:           /poteto-mode check on pr 123. anything outstanding?
visual parity:     /poteto-mode the row spacing is too tall when this flag is on. the second image
                   is correct. repro and fix until it matches.
figure it out:     /poteto-mode i'm stepping away. migrate every caller from the synchronous store
                   to the new async one, keeping behavior identical. i want to trust it was done
                   right when i'm back.
how:               /how do we cancel runs? do we have an n+1 when we look up every run to cancel?
why:               /why is this feature flag not on yet?
architect:         design this instrumentation to be high signal with no false positives. /architect
                   this first.
arena:             /arena take my prompt to the arena verbatim. i want to compare their proposals
                   with yours.
swarm:             /swarm check every package under packages/ against its check.sh. one worker per
                   package. one report.
interrogate:       /interrogate review this pr.
tdd:               /tdd implement
unslop:            can we unslop and tighten the new changes?
reflect:           /reflect that took too long. capture what we learned so the next run doesn't
                   repeat it.
correct:           /correct
no-prose:          /no-prose
show-me-your-work: /show-me-your-work keep a decision trail i can review when i'm back.
automate-me:       /automate-me
help:              /poteto-help which skill should i use to review this branch?
```

</details>

### `poteto-agent` 和 Comment Sicko 子智能体

[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 在收到命令的对话中运行。由这个对话负责操作手册、待办清单和每一次子智能体派发。

pstack 还提供 [`subagent_type: "poteto-agent"`](./agents/poteto-agent.md)，运行中委派任务时用它来启动子智能体。它动手前会完整阅读 `poteto-mode`，包括其中的原则索引。换成 `generalPurpose` 会跳过这一步，执行过程容易偏离要求。不要让 `poteto-agent` 负责执行操作手册本身。

[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 和 [`subagent_type: "poteto-agent"`](./agents/poteto-agent.md) 共用同一套封装。

另一个子智能体 [Comment Sicko](./agents/comment-sicko.md) 只读评审代码注释，类型为 `subagent_type: "comment-sicko"`。通常通过 [`/no-comments`](./skills/no-comments/SKILL.md) 使用它。

### 工程原则

每条原则都是一个简短的 **User-invoked** 技能，共 24 个。`poteto-mode` 在正文里列出这些原则，任务开始时会读一遍索引。每条原则还有独立文件，方便其他技能按名称引用，也方便从索引跳到完整规则。

<details>
<summary>查看全部 24 条原则</summary>

| 原则 | 分组 | 规则 |
|---|---|---|
| [laziness-protocol](./skills/principle-laziness-protocol/SKILL.md) | 基础 | 优先考虑删除，用解决问题所需的最小改动完成任务。 |
| [foundational-thinking](./skills/principle-foundational-thinking/SKILL.md) | 基础 | 写逻辑前先确定核心类型和数据结构、基础搭建与功能开发的先后顺序，以及并发执行者共享的内容。数据结构选对了，后续代码也就容易写了。 |
| [redesign-from-first-principles](./skills/principle-redesign-from-first-principles/SKILL.md) | 基础 | 把新需求当作第一天就存在的基本前提，重新设计，避免事后硬加。 |
| [attack-the-premise](./skills/principle-attack-the-premise/SKILL.md) | 基础 | 基于同一前提的两种或更多修复都没通过同一项检查时，先写下这个前提并直接检验，再考虑下一种修复。 |
| [subtract-before-you-add](./skills/principle-subtract-before-you-add/SKILL.md) | 基础 | 先移除无用内容、重复的校验逻辑和残留的占位引用，在更简单的基础上继续开发。 |
| [minimize-reader-load](./skills/principle-minimize-reader-load/SKILL.md) | 基础 | 数一数从问题到答案隔了几层，读者还得在脑中记住多少隐含状态。合并只有一处调用的包装层，缩小可变状态的作用范围。 |
| [outcome-oriented-execution](./skills/principle-outcome-oriented-execution/SKILL.md) | 基础 | 重写或迁移已有明确阶段边界时，直接朝目标架构推进。避免为了维持平滑的中间状态而写注定要删的兼容代码。 |
| [experience-first](./skills/principle-experience-first/SKILL.md) | 基础 | 优先考虑用户体验。即使少做几个功能，也要把交付的功能打磨好。 |
| [exhaust-the-design-space](./skills/principle-exhaust-the-design-space/SKILL.md) | 基础 | 先做 2 至 3 个相互竞争的原型，并排比较后再决定。 |
| [build-the-lever](./skills/principle-build-the-lever/SKILL.md) | 基础 | 编辑、迁移、分析、检查等工作只要有一定复杂度，哪怕不涉及批处理，也值得制作能执行或验证它的工具。可以是代码转换工具、脚本、生成器，或供子智能体遵循的技能。评审者能用它重跑。 |
| [model-the-domain](./skills/principle-model-the-domain/SKILL.md) | 架构 | 用结构表达领域概念，避免把规则散落在各处条件判断里。 |
| [boundary-discipline](./skills/principle-boundary-discipline/SKILL.md) | 架构 | 在系统边界集中检查输入，例如 CLI、配置、网络和外部 API。信任内部类型，把业务逻辑放进纯函数。 |
| [type-system-discipline](./skills/principle-type-system-discipline/SKILL.md) | 架构 | 让非法状态无法表示，为有业务含义的基础类型加上类型标记，在边界解析外部数据，穷尽所有变体，从权威 schema 推导类型。 |
| [make-operations-idempotent](./skills/principle-make-operations-idempotent/SKILL.md) | 架构 | 即使此前的运行只完成了一部分，再次运行也能达到相同的最终状态。 |
| [migrate-callers-then-delete-legacy-apis](./skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | 架构 | 同一批改动里迁移调用方并删除旧 API，避免留下兼容层。 |
| [separate-before-serializing-shared-state](./skills/principle-separate-before-serializing-shared-state/SKILL.md) | 架构 | 先设法消除共享。只有确实必须由唯一写入方操作共享状态时，才从结构上保证串行执行。 |
| [prove-it-works](./skills/principle-prove-it-works/SKILL.md) | 验证 | 完成任务后、宣布完成前，直接检查真实产物。运行功能，读取实际值，检查 diff。代理指标、自述或“编译通过”都不足以证明结果。 |
| [fix-root-causes](./skills/principle-fix-root-causes/SKILL.md) | 验证 | 从每个症状追到系统最先出错的地方，在那里修复。只有被处理的状态本来就合理时，增加保护条件才算修复。 |
| [sequence-verifiable-units](./skills/principle-sequence-verifiable-units/SKILL.md) | 验证 | 批量修改、迁移、重复操作，以及安排提交和 PR 顺序时，拆成每步结束都能独立验证的小单元。验证后再做下一步，按评审者能逐步核实的顺序交付。 |
| [test-behavior-not-implementation](./skills/principle-test-behavior-not-implementation/SKILL.md) | 验证 | 无论新增、修改还是保留测试，都要断言使用者能观察到的行为。行为坏了测试就失败，只有内部实现变化时仍应通过。 |
| [explain-the-number](./skills/principle-explain-the-number/SKILL.md) | 验证 | 相信、汇报或使用提速、回退、吞吐量、延迟或评测结果前，先找出限制因素，排除测到了其他工作的可能。 |
| [guard-the-context-window](./skills/principle-guard-the-context-window/SKILL.md) | 委派 | 大量材料交给子智能体处理，主线程只留摘要。 |
| [never-block-on-the-human](./skills/principle-never-block-on-the-human/SKILL.md) | 委派 | 可逆的事先推进，拿出结果让用户纠偏。不可逆的操作留给用户确认。 |
| [encode-lessons-in-structure](./skills/principle-encode-lessons-in-structure/SKILL.md) | 改进流程 | 把规则落实为静态检查、元数据开关、运行时检查或脚本，减少额外说明。 |

</details>

### 哪些功能需要另外安装

`poteto-mode` 提到的几个工具由其他插件或 Cursor 提供。

- `/deslop` 命令和 `deslop` 技能随 `cursor-team-kit` 插件提供。
- `control-cli`（适用于 CLI 和 TUI）及 `control-ui`（适用于浏览器、Electron 和网页）也随 `cursor-team-kit` 提供。
- `/create-skill` 是 Cursor 的内置命令。Cursor 还提供内置的 `/autopilot` 来跟踪 PR。在 `poteto-mode` 中，查询 PR 状态时使用[跟进 PR 的操作手册](./skills/poteto-mode/playbooks/babysit.md)。

需要完整工具集时，把 `cursor-team-kit` 和 pstack 一起安装。

### 为什么没有专门做计划的技能？

Cursor 已经有很好用的计划模式，和 pstack 配合得很好。我个人不太信赖事先制订计划的做法。我觉得代码是最好的规格说明。如果你确实想做计划，[`/poteto-mode`](./skills/poteto-mode/SKILL.md) 也能处理，只是默认不会先做计划。

### 让它适合你

`poteto-mode` 体现了我的习惯。你可能有自己的偏好。

输入 [`/automate-me`](./skills/automate-me/SKILL.md)。它会分析你近期的会话记录，根据实际做法起草一个 `<your-name>-mode` 技能，底层仍由 pstack 分派任务。你可以保留 pstack 这套基础工具，在 `poteto-mode` 旁边加上自己的入口。

模型也能配置。输入 [`/setup-pstack`](./skills/setup-pstack/SKILL.md)。它会检测你能用的模型，写入一条简短且始终生效的规则，把编码、判断和评审小组等角色分别分配给模型。每个技能都会读取规则，找不到时使用默认值。只需要改你想改的部分。

默认值更新后，旧规则仍会固定使用原来的模型，直到你再次运行 `/setup-pstack`。它会替换能识别出来的旧默认值，保留其他与默认值不同的角色配置。要解除无法识别的固定设置，先删掉对应角色那一行，或删除规则文件。

### 自动化

pstack 还附带一套默认不启用的 [Benny 自动化包](./automations/benny/)。Benny 先给 Slack 中的问题报告分诊，再复现和修复已确认的缺陷，提供真实界面上的证据。这些文件不注册为斜杠命令。

要配置 Benny，让 Cursor 阅读 [`FOR_AGENTS.md`](./automations/benny/FOR_AGENTS.md)。设置流程会把自动化包复制到目标仓库的 `.cursor/automations/benny/`，在该仓库启用 pstack 以共享技能，并将用户配置保存在复制的目录之外。Benny 依赖 Cursor Automations，只能在 Cursor 中运行。

### 许可证

[MIT](./LICENSE)
