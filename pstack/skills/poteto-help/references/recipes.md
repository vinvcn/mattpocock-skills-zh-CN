# 值得直接复制的提示词

把路径、技能和完成标准换成实际需要的内容。口语化的表达就很好用。

## 理解代码

- 读完这段讨论，用自己的话讲清真正的问题。 `/poteto-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- 先复述这段较长或比较杂乱的需求。 `/in-your-own-words <long or messy ask>`
- 帮我完善准备发送的提示词。 `/sharpen <the prompt you're about to send>`
- 用专业术语重新描述我要做的东西。 `/reframe <what you're building, in your own words>`
- 先别改代码。调查这个症状，列出已知事实、数据依据和最可能的解释。 `/poteto-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- 先弄懂子系统怎样运作，再查它最近为何出错。 `use /how to understand <subsystem>. then use /why to find out why it broke recently.`
- 回顾上周在这个主题上做的事，再读指定的 issue。 `/recall my work on <topic> from last week, then read <issue>.`
- 讲讲为什么选这种实现，放弃另一个方案时做了什么取舍。 `/teach me why you implemented it this way and not <other way>. what did you trade off?`
- 接手这个分支。先读决策日志，跳过已完成的工作，接着往下做。 `/poteto-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## 实现

- 先复现症状，再修复并验证。 `/poteto-mode <symptom>. repro first, then fix and verify.`
- 用项目验证技能复现，在 main 上也能复现就修复，附上视频证据。 `/poteto-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.`
- 先复现，有低成本测试途径就先写失败测试，修复后重跑。 `/poteto-mode repro <bug> first. if there's a cheap test path, /tdd it. then fix and rerun.`
- 增加指定行为，保持现有输出逐字节不变，两项都要验证。 `/poteto-mode add <behavior>. <current output> stays byte-identical. verify both.`
- 把代码移入一个模块，先记录现有输出，再证明迁移后行为不变。 `/poteto-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- 根据给定数据和耗时追踪瓶颈，修复实测原因，比较前后结果。 `/poteto-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## 设计与规划

- 为同一功能做几种原型，给我截图或视频作比较。 `/poteto-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- 先设计架构，用原型回答悬而未决的问题，等我评审后再继续。 `/poteto-mode we need <feature>. /architect it first, and answer open questions with prototypes. let me review before proceeding.`
- 先写一篇新包的使用教程，再解释它比现有方案好在哪里。 `/poteto-mode write a tutorial for how i would use <new package> first. then /teach me why it beats the current one.`
- 请其他模型独立评估这段讨论和我们的方案。 `ask /arena for a second opinion on this thread and our approach.`
- 把设计拆成小而可验证的 PR，每个都写明验证步骤。 `/poteto-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- 规划库迁移，拆成可验证的小 PR，连原有缺陷在内的行为都要一致。 `/poteto-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## 评审与交付

- 严格评审整个分支，暂不修改，只报告真实缺陷或回归。 `/interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` 也要阅读 Dropped（已舍弃）列表。
- `/no-prose <dir or repo>` 审查写给智能体的 Markdown，把可强制执行的规则落实为代码和 lint 规则，再通过盲法消融实验精简剩余内容。
- 证明即使步骤交错执行或发生重试，模块仍满足指定性质。 `/create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` 这部分代码发生合并或重构后，运行 `/maintain-formal-verification-skill`。
- 给每个包各派一个执行智能体，运行各自的检查脚本，最后汇总。 `/swarm check every package under <dir> against its check script. one worker per package. one report.`
- 发起 PR，按顺序组织小提交，把证据写进正文。 `/poteto-mode open the pr. small ordered commits, evidence in the description.`
- 跟进这个 PR，直到检查通过。 `/poteto-mode babysit this pr. get it green.` 如果只想了解状态，使用 `/poteto-mode check on pr <number>. anything outstanding?`
- 按依赖顺序合入 PR 栈。 `/poteto-mode land the stack.`

## 离开之前与回来之后

- 从指定基准新建工作树，按约定标准运行到完成。保留决策日志，提交前无需询问。几小时后仍无路可走时，停下来写明原因。 `/poteto-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. /loop until done. if you're truly stuck after a few hours, stop and write up why.`
- `/show-me-your-work catch me up on what you did last night.` 先读回复中的 Attention 一节。
- 回顾当前对话。 `/ketchup` 概述本次聊天中自你上一条消息以来的进展，并列出所有等你决定的事项。
- 队列中的事项彼此独立，分别自动推进到合并。 `/poteto-mode full autopilot on this queue. each item is independent.`
- 自动完成改动并验证，留给我合并。 `/poteto-mode autopilot these changes, but don't merge. i'll land them.`
- `/reflect capture what we learned so the next run doesn't repeat it.` 只批准会改变未来决策的修改。
- 换个说法。 `/bro` 用平实的语言复述上一条回复。
