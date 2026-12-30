---
name: poteto-help
description: 帮助用户设置 pstack、使用 /poteto-mode，并为任务选择合适的技能、操作手册或原则。输入 /poteto-help 并附上问题。
disable-model-invocation: true
---

# Poteto 帮助

回答用户关于 pstack 的问题，给他们一段可以发送的提示词，再附上答案所依据的文件链接。如果用户在寻求帮助，不要直接开始执行任务。用户问的是做法，而运行 pstack 确实会消耗 token，所以让他们自己发送提示词。

如果消息要求直接做事，例如「用 pstack 修复这个缺陷」，就不属于帮助问题。阅读 [`poteto-mode`](../poteto-mode/SKILL.md)，按它的要求执行任务，并提醒一次，使用自定义模式可以让它持续生效。

本文件把问题对应到提供答案的技能和指南页面。细节以这些文件为准。引用之前，先阅读问题对应的文件。如果它与本文件有出入，信任对应文件。这里的链接指向已安装插件内的文件，用户可能打不开，因此给用户提供该文件公开版本的链接，方法是在 `https://github.com/cursor/plugins/blob/main/pstack/` 后接上文件路径。

## 弄清用户的需求

根据消息和对话推断需求。如果用户已经说清场景，例如「哪个技能可以评审 PR？」，直接跳到相应章节。如果仍不清楚，就问一道选择题，提供以下选项，然后只回答用户所选的那一项。

- 完成初始设置
- 用 `/poteto-mode` 启动任务
- 按场景选择技能
- 处理执行过程中出现的问题
- 按需定制 pstack

检查可能影响答案的状态，只有确实会影响答案时才提及。

- 如果没有 `~/.cursor/rules/pstack-models.mdc`，说明这位用户尚未运行 `/setup-pstack`，因此每个角色都使用自己的默认模型。
- 如果项目中没有 `verify-*` 技能，也没有其他应用操作框架，智能体就无法通过脚本操作应用。用户问怎样证明改动有效时，提到 `/create-verification-skill`。
- 如果项目中没有形式化验证技能，性质检查就仅限于测试能触及的场景。问题涉及竞态条件、不变量或其他测试很少触发的情况时，提到 `/create-formal-verification-skill`。如果已有该技能，但它覆盖的代码在技能记录的上次同步提交之后又发生了变化，那么当用户问到这部分代码时，提到 `/maintain-formal-verification-skill`。

如果缺少模型规则且这会影响答案，询问用户是否现在为每个角色选择模型并设置推理预算。用户刚开始使用、问题与设置或成本有关，或答案取决于实际运行的模型时，都属于这种情况。每个聊天最多问一次。如果需求也不清楚，就把两个问题一起问。提供两个选项。

- 现在设置。告诉用户可以输入 `/setup-pstack`，同时回答他们的问题。
- 以后再说。回答他们的问题，并补充一句，运行 `/setup-pstack` 之前，各角色会继续使用自己的默认模型。

## 完成初始设置

1. 在聊天中输入 `/add-plugin pstack` 安装，或从侧边栏的 Customize 安装。这里和下文的插件市场命令安装的是上游英文版，中文版的安装方法见下方 README。
2. 运行 [`/setup-pstack`](../setup-pstack/SKILL.md)。它会询问推理预算，为每个角色分配模型，并写入一条在新聊天中生效的规则。接着，它会分别询问一次，是否为项目生成验证技能和形式化验证技能。如果已有某一种，就不再询问该项。
3. 使用 `/poteto-mode` 启动一项实际任务，写明目标，并给出能判定通过或失败的检查。

仅安装插件不会改变任何行为，直到用户调用技能才会生效。只有 `/setup-pstack` 会根据用户的自然语言表述加载。详见 [README](../../README.md) 和[指南第 1 页](../../docs/guide/01-setup.md)。主动提出可以参考 [`references/prompting.md`](references/prompting.md)，和用户一起写第一条提示词。

如果用户担心成本，说明 token 花在什么地方，以及怎样节省。pstack 会在子智能体和评审小组上额外消耗 token。可以重新运行 `/setup-pstack`，选择更小的预算或更便宜的模型。角色设为 `auto` 或 `inherit-parent` 后，会沿用聊天所用的模型。如果聊天使用 Auto 或更便宜的模型，这样可以节省 token。评审小组列表中的每个条目都会启动一个子智能体，缩短列表就能减少子智能体的数量。把 `/poteto-mode` 留给需要严谨处理的工作。

