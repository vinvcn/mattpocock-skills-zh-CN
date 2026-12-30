# 让智能体在夜间继续工作

前面的准备到这里就见到回报了。当你能信任智能体自行验证工作时，就可以放心让它独立处理难题。安全的保障来自可以检查的完成条件、隔离的工作树或云端智能体，以及一份能在第二天早上审核的决策日志。

![她在门口挥手道晚安，机器人继续维持工厂运转。其中一台正在 BUILD LOOP ACTIVE 标牌下方更新墙上的 DECISION LOG 看板。](./images/overnight.jpg)

## 先建立信任，再启动循环

如果循环本身不可信，它只会更快地产生未经检查的工作，每迭代一次，问题就多积一层。让它独自运行前，先确认它已经满足以下条件。

- 你亲手做过一次这项任务，或看智能体做过一次，知道怎样才算做好。
- 智能体具备你自己会用的工具，也能获取你会参考的信息，例如验证技能、性能分析器和日志。
- 每个阶段都能证明自己的工作达标。达不到要求时，有权叫停整个流程。
- 你读过几份会话记录，并且已经针对反复出现的失败开发了工具、技能或检查。

四项条件都满足后，才让循环自主运行。在此之前，请在一旁观察它的执行过程。

## 约定夜间任务的执行条件

一份好的交接说明包括目标、完成条件、权限和遇到死路时的退出办法。篇幅不必长。

```text
/poteto-mode im going to bed. migrate every caller to the new parser in a fresh worktree off <base>.
done means zero old callers, all parser fixtures pass, old api deleted.
keep a decision log. don't ask me before committing.
/loop until done. if you're truly stuck after a few hours, stop and write up why.
```

逐行看看这些话各有什么用。

- 「我要睡觉了」会覆盖当前会话的默认行为，让智能体停止提问，继续工作。
- 「完成意味着……」把目标转换成每轮迭代都能执行的检查。
- 「从 `<base>` 创建全新的工作树」能避免本次运行和你手头其他工作发生冲突。
- 「提交前不用问我」提前回答了权限问题，否则智能体可能会卡在这里等你许可。
- `/loop` 是 Cursor 内置的唤醒机制，不属于 pstack 技能。[自主运行操作手册](../../skills/poteto-mode/playbooks/autonomous-run.md) 会用它在收到事件或定期心跳时重新检查完成条件。
- 退出办法允许智能体在确实走投无路时停下来，写清原因，避免花八个小时想方设法重新解释目标。

因为你会在离开一段时间后再来评审这项工作，`/poteto-mode` 会把任务交给 [`/figure-it-out`](../../skills/figure-it-out/SKILL.md)。在写任何代码之前，它会先设计执行阶段，把决策日志纳入流程。

如果想主动停止一次运行，告诉智能体先暂停，或者说明你即将离线或重启 Cursor。[安全暂停操作手册](../../skills/poteto-mode/playbooks/pause-safely.md) 会完成当前步骤或撤销这一步，提交一个保存当前工作进度的检查点，再写一份恢复说明。新聊天可以通过「接续会话」操作手册，按照这份说明继续工作。说「继续」绝不会触发暂停。

## 循环整夜都在做什么

```mermaid
flowchart TD
    A[Check the finish condition] --> B[Make the smallest justified change]
    B --> C[Verify against the real artifact]
    C --> D{Progress?}
    D -->|Yes| E[Commit]
    D -->|No| F[Discard]
    E --> G[Log one decision row]
    F --> G
    G --> A
```

每轮迭代做一项改动，执行一次检查，写一行日志。没起作用的改动要丢弃，不能顺手留下。遇到瓶颈时应当换个方向继续尝试，不能就此停下，更不能为了宣布成功而悄悄放宽完成条件。

## 第二天早上审核

[`/show-me-your-work`](../../skills/show-me-your-work/SKILL.md) 让整个执行过程有据可查。日志使用 TSV 格式，每行记录时间、阶段、决策、原因、证据位置和结果。文件保存在 `decisions.tsv`，多次运行共用一个目录时则保存在 `.audit/<task-slug>.tsv`。默认只保存在本地。如果工作规模大到评审者需要依靠执行记录才能信服结果，就把日志也提交到仓库。

回来后，让智能体以便于审核的形式汇报本次运行。

```text
/show-me-your-work catch me up on what you did last night
```

在交回摘要之前，技能会启动一个使用不同系列模型的评审者，让它阅读决策日志和对话记录。回复末尾的 Attention 一节会列出值得你仔细检查的地方。先读这一节，再看它指向的日志行。你要审核的是决策，无需重读整晚的记录。

如果只想快速了解状态，可以在执行任务的聊天中运行 [`/ketchup`](../../skills/ketchup/SKILL.md)。它只读取信息，用平实的语言说明自你上次发消息以来发生了什么变化，并附上工作期间生成的截图和小图示。然后它会逐项列出等你拍板的事，例如是否合并、是否批准、在几个方案中选哪一个。每项都附有它的选择、证据和风险，让你只看这条回复就能做决定。

