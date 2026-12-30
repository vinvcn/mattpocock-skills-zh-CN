# 用 `/poteto-mode` 分派任务

`/poteto-mode` 是处理任务的入口。你给出目标，它会从 22 份操作手册中选出一份，将手册中的步骤复制到待办清单，再根据每一步的需要调用其他技能。读完本页，你就会知道怎样写出好提示词，以及提示词其实可以有多短。

![调度员扳动道岔操纵杆，引导轨道手摇车上的机器人驶向亮着灯的闸口。上方的 /poteto-mode 发车牌列着 BUG FIX、FEATURE 和 INVESTIGATION。](./images/router.jpg)

## 智能体如何处理你的提示词

```mermaid
flowchart TD
    A[Your prompt] --> B[poteto-mode]
    B --> C[Read the Principles section]
    C --> D{Match the task}
    D -->|Read-only question| E[Investigation]
    D -->|Defect| F[Bug fix]
    D -->|New behavior| G[Feature]
    D -->|Structure only| H[Refactoring]
    D -->|Measured slowness| I[Perf issue]
    D -->|Large work or no match| J[figure-it-out]
    E --> K[Verify and report]
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K
```

图中列出的是常见的分派路径。还有一些操作手册，分别用于通过爬山法优化指标、诊断运行时症状和采集到的跟踪记录、制作原型、对齐视觉效果、编写和评估技能、自主执行任务、创建 PR、跟进 PR 或 PR 栈直到可合并、交付验证过的 PR 栈、自动处理 PR 队列或 PR 栈、接续会话、安全暂停、制订多阶段计划，以及清理工作树。完整列表见[操作手册目录](../../skills/poteto-mode/playbooks/)。

## 直接说目标，省去繁文缛节

不用专门写一份规格说明。说清楚哪里有问题或你想要什么，再补充你已经掌握、能让智能体省时间的信息就够了。

```text
/poteto-mode users get two notifications after a retry. repro first, then fix and verify.
```

这是一个修复缺陷的提示词。「先复现」是一项实实在在的约束，操作手册会遵守它。你可以看到「修复缺陷」的各个步骤被填进待办清单。

<a id="what-goes-in-a-prompt"></a>

## 提示词该写什么

一个有用的提示词最多包含五项内容，每项都能用一句话说完。

- **目标。** 说清楚哪里有问题，或者你想要什么。
- **完成标准。** 必须能判定通过或失败。「做得更好」和「花一小时处理」都不算检查标准。
- **你想看到的证据。** 可以要求展示命令的实际输出、操作流程的录像、存储下来的值，或改动前后的数字对比。
- **已知信息。** 一个症状、一个复现步骤、一行日志或一个链接，就能让智能体少查一次。
- **必须遵守的约束。** 「先复现」「先别改代码」「行为完全不变」「等我评审后再继续」都会改变智能体的做法。

下面的提示词包含了这五项。

```text
/poteto-mode the csv export drops its last row since yesterday's deploy. failing job id is 4812. repro first, then fix. done means the 60k-row fixture exports every row. show me the row counts before and after.
```

有两样东西值得先省去。

- **具体做法。** 说清楚要达成的目标，给智能体留出空间，尝试找到比你预想更好的路径。列出一串技能也有同样的问题，见文末的常见误区。
- **你对原因的猜测。** 一开始就说出猜测，容易把搜索范围限定在你指的地方。让智能体先复述问题，再告诉它你的直觉。

遇到信息嘈杂的报告，例如冗长的讨论串或含糊的缺陷描述，可以要求它先复述。

```text
/poteto-mode read this thread. restate the underlying issue in your own words, in plain english. don't change any code yet.
```

理解有误时，复述就能暴露问题，这时还没写一行代码。及时纠正只需多发一条消息，就能避免做出一次错误修复。如果只需要复述，无需执行操作手册，运行 [`/in-your-own-words`](../../skills/in-your-own-words/SKILL.md) 即可。它会说说自己理解的目标是什么，你想解决什么问题。

如果不确定提示词是否抓住了重点，可以在发送前先用 [`/sharpen`](../../skills/sharpen/SKILL.md) 打磨一下。

```text
/sharpen write a migration guide for the v2 config format.
```

智能体会指出，一流的专业人士还会做哪些你没提到的事，会从哪些最原始的材料入手，会用什么方法和工具，以及除了你和智能体的判断外，还有什么能证明结果正确。接着它会改写提示词，明确要求做到这些，让工作更深入，同时保持原有范围。改写后的提示词会要求智能体对能用实验解决的选择制作原型，根据观察结果推荐方案，把产品决策和偏好选择留给你。它不会执行任务。先读一遍改写稿，再发出去，例如交给 `/poteto-mode`。