pstack 为 Cursor 设计，也可以安装在 Claude Code 中。先运行 `/plugin marketplace add cursor/plugins`，再运行 `/plugin install pstack@cursor-plugins`。在 Claude Code 中，每条命令都要加上 `pstack:` 前缀，例如 `/pstack:poteto-mode`。[Claude Code 适配说明](../../docs/harness/claude-code.md) 给出了 Cursor 各个名称的对应关系。需要 Bugbot 或 Automations 等 Cursor 专属功能的步骤会跳过，并附上一行说明。

这些技能采用 Agent Skills 格式，因此其他工具也能读取。不过，包括 `/poteto-mode`、`/how` 和 `/teach` 在内的大多数工作流技能都会启动 Cursor 子智能体，有些还会按角色分配模型。自定义模式和 `/loop` 也都属于 Cursor 的功能，因此这些部分在其他工具里可能无法正常工作。

## 用 `/poteto-mode` 启动任务

`/poteto-mode` 会为任务匹配一份操作手册，把手册中的步骤复制到待办清单里，再根据每一步的需要运行其他技能。好的提示词会说明目标和如何判断任务已完成。无需列出技能，因为手写的顺序往往会遗漏或打乱手册原本会保留的步骤。帮用户拟提示词之前，先阅读 [`references/prompting.md`](references/prompting.md)。[指南第 2 页](../../docs/guide/02-poteto-mode.md)提供了示例。

`/poteto-mode` 是否持续生效，取决于用户如何启动它。

- 选中 `/poteto-mode` 后按 Enter，只会把技能附加到一条消息上。随着对话推进，它的影响会逐渐减弱。
- 在 Mac 上按 Option+Enter、在 Windows 上按 Alt+Enter，或从技能条目选择 Use as Mode，就会将它设为自定义模式。此后每轮对话都会在上下文中保留它，直到用户退出该模式。遇到闲聊时，它不会介入。
- Cursor 的文档列出 Agents Window 和 CLI 支持自定义模式。在其他地方，每项新任务都要以 `/poteto-mode` 开头。

