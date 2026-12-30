# 实用示例与常见误区

本页先给出一些值得复制的提示词，再介绍大家容易犯的错误。使用时换成自己的路径和完成条件。示例有意写得口语化，这才是实际聊天时常用的说法，技能也能理解你的意图。

![她在品尝做好的菜，机器人按照食谱盒里的配方烹饪。操作台上方钉着几张卡片，写着 /how、/tdd 和 /loop。](./images/recipes.jpg)

## 了解不熟悉的子系统

```text
use /how first to understand how this initialization works. then use /why to figure out why it broke recently.
```

先了解运作机制，再追溯历史。每个技能的报告都会说明查过哪些来源，让你知道答案的依据。

## 面对杂乱的报告，先复述再改代码

```text
/poteto-mode read this thread. restate the underlying issue in your own words, in plain english. don't change any code yet.
```

如果理解有误，复述时就能看出来，只需多发一条消息就能纠正。先让智能体说出自己的看法，再告诉它你的推测。`/in-your-own-words` 只要求复述，不会启动操作手册。

## 发送前先打磨提示词

```text
/sharpen write the onboarding doc for the new billing service.
```

智能体会指出专家还会做哪些你没有要求的事，会从哪些原始材料入手，会使用哪些方法和工具，以及如何通过外部检查确认结果正确。它会按这些要求改写提示词并交还给你，不会动手执行任务。读过改写稿，觉得合适再发出去。

## 先做原型，再选方案

```text
/poteto-mode prototype a few options for the settings layout. put them behind a switcher and send me screenshots of each.
```

你可以在几个能实际运行的方案之间做选择，无需只凭描述判断。过程中智能体还能自己解决布局和耗时方面的疑问。

## 把已经确定的设计写成计划

```text
/poteto-mode turn this design into a plan. small verifiable PRs, each with its own proof.
```

等设计确定后再提出这个要求。交付物就是计划本身，其中会写明执行计划时采用哪份操作手册。

## 为设计征求第二意见

```text
ask /arena for a second opinion on this thread and our approach
```

当前设计会成为多个候选方案之一。综合结果会告诉你，评审小组是找到了更好的办法，还是认可了你原有的方案。如果设计一旦定下就很难回头，做这次比较的成本很小。

## 并行检查彼此独立的任务块

```text
/swarm check every package under packages/ against its check.sh. one worker per package. one report.
```

每个执行智能体负责一个包。父智能体会等所有任务块检查完毕，再汇总成一份标有 `PASS`、`ISSUES` 或 `BLOCKED` 的报告，省去你逐份翻看原始输出的工夫。

## 带着质疑评审分支

```text
/interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's an actual bug or regression in behavior.
```

这些限定语确实能起作用。「先别改任何东西」确保全程只读，限制挑小毛病的规则会预先滤掉干扰信息，让留下来经过验证的问题都值得你花时间看。

## 从一个会失败的测试入手修复缺陷

```text
/poteto-mode repro the duplicate write first. if there's a cheap test path, /tdd it. then fix and rerun.
```

「如果能以较低成本做测试」这个条件很重要。用脆弱的模拟对象勉强拼出一个测试，证明力还不如直接运行真实命令。操作手册允许智能体明确说明这一点。

## 复现并修复报告中的问题，附上证据

```text
/poteto-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.
```

「如果能在主分支上复现」允许智能体在发现缺陷已经消失时提前停止。通过录像，你可以在阅读代码差异前就先检查修复效果。

## 证明一项测试很难覆盖的性质

```text
/create-formal-verification-skill the retry queue. a message must never be delivered twice.
```

智能体会在声明的范围内检查某项性质在所有情况下是否都成立。如果代码已经违反该性质，你会得到一个用代码中的术语表述的反例。它还会交付一个项目技能，今后每逢这段代码有改动，下一个智能体就可以运行它。

## 发布数字前先核查

```text
/benchmark-checklist vet this 40% speedup before it goes in the pr description
```

你会得到更快、更慢、测不出差异或无法得出结论四种判断之一，同时还会拿到运行次数、数值范围和限制该数字的因素。

## 不再反复纠正同一种错误

```text
/correct agents keep adding new config flags without registering them in the schema
```

解决办法会以架构、类型、lint 规则或测试的形式落实到仓库，让下一个智能体无法再犯相同的错误。

## 只问做法，暂不开始工作

```text
/poteto-help how do i get poteto-mode to stay on every turn?
```

