---
name: show-me-your-work
description: "为耗时长或无人值守的工作保留可核查的决策记录。用 TSV 日志，每行写一项决定，包括做法、理由、证据和结果。默认留在本地，评审者需要靠记录判断结果是否可信时才提交。适用于 /show-me-your-work、自主运行、分阶段运行，或用户离开后再回来评审的工作。"
disable-model-invocation: true
---

# 展示决策过程

只维护一份权威日志。

## 格式

使用单个 TSV 文件，每个决定一行。单元格内不换行。证据只填引用位置，别写长段说明。

新建日志时复制 `references/decision-log-template.tsv`（表头行）。各列含义如下。

- **ts.** ISO8601 时间戳。
- **phase.** 所处阶段或工作方向。
- **decision.** 选了什么或做了什么，一行写完。
- **why.** 用平实的语言解释理由。如果依据某条原则，就说清这条原则怎么影响了决定，别只贴个术语标签。
- **evidence.** 足以证明所述内容的链接或路径，例如提交 SHA、PR 编号、`file:line`，或产物、追踪文件、截图的路径。不要写成一段话。
- **result.** 结果或判断条件的状态，例如 `tests green`、`reverted`、`pixel-diff 0`、`INCONCLUSIVE`、`open`。

下面的示例用日常语言记录，方便评审者一眼看懂。

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass
2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
```

## 写入一行

就像告诉同事你做了什么一样写日志。用平实的语言写具体动作，避免 AI 腔和抽象行话（**unslop** 技能也适用于日志文字）。

使用辅助脚本 `scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`。它会填入 `ts`，首次使用时写表头，去掉多余的制表符和换行符，并在以 `=`、`+`、`-` 或 `@` 开头的单元格前加单引号。也可以直接用 `printf` 追加一行，但如果内容由程序生成或用户提供，也必须留意这些字符。

记录决策点和检查点，无需记录每个动作。包括岔路上选了哪条路、完成了哪个单元及验证结果、什么触发了转向或回退、遇到什么阻碍、修复了哪项检查。循环任务每轮记一行。琐碎或一目了然的事情可以跳过。

一次运行指智能体的一段对话，包括后续各轮和对话摘要。接手先前任务、换一个智能体或新开聊天，都算新的一次运行。向已有记录的日志追加内容时，首行的阶段写 `start`。如果另一次运行已插入 `start` 行，当前运行再次写入的第一行也要这样标记。因此，后续轮次继续写日志前，先读最后几行，确认是否有其他运行写过。`start` 行写明此前那些由其他运行写入的行所覆盖的 `ts` 范围，证据栏标识本次运行，例如智能体 ID。阶段 `start` 不作他用。

## 保存位置

默认把日志作为工作产物留在本地。放在工作目录的 `decisions.tsv`。多项工作并行时放在 `.audit/<task-slug>.tsv`，不要纳入 Git。

只有任务复杂到评审者需要靠决策记录才能信任结果时，才提交日志。

## 规则

- 只追加。判断错误就新增一行更正，不修改或删除历史。
- 优先使用已提交脚本生成的证据，少用临时手工材料（参见 **encode-lessons-in-structure** 原则技能）。

## 对照会话记录核查日志

运行结束、交付之前，核查日志是否属实。到当前工作区的 `agent-transcripts/` 目录读取本次运行的会话记录（系统提示词给出了路径）。不要用通配符遍历 `~/.cursor/projects/*/`，那会读到无关的私人对话。逐段核对本次运行的记录与实际经过。每段从本次运行的某一条 `start` 行开始。如果日志由本次运行创建，第一段从首行开始。遇到其他运行的下一条 `start` 行时，本段结束。

- 检查每行能否对应真实的决定或行动。
- 检查每行证据能否打开，能否证明该行的说法。
- 如果影响结果的选择、方向调整或放弃的方案没有记录，就补上。

以事实为准，更正日志。核查期间不能编辑或移除任何已有行，哪怕是编造的行。某行找不到对应的真实决策或行动，或说法、证据有误，就新增一行写明实际经过，给出可查的证据，取代旧结论。无需主动核查本次运行各段以外的行。如果当前工作已证实其中某行有误，也按同样方式追加更正。

## 跨模型复核记录

交付前，用全新的上下文窗口启动一个子智能体，选用与执行工作时不同厂商的模型。不能用自我评审代替。让它阅读核查记录与本次运行的会话，指出用户需要留意的地方。只查不妥和有风险之处，无需重做任务。按 **poteto-mode** 技能的“子智能体”一节，为每个子智能体选择适合任务的推理级别。

- 日志里证据不足或没有证据的决定。
- 跳过的验证步骤，或声称已做却在会话中找不到证明的步骤。
- 回头看有风险的选择（过早下结论、范围扩大、只掩盖症状）。
- 用户粗略浏览时容易错过的遗漏。

只要本次运行生成了决策记录，每次回复都要以“Attention”一节收尾。首行单列评审模型（`reviewed by <model>`），再逐条列出提醒，指向具体行或时刻。可以写“No flags”，但模型名不能省略。

## 阅读记录

从上往下读，沿证据引用抽查。GitHub 会把已提交的 TSV 渲染成表格。终端里用 `column -s$'\t' -t decisions.tsv` 查看。

## 与其他技能配合

其他技能需要核查记录时，直接按名称引用本技能，由这里统一规定格式。不要另定格式，也不要重复列出各列。