如果你说不准想要的东西叫什么，先让 [`/reframe`](../../skills/reframe/SKILL.md) 看看自己的描述和文件。

```text
/reframe the settings page saves some fields right away and others only on submit, and people lose edits.
```

智能体会给出 8 到 12 个专业术语，按它们对最终实现的影响大小排序。每个术语都会标明它对应你描述中的哪一部分、一个实际使用这个术语的项目及核实过的链接，以及借助这个术语可以向智能体提出什么要求。它还会从两三个相邻领域借用术语，那些领域用不同的名称解决过同一问题。它会说明每个类比在什么地方不再成立，然后用这些新词改写你的描述。你可以直接发送改写稿，也可以再用 `/sharpen` 打磨。

## 后续消息尽量简短

对话里已经有足够的上下文时，提示词可以缩短到只剩几个字。下面这些说法都够用。

```text
/poteto-mode do it
```

```text
continue
```

```text
keep going until done
```

简短的消息之所以管用，是因为操作手册已经规定了工作步骤，自定义模式也会让 `/poteto-mode` 在每轮对话中都留在上下文里。[设置 pstack](./01-setup.md#run-your-first-task) 介绍了如何开启自定义模式。你只管表达意图，技能负责确保执行过程严谨。

## 用「new task」切换任务

长对话会积累上一个任务的上下文。换话题时，要明确说出来。

```text
/poteto-mode new task. figure out why the cache entry survives logout. don't change any code yet.
```

「new task」会让 `/poteto-mode` 重新匹配操作手册，停止沿用上一份。「先别改任何代码」会把这次任务限定为「调查」。如果缺了这两句话，正在执行「开发功能」的模式往往会把你的问题当成开发这项功能的下一步。

## 给并行任务分配独立的机器

在一台电脑上让多个智能体同时操作同一个仓库，它们会争抢工作树、端口和构建产物。隔离最彻底的办法是使用[云端子智能体](https://cursor.com/docs/subagents#cloud-subagents)。每个子智能体都有自己的虚拟机和分支，可以安装依赖、运行应用并录制结果，全程不会动到你的电脑。在任务前输入 `/in-cloud`，或者让父会话把工作交给云端子智能体。

如果必须留在本地工作，一开始就要求创建单独的工作树。

```text
/poteto-mode new task. branch off <base> in a fresh worktree, then port the parser change there.
```

每个任务使用自己的分支和工作树，智能体就不会互相覆盖文件。工作树会占用磁盘空间和机器资源，所以笔记本电脑通常只能同时运行少数几个。[创建 PR 操作手册](../../skills/poteto-mode/playbooks/opening-a-pr.md) 在修改代码时本来就会使用单独的工作树，因此通常只在对基准分支或目录位置有具体要求时才需要特别说明。

工作树会越积越多。磁盘空间紧张时，可以这样问。

```text
/poteto-mode what's eating my disk? prune the worktrees that are safe to prune.
```

[清理工作树操作手册](../../skills/poteto-mode/playbooks/worktree-cleanup.md) 会根据合并状态、是否有未提交的改动、哪些聊天仍在使用等信息，对每个工作树分类。它只删除有证据表明可以安全删除的工作树，遇到有未提交改动的工作树就会暂停，等你决定。

## 让智能体继续运行

准备离开时，说清楚怎样才算完成，就可以走了。

```text
/poteto-mode im stepping away. keep going until the migration check reports zero old callers. log your decisions.
```

需要你稍后评审的工作会交给 [`/figure-it-out`](../../skills/figure-it-out/SKILL.md)，由它设计执行阶段，并用 [`/show-me-your-work`](../../skills/show-me-your-work/SKILL.md) 维护决策日志。完整的夜间任务约定见[让智能体在夜间继续工作](./07-overnight.md)。

**常见误区** 请避免在提示词中逐个列出技能（「先用 /architect，再用 /arena，接着用 /interrogate……」）。操作手册已经安排好了顺序，手写的顺序常会颠倒或遗漏手册原本会保留的步骤。只有想覆盖某个具体选择时，才需要点名技能。

完整的分派规则见 [`poteto-mode`](../../skills/poteto-mode/SKILL.md) 本身。

下一页 [理解代码](./03-understand.md)。