你会收到答案、一段可以发送的提示词和来源链接。在你发送那段提示词之前，不会开始执行任务。

## 离开期间也让任务按约定执行

```text
im going to bed, keep going autonomously until every fixture passes. do not stop. keep a decision log i can audit in the morning.
```

完整约定见[夜间任务](./07-overnight.md)。如果对话中已经说明了任务和完成条件，就可以用这个简短版本。

## 纠正偏离目标的运行

调整方向的提示词只要一行。

```text
i said the goal is to repro. i did not ask for a fix yet.
```

```text
apply prove it works. show me the real output, not the build log.
```

```text
/unslop that, no emdashes
```

通常无需多说。关键是叫对名字，[原则页面](./08-principles.md)就是你需要的词汇表。

## 让智能体用平实的语言回复

```text
/bro
```

这就是完整的提示词。[`/bro`](../../skills/bro/SKILL.md) 会像两个人平常交谈那样，用更少的字复述上一条消息，避免使用行话。如果一条回复在技术上讲得很全面，你却依然不知道它在说什么，就用这个技能。

## 了解你离开期间聊天里的进展

```text
/ketchup
```

[`/ketchup`](../../skills/ketchup/SKILL.md) 会用平实的语言告诉你自上次发消息后有什么变化，再逐一列出等你拍板的事，附上它的选择、证据和风险。汇报过程中不会做任何修改。

如果想通过视频了解进展，可以运行 [`/ketchup-video`](../../skills/ketchup-video/SKILL.md)。它会用一段带字幕的幻灯片短视频展示发生了什么，并在视频下方用文字列出等你决定的事项。

## 常见误区

- **在提示词里逐个列出技能。** 「先用 /architect，再用 /arena，接着用 /interrogate」会打乱操作手册已经排好的步骤。说明目标和约束即可，只有想覆盖默认选择时才点名技能。
- **完成条件含糊。** 「做得更好」让 `/loop` 无从检查。给出能判定通过或失败的命令或产物。
- **一开始就说出自己对原因的猜测。** 你指向哪里，智能体就会去哪里找。先让它复述问题，再告诉它你的直觉。
- **直接接受第一个设计。** 只尝试一次，就会把模型最先想到的方案定死。要求制作原型或使用 `/architect`，再根据证据做选择。
- **反复打磨抽象计划。** 对没有代码支撑的计划做对抗式评审，容易凭空想象出永远不会发生的风险。先用原型解决未决问题，再评审做出来的东西。
- **让并行智能体共用同一棵工作树。** 它们会互相覆盖，谁也说不清哪个智能体改了什么。可以使用云端智能体，或者说明「每次尝试使用独立的工作树」。
- **还没确认循环可信就让它自动运行。** 一个不能自行验证工作的循环，只会更快地产生未经检查的工作。先确保验证技能可用。
- **轻信未经核查的数字。** 缓存预热或某条代码路径未执行，都可能造成加速的假象。使用或发布数字前，先运行 `/benchmark-checklist`。
- **反复手动纠正同一个错误。** 在聊天里纠正一次，只能帮到这次运行。`/correct` 会直接改进仓库，防止后续运行重蹈覆辙。
- **用 `/arena` 扩大覆盖范围。** `/arena` 会按同一份设计或编码任务说明做多次尝试，再选出一个基础方案，融合各方所长。`/swarm` 会划分任务块或分派预先声明的参赛方案，再汇总成一份报告。
- **接受每一条评审意见。** 机器人和人提交的评论里都混杂着真正的问题和干扰信息。`/interrogate` 只会保留重跑后能证实的发现，并列出舍弃了什么以及原因。无论是保留还是舍弃，你都可以推翻它的判断。
- **把 `auto` 当成模型标识符。** `auto` 和 `inherit-parent` 都表示「省略模型字段，让子智能体继承父会话的模型」。各角色的说明见[设置 pstack](./01-setup.md)。
- **构建通过就报告成功。** 构建只能证明代码可以编译。要求运行真实命令、走一遍实际流程、读取存储的值或查看性能分析结果，并让智能体在回复中附上证据。
- **徒手编写 `SKILL.md`。** 使用[编写或修改技能操作手册](../../skills/poteto-mode/playbooks/authoring-a-skill.md)，确保经过验证和评审。

本指南到此结束。如果你是跳着读的，请回到[设置 pstack](./01-setup.md)，实际运行一项任务。多动手，才能养成这些习惯。

返回[指南目录](./README.md)。