## 夜间要处理一整条任务队列时

上面的约定适合推动一项任务达到一个完成条件。有些夜晚还要处理更多工作，例如一组彼此独立的变更，甚至一整项工程。两份操作手册和一个技能能把同一套建立信任的做法推广到更大规模的工作上。

[Autopilot-full](../../skills/poteto-mode/playbooks/autopilot-full.md) 会把一组彼此独立的 PR 一直处理到合并。每个 PR 都有一个负责的智能体，从实现一直跟到合并，但负责人不能只凭自己的判断就合并。一组全新的验证智能体会检查负责人完成编码时的最新提交。之后如果发生变基或小修，只用一个全新的智能体验证。只有出现新行为或大量新增改动时，才会再次出动整组智能体。只有即将合并的那份补丁得到无问题的结论，才允许合并。

```text
/poteto-mode full autopilot on this queue. each item is independent. i want them merged by morning.
```

[Autopilot-stack](../../skills/poteto-mode/playbooks/autopilot-stack.md) 执行与 Autopilot-full 相同的流程，但省去合并。等你醒来，每个 PR 都已经过验证并附有结论，由你亲自评审和合入。一个 PR 只会叠在它实际依赖的 PR 上。如果你希望在任何合并发生前先亲眼过一遍工作，就选它。

```text
/poteto-mode autopilot these five changes, but don't merge. i'll land them in the morning.
```

涉及多个包的迁移这类大型工程没有专门的操作手册。`/poteto-mode` 会把规模大或横跨多个部分的工作交给 [`/figure-it-out`](../../skills/figure-it-out/SKILL.md)，让它为这项工程设计一套严谨的执行流程。

```text
/poteto-mode migrate every package to the new store. own it until each one is converted and merged. i'll check in twice a day.
```

<a id="run-many-projects-in-parallel"></a>

## 并行运行多个项目

每个 [Cursor Project](https://cursor.com/blog/projects) 会为一个协调智能体提供持久的对话线程。协调者不写代码，负责指挥子智能体。子智能体默认在云端运行，因此即使合上笔记本电脑，工作也会继续。给协调者的提示词以 `/poteto-mode` 开头，它启动的子智能体就会遵循操作手册。它启动的每个智能体都会先读 [`worker.md`](../../skills/poteto-mode/worker.md)，按启动任务时设定的标准执行，对可逆的决定自行拍板，创建可以直接评审的 PR。

下面几个习惯会有帮助。

- 为每组相对独立的工作单独建一个 Project，例如开发一项功能、做一次迁移、集中改善性能或清理技术债。多个 Project 可以并行推进。
- 把相关聊天拖进 Project，已经结束的聊天也可以。它们会成为其中所有智能体的上下文。
- 合并前，让一组智能体验证每个 PR，再由 Autopilot-stack 或 Autopilot-full 管理队列。
- 要求协调者给出有数据支撑的计划。遇到未决问题时，先用原型找答案，再来问你。

从调研到执行，整个 Project 可以只用一段提示词启动。

```text
/poteto-mode refactor this repo so its architecture is more agent friendly. use /correct and /architect on past commits and review comments to find the mistakes agents make most here. use /recall for context from past chats. answer open questions with prototypes instead of asking me. come back with a plan backed by real data. once i approve it, run it with autopilot-stack or autopilot-full, and ask me which.
```

## 让循环自行启动

上面所有循环都还需要你手动启动。定时或由事件触发的自动化可以省掉这一步。软件维护很适合拆成几个阶段，依次分诊问题报告、复现、修复、验证修复。要让这套流程值得信任，需要遵循两条规则。

- 每个阶段都能叫停整个流程。分诊时可以判断报告描述的是预期行为，复现时可能无法重现问题，修复者也可以判断改动风险太高。这些结果都有价值，因为能阻止不合适的工作进入下一阶段，避免之后花更多代价撤销。
- 每个阶段都要交接证据。复现阶段附上故障状态的截图和录像，修复阶段附上改动前后的对比证据。这样人还没读一行代码，就可以先确认智能体修对了问题。

pstack 提供了一套针对 Slack 问题报告的[自动化包](../../automations/benny/README.md)，默认未启用。其中一项自动化负责分诊每份报告，另一项负责复现已经确认的缺陷，必要时还会准备一份小型修复草稿。要完成设置，让智能体阅读其中的 [`FOR_AGENTS.md`](../../automations/benny/FOR_AGENTS.md)，再告诉它目标仓库即可。

**常见误区** 时长不能用作完成条件。「花四个小时处理这个问题」没有给智能体任何可以检查的标准，等你醒来，可能只看到它忙了四个小时，却没拿到结果。请给 `/loop` 一个可以判定通过或失败的条件。

下一页 [用原则名称引导智能体](./08-principles.md)。
