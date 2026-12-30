# 写代码之前先做设计

面对棘手的设计问题，如果只尝试一次，就会把模型最先想到的方案定死。`/architect` 在实现前确定类型和边界。`/arena` 让多个智能体按同一份任务说明分别尝试，再合并各自的长处。`/interrogate` 让其他模型尝试找出结果中的破绽。如果任务重在扩大覆盖范围，无需综合多个设计，`/swarm` 可以把任务分块并行处理或让各方案竞赛，再汇总结果。

设计时最常见的两个错误，是直接采纳智能体提出的第一个设计，以及反复打磨一份从未用代码检验过的计划。本页会教你如何避开这两个问题。用代码来规划工作，用原型回答悬而未决的问题，用 README 或教程定下目标，最后再写计划。

![三台机器人分别坐在 /architect、/arena 和 /interrogate 标牌下的桌前，设计相互竞争的桥梁模型。一台裁判机器人拿着写字板，带着审视的目光逐一检查。](./images/design.jpg)

## 用 `/architect` 确定设计方案

```text
/architect design the import pipeline before writing any code. i care most about how callers use it.
```

[`/architect`](../../skills/architect/SKILL.md) 首先会追踪这次变更涉及的每个系统。然后草拟两套不同的方案，每套都包含类型、签名和模块边界。它选择方案的标准是，每份状态都只有一个归属方，每件事都只有一种做法，调用方需要了解的细节尽可能少。遇到规模大或有争议的设计，它会调用 `/arena` 一起尝试。如果你想在它写任何代码之前先看看设计，请在提示词里说清楚。

开始写代码后，设计仍然可以调整。如果同一种变通做法反复出现，`/architect` 会重新设计，避免继续打补丁绕过问题。

## 用 `/arena` 并行尝试多种方案

```text
/arena take my prompt to the arena verbatim. i want to compare their proposals with yours.
```

[`/arena`](../../skills/arena/SKILL.md) 是支撑上述流程的通用工具。N 个子智能体并行处理同一份设计或编码任务说明，每个都把结果写到自己的工作树或目录中。一个使用其他厂商模型的只读裁判会按评分标准给每份候选方案打分。如果找不到可用的其他厂商模型，协调者会跳过裁判，自己选出基础方案。协调者会从头到尾读完每个候选方案，选出一个作为基础，把落选方案中最好的想法融入其中，然后验证结果。

```mermaid
flowchart LR
    A[One task] --> B[Configured panel]
    B --> C[Candidate 1]
    B --> D[Candidate 2]
    B --> E[Candidate N]
    C --> F[Cross-judge]
    D --> F
    E --> F
    F --> G[Pick a base]
    G --> H[Graft the best parts]
    H --> I[Verify]
```

参与的模型小组取自你的 [`/setup-pstack`](../../skills/setup-pstack/SKILL.md) 配置，也可以按任务调整。决策越重要，就越值得多要几份候选方案。影响较小时，可以少要几份。

```text
/arena this, 5 candidates. the cache key format is expensive to change later.
```

## 用 `/swarm` 分块处理任务或组织竞赛

```text
/swarm check every package under packages/ against its check.sh. one worker per package. one report.
```

[`/swarm`](../../skills/swarm/SKILL.md) 会把 N 个执行智能体分派到独立的任务块、覆盖矩阵中的不同组合、多轮考验中的独立检查项、探索范围的不同分区，或事先声明的参赛方案上。每个智能体都有自己的工作范围和检查方法，完成后报告 `PASS`、`ISSUES` 或 `BLOCKED`。父智能体会等待各个执行智能体完成，再返回一份精简的汇总报告，指出遗漏的部分和中途退出的智能体。

如果并行执行能扩大覆盖范围，或能让独立检查互相竞赛，就适合用它。`/arena` 给每个智能体相同的设计或编码任务说明，再选出一个基础方案，融合各方所长。`/swarm` 则分块覆盖工作，或者按预先声明的选择规则组织竞赛，省去选取基础方案再融合的步骤。

## 用 `/interrogate` 寻找破绽

```text
/interrogate the whole branch, but skeptically. no nitpicks unless it's an actual bug or regression.
```

