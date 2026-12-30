# 按需定制 pstack

poteto-mode 体现的是一个人的工作风格。支撑它的操作手册、任务分派方式和模型角色也完全可以适应你的风格。本页会介绍如何生成个人模式、从一次会话中总结经验、改进仓库以防智能体反复犯错、精简写给智能体的说明、编写职责明确的技能，以及如何先测试技能变更再决定是否采用。

起步时，规模可以比你想的更小。第一天用不着很多技能，甚至用不着整个插件。直接用平实的语言下指令，观察智能体会在哪些地方失败。等同一种失败出现两次，再加一个技能或一项检查。

## 用 `/automate-me` 生成自己的模式

```text
/automate-me
```

你不用描述自己的风格，[`/automate-me`](../../skills/automate-me/SKILL.md) 会从历史记录里读出来。它会分析当前工作区最近的会话记录，找出你在回复方式、委派、验证、代码、文稿和流程方面反复表现出的偏好，再问你哪些模式确实符合你的习惯。它会起草 `.cursor/skills/<your-name>-mode/SKILL.md`，编写时使用 Cursor 内置的 `create-skill` 流程，然后用 [`/unslop`](../../skills/unslop/SKILL.md) 清理草稿，再从独立工作树创建 PR，让你像评审其他改动一样评审它。

习惯变化时，再运行一次。

```text
/automate-me update my mode skill with everything since its last edit
```

更新模式只分析上次修改技能以来的历史记录。它会保留你没有否定过的规则，根据新证据修订相应的规则，只为新出现的模式增加章节。

## 用 `/reflect` 总结一次会话的经验

刚做完一项让你有所收获的任务时，就运行下面的命令。

```text
/reflect that took way too long. capture what we learned so the next run doesn't repeat it.
```

[`/reflect`](../../skills/reflect/SKILL.md) 会阅读会话记录，只保留足以改变未来智能体工作方式的经验，并把提案分到 `Accepted`、`Rejected` 和 `Backlog` 三组。它会等你批准后才修改技能。只有当提案会改变今后的决策时，才值得批准。一次异常会话只是个例，还不足以成为规则。

<a id="fix-the-environment-with-correct"></a>

## 用 `/correct` 改进工作环境

如果你反复纠正智能体的同一个错误，就该把解决办法落实到仓库里，别指望下一条提示词能一劳永逸。按效果的持久程度，优先考虑以下做法。

1. 通过调整架构或选用更好的数据结构，让这种错误根本无法发生。
2. 用类型阻止错误，或让 lint 或 CI 检查拦住错误，并在报错时说明如何修复。
3. 用测试发现错误。
4. 写进文档或智能体规则。即使智能体跳过规则，也不会有任何检查失败，所以把它放在最后。

人工评审不在清单上。让评审者在每个 PR 里都得留意同一种错误，正是我们要解决的问题。用 [`/correct`](../../skills/correct/SKILL.md) 来处理。

```text
/correct agents keep calling the database client directly instead of going through the repository layer
```

它会阅读近期提交、回退记录、评审意见和解释变通做法的注释，再将错误归类。每类错误至少出现两次才会计入。它会优先解决最常出现的几类，每类单独做一次提交，采用上述顺序中最靠前且可行的办法，并用过去真实发生的错误证明每项新检查都能报错。它还会在智能体指令文件中维护一张表，列出每条规则及强制执行它的机制，这样没有任何机制保障的规则一再被违反时，就能看出来。回复会逐类列出证据、采用的解决层级，以及为什么排在更前面的方法行不通。