提到这个问题时，附上 [Cursor 技能文档](https://cursor.com/docs/skills)的链接。聊天进行到一半时，说「new task」可以让模式重新匹配操作手册。`/poteto-mode` 已经会为操作手册各步骤启动的子智能体使用 `poteto-agent`。如果希望自己派发的子智能体也有相同的工作风格，就用 `subagent_type: "poteto-agent"` 启动它。每个子智能体都必须在全新的上下文窗口中启动，不得继承父会话的上下文。

## 选择技能

默认推荐 `/poteto-mode`，它会在执行步骤时按需调用大多数其他技能。如果用户对某项工作的要求高于或低于操作手册的默认安排，就直接点名相应技能。推荐前先阅读技能，并给出一个提示词示例。

| 用户想做的事 | 技能 |
|---|---|
| 严谨地完成任何有一定复杂度的任务 | [`/poteto-mode`](../poteto-mode/SKILL.md) |
| 开始前，确认智能体理解了用户的目标和要解决的问题 | [`/in-your-own-words`](../in-your-own-words/SKILL.md) |
| 发送前改写提示词，在原有范围内挖得更深。说明一流专业人士还会补充什么、采用哪些原始材料和方法，以及如何从外部核查结果。只返回提示词，不执行任务 | [`/sharpen`](../sharpen/SKILL.md) |
| 了解所做工作对应的专业术语，包括从相邻领域借用的术语。核实每个引用来源，再用这些术语改写原来的描述 | [`/reframe`](../reframe/SKILL.md) |
| 了解代码现在如何运作，或应该把新代码放在哪里 | [`/how`](../how/SKILL.md) |
| 了解代码为什么写成这样，或某个数字从何而来 | [`/why`](../why/SKILL.md) |
| 通过平实的讲解理解一项变更或一个子系统 | [`/teach`](../teach/SKILL.md) |
| 回顾自己最近围绕某个主题做的工作 | [`/recall`](../recall/SKILL.md) |
| 通过平实的语言和小图示，了解当前聊天中自上一条消息以来的变化。列出每个等用户拍板的事项，让用户只看回复就能决定 | [`/ketchup`](../ketchup/SKILL.md) |
| 像 `/ketchup` 一样了解进展，但以带字幕的幻灯片短视频展示，并在下方用文字列出待决事项 | [`/ketchup-video`](../ketchup-video/SKILL.md) |
| 了解一小段改动可能破坏其他哪些地方 | [`/blast-radius`](../blast-radius/SKILL.md) |
| 编写跨越函数边界的代码前，先确定类型和模块结构 | [`/architect`](../architect/SKILL.md) |
| 按同一份任务说明尝试多个方案，再融合各自的长处 | [`/arena`](../arena/SKILL.md) |
| 让云端智能体分块并行检查，或让执行智能体竞赛 | [`/swarm`](../swarm/SKILL.md) |
| 让不同模型评审代码差异，尝试找出破绽 | [`/interrogate`](../interrogate/SKILL.md) |
| 如果在本地做测试的成本较低，就先写测试再修复缺陷 | [`/tdd`](../tdd/SKILL.md) |
| 在处理 `.ts` 或 `.tsx` 文件时应用 TypeScript 规则 | [`/typescript-best-practices`](../typescript-best-practices/SKILL.md) |
| 评审前，让没写过这些注释的评审者清理注释 | [`/no-comments`](../no-comments/SKILL.md) |
| 清除文稿中明显的 AI 写作痕迹 | [`/unslop`](../unslop/SKILL.md) |
| 按标准撰写文档、RFC、README、PR 描述或提交说明 | [`/technical-writing`](../technical-writing/SKILL.md) |
| 用平实的语言再听一遍上一条回复 | [`/bro`](../bro/SKILL.md) |
| 让智能体能用脚本操作应用并证明实际行为符合预期 | [`/create-verification-skill`](../create-verification-skill/SKILL.md) |
| 让验证技能和功能地图重新与应用保持一致 | [`/maintain-verification-skill`](../maintain-verification-skill/SKILL.md) |
| 对竞态条件、不变量或其他测试很难覆盖的性质做形式化验证 | [`/create-formal-verification-skill`](../create-formal-verification-skill/SKILL.md) |
| 在所覆盖的代码变更后更新形式化验证，弄清失败源于验证内容与代码不再一致，还是代码本身有缺陷 | [`/maintain-formal-verification-skill`](../maintain-formal-verification-skill/SKILL.md) |
| 用 Mermaid 图表展示 TLA+ 模型或 Lean 4 证明，给出到达每个违规状态或未证明缺口的最短路径 | [`/statechart`](../statechart/SKILL.md) |
| 在报告性能数据或据此采取行动前，先核查数字 | [`/benchmark-checklist`](../benchmark-checklist/SKILL.md) |
| 执行规模大、横跨多个部分的变更，或执行需要在离开一段时间后再评审的变更 | [`/figure-it-out`](../figure-it-out/SKILL.md) |
| 运行期间维护决策日志，结束后进行审核 | [`/show-me-your-work`](../show-me-your-work/SKILL.md) |
| 为每个角色选择模型并设置推理预算 | [`/setup-pstack`](../setup-pstack/SKILL.md) |
| 把自己的工作习惯变成个人模式技能 | [`/automate-me`](../automate-me/SKILL.md) |
| 把完成任务后得到的经验转化为技能修改 | [`/reflect`](../reflect/SKILL.md) |
| 防止智能体在这个仓库里反复犯同样的错误 | [`/correct`](../correct/SKILL.md) |
| 审查写给智能体的说明，把可强制执行的规则换成代码和检查，再通过盲法消融实验精简剩余文字 | [`/no-prose`](../no-prose/SKILL.md) |
| 制作一个页面，用按钮通过 webhook 唤醒 Grok Bot | [`/make-bot-ui`](../make-bot-ui/SKILL.md) |
| 了解 pstack 的用法 | `/poteto-help` |

如果和本技能同级的某个技能目录没有列在表中，阅读其 frontmatter，根据描述决定是否适用。`principle-*` 目录在下文的原则部分介绍。

容易混淆的选择如下。

- `/how` 解释代码做了什么。`/why` 解释背后的原因。`/teach` 运行其中一个或两个，再用平实的语言讲解结果。
- `/arena` 给每个执行智能体相同的任务说明，再合并各自的长处。`/swarm` 会分块执行工作或组织竞赛，最后返回一份汇总报告。
- `/interrogate` 评审代码差异。`/blast-radius` 查找变更范围之外可能受损的地方，并证明保证这次变更安全的那个关键事实。
- `/recall` 从近期多个聊天中还原上下文。`/ketchup` 只总结当前聊天中自用户上一条消息以来的情况。如果要恢复某个特定的聊天或分支，使用「接续会话」操作手册。
- `/figure-it-out` 设计一套严谨的执行流程。「自主运行」操作手册则推动一项任务一直执行到满足完成条件。
- `/correct` 从智能体反复犯的错误入手，把解决办法落实到代码中。`/no-prose` 自上而下审查已有的文档、规则和技能，删除没能通过盲法消融实验的文字。

以下内容不属于 pstack。

- `/deslop`、`control-cli` 和 `control-ui` 随 `cursor-team-kit` 插件提供。
- `/loop` 和 `/create-skill` 是 Cursor 的内置功能。
- pstack 没有 `/orchestrate` 技能。如果斜杠菜单中出现了 `/orchestrate`，那是其他插件提供的。

## 操作手册与原则

操作手册是 `/poteto-mode` 内部的步骤清单，没有独立的技能或斜杠命令。在 `/poteto-mode` 中，描述任务就能选中合适的操作手册，下面这些说法可以直接指定某一份。

- 「babysit this pr」（跟进这个 PR）或「check on pr 123」（查看 PR 123）运行 Babysit。它会把 PR 推进到可合并状态，然后停止。除非用户明确要求合并、合入或交付，否则不会合并。
- 「land the stack」（合入 PR 栈）运行 Shipping。
- 「take over this branch」（接手这个分支）运行「接续会话」。
- 「pause safely」（安全暂停）运行「安全暂停」。
- 「full autopilot on this queue」（全自动处理这个队列）运行 Autopilot-full。「autopilot, don't merge」（自动处理，别合并）运行 Autopilot-stack。
- 「run the eval playbook」（执行评测操作手册）运行「评测」。

如果没有启用 `/poteto-mode`，说「babysit this pr」可能会转而启动 Cursor 自带的同类技能。[`poteto-mode`](../poteto-mode/SKILL.md) 的「操作手册」一节列出了全部操作手册。[指南第 6 页](../../docs/guide/06-verify-and-ship.md)介绍了如何创建、跟进和合入 PR。

pstack 没有专门的规划技能，可以和 Cursor 的 Plan Mode 搭配使用。对于跨阶段或涉及 PR 栈的工作，要求 `/poteto-mode` 制订计划就会运行[多阶段计划操作手册](../poteto-mode/playbooks/multi-phase-plan.md)。它只编写计划，不负责实现。如果是设计问题，先用「制作原型」操作手册或 `/architect` 通过代码解决。

每条原则都是只包含一条规则的技能，`/poteto-mode` 会阅读这些规则并在回复中引用。用户很少直接调用某条原则，通常是说出名称来引导智能体，例如「应用『证明它确实有效』原则，给我看实际输出」。输入 `/principle-<name>` 仍然可以按需加载某条原则。完整列表见[指南第 8 页](../../docs/guide/08-principles.md)。

## 处理执行过程中出现的问题

| 症状 | 解决办法 |
|---|---|
| 几轮对话后，模式不再生效 | 启动时只按了 Enter。将它设为自定义模式，或者每项任务都以 `/poteto-mode` 开头。 |
| 提出的问题被当成了上一个任务的下一步 | 说「new task」，或明确说明本轮不需要使用该模式。 |
| 新的模型选择没有生效 | `/setup-pstack` 写入的规则对新聊天生效。请新建一个聊天。 |
| 运行成本超出预期 | 参阅「完成初始设置」中有关成本的段落。 |
| 某个技能没有自动加载 | 只有 `/setup-pstack` 会根据用户的自然语言表述加载。其他技能需要用户输入命令，或由 `/poteto-mode` 调用才会加载，而且它不会调用所有技能。 |
| 并行运行的智能体互相覆盖了改动 | 给每个智能体分配独立的工作树，或改用云端智能体，让每个智能体都拥有一台独立的机器。 |
| 忙了一整晚，却没有完成任何任务 | `/loop` 需要一个能判定通过或失败的检查。仅规定时长还不够。参阅[指南第 7 页](../../docs/guide/07-overnight.md)。 |
| 回复仅凭构建通过就宣称成功 | 要求查看真实命令、操作流程、存储的值或性能分析结果。这就是「证明它确实有效」原则。 |

如果执行方向偏离了目标，[`references/prompting.md`](references/prompting.md) 里有能用一句话纠正方向的提示词。[指南第 10 页](../../docs/guide/10-recipes-and-pitfalls.md)列出了更多常见误区和值得复制的示例。

## 按需定制 pstack

- [`/automate-me`](../automate-me/SKILL.md) 根据用户自己的历史记录起草一个个人模式技能，可与 `/poteto-mode` 搭配使用。
- 会话结束后，运行 [`/reflect`](../reflect/SKILL.md)，把会话中的经验转化为经用户批准的技能修改。
- `/poteto-mode write a skill for <workflow>` 会运行编写技能的操作手册。评测操作手册可以对技能变更做盲测。
- 如果某个技能表现不佳，单独开一个 PR 修复它，不要把修改混进暴露问题的功能开发工作里。

[指南第 9 页](../../docs/guide/09-make-it-yours.md)逐项介绍了这些做法。

## 回复

先直接给出答案。最多提供一个提示词示例，放在代码块中。如果 [`references/recipes.md`](references/recipes.md) 中有合适的示例，就据此改写，然后附上相应文件的链接。除非用户要求完整的对照表，否则保持简短。