[`/interrogate`](../../skills/interrogate/SKILL.md) 会把改动及其意图交给使用已配置模型的各个对抗式评审者，让它们分别运行实际代码，设法找出问题。不同的评审者会发现不同的失败情形。只有在重新运行相应命令时，确实出现了违背原意的失败，发现的问题才会保留。报告会逐一列出经验证的问题和发现它们的评审者，接着列出每个评审者放弃的发现及其理由。整个过程不会应用任何改动。

别漏看 Dropped（已舍弃）列表。你可以推翻评审结论。

## 用原型解决争论

不要直接敲定第一个设计。要求给出几个方案，根据看得见的证据来选。

```text
/poteto-mode prototype a few options for the new dropdown menu. take screenshots or videos for me to compare.
```

[制作原型操作手册](../../skills/poteto-mode/playbooks/prototype.md) 会在临时目录中制作可随时丢弃的原型，用同一个切换控件展示各个版本，逐一操作并截图或记录耗时。它既适用于界面，也适用于行为和算法。做原型就是用代码做规划。这样，智能体可以通过实际运行来回答自己的疑问，减少向你提问的次数，也有机会发现你没想到的选项。

正式设计也能用这种方法。将 `/architect` 与原型结合起来，并保留一道由你评审后才能继续的关口。

```text
/poteto-mode we need rate limiting for external webhooks. /architect it first, and answer open questions with prototypes. let me review before proceeding.
```

别让对抗式评审者把精力花在抽象计划上。`/interrogate` 会舍弃所有无法通过实际运行证实的发现，只有计划没有代码，评审者就很难找出可验证的破绽。先让原型解决疑问，再评审做出来的东西。

## 编写共享代码时先写 README

如果要开发一个供其他代码使用的包或 API，先写使用者会读的文档。

```text
/poteto-mode write a tutorial for how i would use the new config package first. then /teach me why it beats the current one.
```

先写教程会迫使你从调用方的角度思考。把 API 介绍给一个假想用户，再从这里反推实现。文档也会成为智能体能用来检查自己工作的具体目标。如果文档本身很重要，可以点名使用 [`/technical-writing`](../../skills/technical-writing/SKILL.md)，让教程始终专注于教学，避免写成参考资料和概念解释的大杂烩。

## 设计定下来后再制订计划

pstack 有意不提供专门的规划技能。确实需要书面计划时，等设计确定后再提出要求。

```text
/poteto-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.
```

[多阶段计划操作手册](../../skills/poteto-mode/playbooks/multi-phase-plan.md) 会先用原型解决剩下的问题，再为每个 PR 写一节计划，每节的结尾都要说明如何证明变更生效。仅仅通过测试套件还不够。交付物就是计划本身。这份操作手册不会动手实现，只有等你说可以开始，才会进入执行阶段。

如果要做迁移，请在提示词里明确验收标准。

```text
/poteto-mode plan the migration of our ui library to the new styling system. small verifiable PRs, each with visual regression checks. the result must match the original exactly, bugs included.
```

「包括已有缺陷」这项要求可以防止迁移时顺手修掉一些问题，导致新旧输出没法比较。对于持续多天的项目，你可以暂时把计划提交到仓库，让其他智能体了解正在进行的工作。变更合入后就删掉计划。

## 一项任务值得花多少精力做设计？

你可能想问，每次变更都需要这样做吗？大多数变更完全不需要。可以大致按以下情况判断。

- 已经完成的小改动，如果心里没底，只需运行 `/interrogate`。
- 变更跨越函数边界或改变归属关系时，值得使用 `/architect`。如果设计规模大或有争议，它还会调用 `/arena`。
- 对于单独一项决策，例如命名、格式或算法，如果独立尝试多个方案有帮助，可以直接使用 `/arena`。
- 需要覆盖矩阵、并行执行一组检查，或让事先声明的方案竞赛时，使用 `/swarm`。
- 如果疑问能靠实际运行解决，例如布局、耗时或具体方法，就做个原型，省去争论。
- 对于有争议且回退成本高的设计，先用 `/architect`，再在交付前用 `/interrogate`。
- 工作涉及多个 PR 时，等设计确定后再写一份计划。

`/poteto-mode` 已经采用了这套判断方法。跨越边界的工作会自动触发 `/architect`。通常只有在想提高或降低默认审查力度时，才需要直接调用这些技能。

下一页 [实现变更并清理代码](./05-build-and-clean.md)。