不带参数运行时，它会自己从历史记录中找出错误类别。`/reflect` 和 `/correct` 各有分工。`/reflect` 根据一次会话改进技能，`/correct` 则修改仓库，防止整类错误再次出现。如果修复需要设立新的边界，就搭配 `/architect` 使用。[并行运行多个项目](./07-overnight.md#run-many-projects-in-parallel) 中有一段提示词，能在整个仓库范围内结合这两种做法。

## 用 `/no-prose` 精简写给智能体的说明

```text
/no-prose
```

[`/no-prose`](../../skills/no-prose/SKILL.md) 会审查指定范围内写给智能体的非结构化 Markdown 文本（`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/**`、`.cursor/skills/**` 和架构文档），把能自动强制执行的要求写成代码、类型、lint 规则或测试，删除代码或现有检查已经能保证的要求。如果还有剩余文字，它会按照[评测操作手册](../../skills/poteto-mode/playbooks/eval.md)做三组盲法消融实验，删除未达到预先登记的保留标准的文字。

`/correct` 和 `/no-prose` 各有分工。`/correct` 从智能体反复犯的错误入手，将解决办法落实到代码中。`/no-prose` 则自上而下审查现有文档、规则和技能，删除没能通过盲法消融实验的文字。

## 编写职责明确的技能

如果已经清楚想把什么流程写成技能，可以这样说。

```text
/poteto-mode write a skill for verifying database migrations in this repo
```

编写技能会匹配[编写或修改技能操作手册](../../skills/poteto-mode/playbooks/authoring-a-skill.md)。它会使用 Cursor 内置的 `create-skill`，验证 frontmatter 和链接，再按「创建 PR」操作手册交付结果。写给智能体的说明比写给人的文字要求更高，因为一句没什么帮助的话，可能变成日后某个智能体照做的指令。让操作手册把好这道关，尽量别徒手编写 `SKILL.md`。

有两类特殊技能各自配有专用生成器。必须实际操作应用并证明行为符合预期的，属于验证技能，请使用 [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md) 和 [`/maintain-verification-skill`](../../skills/maintain-verification-skill/SKILL.md)。通过模型检查器、证明或其他验证器检查代码某项性质的，属于形式化验证技能，请使用 [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md) 和 [`/maintain-formal-verification-skill`](../../skills/maintain-formal-verification-skill/SKILL.md)。[验证与交付](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) 介绍了这两类技能。

## 用 `/technical-writing` 按标准编写文档

除了技能，你还会交付其他文字。处理文档、RFC、README、PR 描述和提交说明时，可以这样做。

```text
/technical-writing review the readme changes
```

[`/technical-writing`](../../skills/technical-writing/SKILL.md) 会分层应用写作标准，目标是让疲惫的工程师读一遍就能理解。它先选择文档类型（教程、操作指南、参考资料或解释），再逐句处理，写清楚谁做什么，一句话只表达一个意思，不留歧义。你可以用它审阅自己或智能体刚写好的内容，也可以在要求撰写文档时就点名使用它。

## 对技能变更做盲测

修改技能会影响此后的每一次会话，应该把这次修改当作一次实验来检验。采用别人的技能时也一样。先确认它确实能让智能体在你的工作上表现得更好，再决定是否保留。

```text
/poteto-mode run the eval playbook on this skill change. same task for both variants, candidates stay blind.
```

如果某个技能总是达不到预期，而你知道它应该怎样做，就在同一项任务中完成修改和测试。

```text
/poteto-mode update the review skill so it flags missing migrations, and eval the change.
```

一开始就要求做评估，能防止修改偏离目标。针对一次糟糕会话写出的修复很容易过度适应该次会话，多次修改后，技能就会偏离初衷。评估可以在交付前发现这种偏移。

[评测操作手册](../../skills/poteto-mode/playbooks/eval.md) 重点防范一种失败模式，即观察者效应。智能体一旦知道自己正在接受评估，就会改变行为。因此，每个候选智能体都会在清除了相关线索的目录中接到一个看起来很自然的任务。它们既看不到「eval」或「candidate」这些字样，也不会知道彼此的存在。由一位裁判对带有中性标签的所有输出评分。评估是否遵循了规定的调用链时，要看每个候选智能体实际读了哪些文件，不能只听它自己怎么说。

接受结论前，亲自读一遍所有输出。如果你和裁判意见不一致，先检查评分标准，再考虑自己的判断是否有问题。

## 用 `/make-bot-ui` 制作机器人界面

还有一个适用于特定场景的技能，供 Grok Bot 用户使用。[`/make-bot-ui`](../../skills/make-bot-ui/SKILL.md) 会制作一个小页面，页面上的按钮可以通过 webhook 例程唤醒机器人。例如，你可以滑动浏览评审队列，每滑一次就让机器人处理那一项。webhook 的发送方密钥由你电脑上的服务器保管，绝不会进入浏览器或聊天。该技能还会说明如何通过 Tailscale 提供页面访问。

**常见误区** 不要因为技能表现不佳，就在任务进行到一半时修改它。用单独的 PR 修复技能，同时让当前任务继续推进。技能修改和功能开发混在一起交付，很容易逃过评审，也无法单独评估。

下一页 [实用示例与常见误区](./10-recipes-and-pitfalls.md)。
