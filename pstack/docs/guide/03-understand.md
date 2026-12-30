# 先理解代码，再动手修改

不理解代码就动手改，很容易让隐蔽的回归问题随版本一起发布。对你和智能体来说都是如此。智能体做错事通常有两个原因，要么误解了你的需求，要么缺少正确完成工作所需的上下文。[提示词该写什么](./02-poteto-mode.md#what-goes-in-a-prompt) 解决了第一个问题，本页解决第二个。

pstack 提供四种了解代码的途径。`/how` 解释代码现在做了什么，`/why` 追查代码为什么写成这样，`/teach` 把两者融合成一份讲解，`/recall` 帮你找回自己近期围绕某个主题积累的上下文。每种方式都会让智能体用你能核对的语言解释自己的理解。即使它比你更熟悉代码，你也能借此监督它。

![侦探用放大镜研究机器蓝图，机器人在旁边取来案卷。她身后的证据板把 /how 和 /why 下面的线索串在一起。](./images/understanding.jpg)

## 从只读调查开始

原因不明时，先要调查结果，暂缓修复。

```text
/poteto-mode investigate why background jobs time out every few hours. give me what we know, what data you used, and your best hypotheses. don't change any code yet.
```

「先别改任何代码」会把任务交给[调查操作手册](../../skills/poteto-mode/playbooks/investigation.md)。它会追踪代码，遇到关于动机的问题还会调用 `/why`，最后给出注明出处的解释。如果问题是如何在几个选项之间取舍，它会给出建议并附上权衡表。问一句「你用了哪些数据」，能让智能体区分证据和猜测。调查结果指向某种修复方案后，再开启一个新任务实施修复。

## 用 `/how` 追踪行为

```text
/how do we dedupe notifications? is there an n+1 when we look up subscribers?
```

直接问你真正关心的问题。[`/how`](../../skills/how/SKILL.md) 会阅读代码，像带你熟悉子系统的资深工程师一样作答，讲清运行时流程、关键类型和容易忽略的细节。它会启动一个只读子智能体，由它探索代码并写出解释。

## 用 `/why` 追溯历史

```text
/why was the retry limit set to five? does the reason still hold?
```

[`/why`](../../skills/why/SKILL.md) 从历史记录中寻找答案，避免仅凭代码猜测。它会阅读最初引入这段代码以及随后每次修改时的提交和 PR 讨论。线索不足时，还会查找其他来源。回答会引用作者的原话，明确标出智能体自己的推断，并说明记录里还有哪些问题没有答案。毕竟，「没人写下原因」本身也是一种答案。

这两个技能可以自然地搭配使用。如果你怀疑眼前的混乱有历史原因，`do why first then how` 就是个好提示词。

## 用 `/teach` 真正弄懂代码

```text
/teach me how this PR changes retries. convince me it fixes the cause and not the symptom.
```

如果只有摘要还不够，就用 [`/teach`](../../skills/teach/SKILL.md)。它会运行 `/how` 和 `/why`（小改动可能只需其中一个），把发现串成通俗的讲解，配上一张张图，逐步深入。「说服我」这个提法值得反复使用。它会让智能体给出可供你检验的论证，避免走马观花地介绍一遍。

你也可以让智能体解释它自己的选择。

```text
/teach me why you implemented it this way and not with a queue. what did you trade off, and why?
```

讲解对智能体和你同样有帮助。智能体一旦必须解释自己的工作，就得读懂代码，为每个说法找出证据，不能只凭信心下个结论就继续往下走。

## 用 `/recall` 找回自己的上下文

```text
/recall catch me up on the export work from last week
```

[`/recall`](../../skills/recall/SKILL.md) 会查阅你自己最近的聊天和共享记录（issue、以往的修复、仍在报出的错误），用一份简报说明目前进展和接下来的工作。旧聊天里包含新智能体所缺少的上下文。如果要围绕老话题开始新工作，先加载这部分上下文，再交给它新的输入。

```text
/recall my work on the virtualized list from yesterday, then read this bug report.
```

如果你想恢复某个特定的聊天，请用下面的「接续会话」操作手册，`/recall` 适合按主题回顾。

## 用「接续会话」接手之前的工作

另一个智能体（也可能是上周的你）在某个分支上干到一半就停下了，这时可以这样说。

```text
/poteto-mode take over this branch. read the decision log, figure out what's done, and continue from there. don't redo finished work.
```

[接续会话操作手册](../../skills/poteto-mode/playbooks/session-pickup.md) 以前人留下的记录为准。它会还原分支状态和已有决策，指出从哪里继续，并对照最初目标核验接手时得到的结论，省去从头推导一切的工夫。

**常见误区** 别因为「反正智能体会读代码」就跳过本页介绍的技能。如果智能体没追踪清楚代码的运行逻辑就开始修改，很可能在第一个看着说得通的地方把症状处理掉。先运行 `/how` 比事后再修第二个缺陷更省事。

下一页 [设计变更](./04-design.md)。
