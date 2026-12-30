---
name: statechart
description: "用 TLC 检查 TLA+ 模型，或检查 Lean 4 证明，并绘制 Mermaid 图。针对 TLA+ 报告触发缺陷的最短路径，针对 Lean 4 用平实的语言展示引理图、证明树、证明缺口、失败步骤、原生代码和自定义公理。用户调用 /statechart 时使用。"
disable-model-invocation: true
---

# 状态图

用操作者熟悉的说法，绘图展示 TLA+ 系统如何在状态间转换，或 Lean 4 证明如何成立。

## 运行

`scripts/statechart` 使用 Node 22.18 至 22.x、Node 23.6 及以上版本、Bun 1.1.5 及以上版本或 Deno 2.0 及以上版本运行 `scripts/statechart.ts`。在原生 Windows 上，使用 Node 22.18 至 22.x 或 Node 23.6 及以上版本运行 `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts`。第一个位置参数决定使用 TLA+ 还是 Lean 4 模式。两种模式下 `--out DIR` 都必须指向新目录或空目录。

### TLA+ 模型

在仓库外的临时目录中编写 TLA+ 规约及其配置，然后运行以下命令。

```sh
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

首次运行 TLA+ 时会通过 mise 安装 TLC 和 Java，需要访问网络。`--tactics` 仅适用于 `.lean` 文件，传入 `.tla` 文件时会以退出码 2 结束。

### Lean 4 证明

选择一个 `.lean` 文件（Lean 版本固定为 `v4.34.1`），或一个独立的 `.lean` 文件（没有 `lean-toolchain`），运行以下命令。

```sh
<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]
```

- `THEOREM` 接受完整的声明名或 `FILE.lean` 中唯一的点分隔后缀。传入 unsafe 声明或非定理定义时，退出码为 2。
- 将 `--out` 指向仓库外的临时目录，避免在工作区生成图表。省略 `--out` 时，输出写入 `<short-theorem>-proof`，该目录与 `FILE.lean` 位于同一目录。
- `--view FILE` 将用平实语言编写的视图模块应用于 `lemmas.mmd` 和 `proof.mmd`。
- `--tactics` 在 `proof.mmd` 的方框内显示原始 Lean 策略行。
- `--config` 仅适用于 TLA+ 规约，传入 `.lean` 文件时退出码为 2。
- 查找工具链时，先检查 `LEAN_SYSROOT`，再从包根目录查找 `lean` 和 `lake` 是否位于 `PATH`，最后检查 `mise` 通过 `http:lean` 安装并固定在 `v4.34.1` 的版本。解析出的每个二进制文件都必须报告 `v4.34.1`。固定或实际使用其他版本都会以退出码 2 结束。
- 针对 Lake 包运行时会就地调用 `lake setup-file`。`lake setup-file` 会写入 Git 忽略的 `.lake/` 目录，如果包中没有 `lake-manifest.json`，还可能创建该文件。先把 Lake 包复制到临时目录，以免在工作区生成 `.lake/`。

## TLA+ 工作流

### 编写规约

- 将操作者认可的每条规则写成一项 `INVARIANT`。规则可以检查界面、结果、已存储的值或消息。按需添加规则用到的变量，绝不能为让规则成立而放宽要求。
- 将 `Next` 写成多个动作的析取，例如 `YouPressPlay \/ YouPressStop`。否则 TLC 会把每一步都命名为 `Next`。
- 没有后继步骤的状态会违反 `NoDeadlock`，即使它是有效的终止状态。如果某项 `INVARIANT` 或 `PROPERTY` 已经使用了 `NoDeadlock` 这个名称，规则名就改为 `CHECK_DEADLOCK`。在 `Next` 中加入一个不改变终止状态的动作，例如 `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`，并在 `step()` 中为它添加标签。

### 选择 TLA+ 图表形式

把操作者使用的状态标签、箭头标签、阶段、颜色和标题写进 `--view FILE` 模块。该模块导出的 `state(vars)` 决定图表结构。

- 返回字符串会绘制扁平图，例如 `export const state = (v) => (v.paid ? "Paid" : "Paying");`
- 返回数组会绘制父状态，例如 `export const state = (v) => v.main.split(".");`
- 返回对象会为每个键绘制一个并行区域，例如 `export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`

状态标签描述操作者能看到或关心的内容，例如「付款中」或「已持有租约，等待写入」。不要写变量名。在 `vars` 中，TLA+ 序列表示为键从 1 开始的对象，因此 `v.pc[1]` 对应 `pc[1]`。集合表示为数组。

导出 `step(action, from, to)`，根据 TLC 动作名和动作前后的 `vars` 为箭头添加标签。写出操作者看到的事件，例如「你按下播放」或「连接失败」，不要使用代码或 TLA+ 动作名。如果两个动作在图中产生相同的转换，给它们相同的标签，让它们共用一个箭头。

如果某一步有前置条件，在标签后用方括号加上操作者熟悉的说法，例如 `you press play [while the file loads]`。在分区图中，省去涉及其他区域的方括号。命令会自动添加其他区域的条件，例如 `[when Offline]`，自定义方括号会覆盖它们。如果目标状态由没有标签的值决定，就在标签中写明结果，例如「读取名单失败」。

视图还可以导出三个可选属性。

- `group(vars)` 返回阶段名。如果某个图中状态对应的模型状态属于不同分组，该状态就不着色。
- `colors` 将各组名映射到 `blue`、`orange`、`purple`、`yellow`、`teal`、`tan` 或 `pink`。
- `title` 设置图表标题。

让 `state()`、`group()`、`step()` 的返回值只取决于各自的参数。命令对每个模型状态最多分别调用一次 `state()` 和 `group()`，对每一步最多调用一次 `step()`。图表和 `report.md` 都复用这些返回值。

如果某一步前后的状态标签相同，图中就会省略这一步。若操作者必须看到这一步，就把标签拆开。

尽量将箭头控制在 20 个以内。先合并 `state()` 中划分过细的标签。合并行为相似的值，省略操作者不需要了解的细节，例如仍在进行但返回时不会改变任何状态的调用。保留缺陷路径上的每个状态和全部标记。绝不能将 `breaks` 状态变成 `mayBreak`，也不能合并违反不同规则的状态。如果图表仍然过于拥挤，对于不需要的步骤（如全局重置或重复箭头），可用 `null` 作为 `step()` 的返回值。隐藏步骤时遵守四条规则。

- 图中每个状态仍须能从某个初始状态沿箭头到达。
- 图中每个在模型里能继续执行的状态都至少保留一个指向后继状态的箭头。
- 同一箭头代表的步骤要么全部隐藏，要么全部保留，以免缩小箭头的适用条件。
- 在交接时列出隐藏的步骤。

### 阅读 TLA+ 报告

- 如果图中某一状态对应的所有模型状态都违反了规则，就标为 `breaks`，只有部分违反时标为 `mayBreak`。图例按标记列出违反的规则，可能把多条规则合并到一个标记下，因此交接时要说明哪个状态违反了哪条规则。在分区图中，如果包含某个状态的每一种区域状态组合都可能违反规则，就给该状态加上标记。如果一种组合可能违反规则，而其中的状态均未标记，则为该组合中的所有状态加上标记。
- TLC 会继续探索违规状态的后继，因此图表会包含缺陷发生后的状态。无界模型可能永远运行下去。使用较小的常量，或加入 `CONSTRAINT`。
- 使用 `VIEW` 或 `SYMMETRY` 时，TLC 会选一个代表状态来合并等价状态。箭头可能指向代表状态，和该步骤实际到达的状态不同，遇到这种情况 `report.md` 会注明。
- TLC 会检查超出 `CONSTRAINT` 或 `ACTION_CONSTRAINT` 边界的状态是否符合规则，但不会继续探索，也不会检查这些状态是否死锁。只有当某条最短缺陷路径在越界状态结束时，图中才会绘制该状态，`report.md` 会列出这条路径。即使有其他路径到达相同的下一状态，TLC 也会检查被 `ACTION_CONSTRAINT` 排除的步骤执行后规则是否成立。只有当某条最短缺陷路径以该步骤结束时，图中才会绘制这一步。
- 命令按配置原样运行 TLC，使用一个工作线程。发现某条规则被违反后，移除该规则并重新运行 TLC，直至没有规则被违反。首次发现违规后，每次重跑最多探索 100,000 个不同状态。若重跑达到上限或因错误停止，`report.md` 会在「Rules not checked」（未检查的规则）下列出跳过的规则，图中不为其添加标记。这些规则可能成立，也可能被违反。要检查它们，请从配置中移除已被违反的规则或缩小模型。限制状态数的模块会改变 TLC 的变量顺序，因此重跑 `PROPERTY` 可能返回不同的反例。
- `tlc.out` 保存按原配置运行时 TLC 的输出。当图中省略了某条违规规则的缺陷路径时，`tlc-RULE.out` 保存发现该路径那次运行的输出。如果 Java 使用 `-XX:+UseParallelGC` 运行，且 TLC 重复给出第一条警告，`tlc.out` 只记录一次，因为 TLC 在 `-tool` 输出中会省去重复警告。

## Lean 4 工作流

每次运行只对 `FILE.lean` 做一次精化（elaboration），在 `--out` 中最多写入四个文件。

- `lemmas.mmd` 用 `flowchart TD` 绘制定理依赖图，最多 60 个节点。每条引理的短名称上方先显示文档字符串摘要，按单词或分句边界截断。图例注明 `Arrows mean uses`（箭头表示使用关系）。实线边只跨越编译器生成的辅助声明。标有 `via def` 的虚线边跨越用户定义、不透明声明或归纳类型。粗线边标出通往未证明部分的最短路径。
- `proof.mmd` 在定理包含策略步骤时用 `flowchart TD` 绘制证明树，最多 40 个块。方框中省略类型和绑定器的前导内容，并从嵌套的分支拆分中去掉 `mp.` 这类重复的父级前缀。标准 Lean 分支标签 `mp`、`mpr`、`inl`、`inr`、`zero`、`succ`、`nil`、`cons`、`true` 和 `false` 会转为平实的语言。省略 `--tactics` 时，方框会略去原始策略脚本，显示待证命题、新增的局部假设、调用的引理和结果，结果可能是 `Proven`、`Unproven gap (sorry)`、`Failing step`、`Open goal` 或 `Depends on unproven gap`。
- `report.md` 列出审计结论、通往未证明部分的最短路径、全部公理、每个块未经截断的假设、目标和策略脚本、引理陈述，以及仅与目标定理相关的 Lean 诊断信息。
- `facts.json` 存储 `format: 1` 格式的 JSON，来自 `scripts/lean/Extract.lean`。

### 编写 Lean 4 视图

用平实的语言在 `--view FILE` 模块中写入标题、待证命题摘要、组名和分支说明。

- `title` 的值是字符串或 `{ lemmas?: string, proof?: string }`。
- `lemma(info)` 返回用平实语言写成的字符串、`{ label, group?, hide? }`、`null`（隐藏没有问题的辅助引理）或 `undefined`。
- `group(info)` 返回用平实语言写成的子图标题以替换原始模块名，也可返回 `null` 或 `undefined`。
- `branch(info)` 为证明树节点返回用平实语言写成的字符串或 `{ label, detail? }`。`info` 包含稳定的 `id` 值（如 `"root"` 和 `"root.0"`），以及 `goal`、`newHyps`、`tactics`、`lemmas`、`status`、`caseTag`、`rawCaseTag`、`depth`、`isRoot`、`isLeaf` 和 `times`。当 `times > 1` 且被折叠的分支具有不同目标时，`info.goal` 为 `""`，`info.newHyps` 为空。
- `caseLabel(tag, info)` 为拆分出的分支返回用平实语言写成的边标签，也可返回 `undefined`。

编译器强制执行三条可靠性规则。

- 视图不得隐藏目标定理、带有 `sorry` 或失败步骤的任何节点、任何自定义公理、任何原生计算节点，以及任何依赖未证明部分或公理的引理。如果视图试图隐藏其中任何一项，命令以退出码 2 结束。
- 视图不得更改信任类别，也不能把未证明的分支标成绿色。状态类别、红色或琥珀色图形、粗线边和信任标记一律由 Lean 提供的事实决定。
- 当视图隐藏没有问题的辅助引理时，编译器会跨过该引理连接传递依赖边，保留全部公理以确保 `checkAxioms` 与 `Lean.collectAxioms` 仍然一致，并在图例和 `report.md` 中记录隐藏数量。

### 退出码与信任边界

- 退出码 `0` 表示证明已完成，所用公理仅限于 `propext`、`Classical.choice` 和 `Quot.sound`。
- 退出码 `1` 表示审计发现问题，包括 `sorry`、目标定理中有失败步骤、存在未完成的目标、使用了未经检查的原生代码（如 `native_decide` 或 `Lean.ofReduceBool`）或使用了自定义公理。
- 退出码 `2` 表示参数无效、`--view` 导出有误或违反可靠性规则、固定的 Lean 版本不受支持、文件带有 `module` 头、定理缺失或有歧义，或 `checkAxioms` 或 `checkTree` 的不变量检查失败。
- 退出码 `130` 或 `143` 表示 `SIGINT` 或 `SIGTERM` 中止了运行，工作进程组已终止，没有写入任何内容。

提取策略会对包内代码进行精化，因此 Lean 图表用于解释证明，不能代替独立构建或专门的公理验证流程。

## 展示图表

TLA+ 展示 `chart.mmd`。Lean 4 先展示 `lemmas.mmd`，如需深入查看可再展示 `proof.mmd`。统一使用 `mermaid` 代码块。

TLA+ 绘图上限为 TLC 按原配置统计的 500 个状态。超过 500 个状态时，命令只绘制缺陷路径。如果没有违反任何规则，就不写入 `chart.mmd`。命令仍会检查每条规则，`report.md` 会给出状态数和每条缺陷路径。要绘制完整图表，请缩小模型。

操作者要求图片，或图表太大、难以阅读文本时，按 `references/render.md` 的说明使用 Pele 渲染图表。除非操作者要求，否则不要使用其他渲染器。

## 交接

向操作者交付每张图表、对应的 Mermaid 文本，以及将文件重新生成到全新 `--out` 目录的命令。

- 对于 TLA+，每个缺陷另写一行，列出规则、操作者对此规则的原话和 `report.md` 中带编号的路径。说明模型省略了什么，以及 `--view` 隐藏了哪些步骤。
- 对于 Lean 4，先展示用平实语言编写的引理图 `lemmas.mmd`，再附上供深入查看的 `proof.mmd`。列出通往未证明部分的每条路径和 `report.md` 中的退出结论，并注明 `--view` 隐藏的辅助引理。

若 TLA+ 模型描述的是代码，用测试或实际复现的方式在真实代码中逐一重放每条缺陷路径，每个动作对应一步。如果缺陷没有出现，在证明模型无误之前，先按模型有错来处理。
