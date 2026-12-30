---
name: code-review
description: "从固定点（commit、branch、tag 或 merge-base）开始，按 Standards（代码是否符合本仓库记录的编码标准？）和 Spec（代码是否符合来源 issue/spec 的要求？）两个轴线审查变更。两个审查会在并行子代理中运行，并并排报告。适用于用户想审查 branch、PR、进行中的变更，或要求“review since X”时。"
---

从用户指定的比较基准开始，分别审查变更的两个方面。

- **Standards** 检查代码是否符合本仓库明文规定的编码规范。
- **Spec** 检查实现是否符合来源 issue 或规格说明的要求。

并行启动两个子代理，各自负责一项审查，最后汇总结果。每个子代理都必须使用全新的上下文窗口启动，避免两项审查相互影响。

Issue tracker 应该已经提供给你；如果没有，请让用户运行 `/setup-matt-pocock-skills`。

## 流程

### 1. 确定比较基准

以用户指定的提交 SHA、分支名、标签、`main` 或 `HEAD~5` 等为基准。用户没有指定时，先询问。

用 `git diff --merge-base <fixed-point>` 查看从共同祖先到当前工作区的变更。再用 `git ls-files --others --exclude-standard` 列出 Git 未忽略的未跟踪文件，把这些文件的内容也纳入审查。用 `git log <fixed-point>..HEAD --oneline` 记录提交列表。

启动子代理前，先用 `git rev-parse <fixed-point>` 确认基准可以解析，再确认上述两类变更合起来不为空。基准无效或没有变更时就停止并说明原因。

### 2. 找到 spec 来源

按以下顺序寻找来源 spec：

1. Commit messages 中的 issue references（`#123`、`Closes #45`、GitLab `!67` 等），按 tracker doc 中的 workflow 获取。
2. 用户作为 argument 传入的 path。
3. `docs/`、`specs/` 或 `.scratch/` 下与 branch name 或 feature 匹配的 spec 文件。
4. 如果什么都找不到，询问用户 spec 在哪里。如果用户说没有 spec，**Spec** sub-agent 跳过并报告 “no spec available”。

### 3. 找到 standards 来源

搜索 repo 中所有记录代码应该如何写的文件。当 `CODING_STANDARDS.md` 或 `CONTRIBUTING.md` 存在时，必须列入清单。

在 repo 自己记录的 standards 之外，Standards 轴线始终带有下面的 **smell baseline**：一组固定的 Fowler code smells（_Refactoring_ 第 3 章），即使 repo 没有任何约定也适用。有两条规则：

- **The repo overrides.** 已记录的 repo standard 永远优先；如果它认可 baseline 会标记的东西，就压制该 smell。
- **Always a judgement call.** 每个 smell 都是带 label 的 heuristic（例如 "possible Feature Envy"），不是硬性违规；和这里的其他 standard 一样，跳过 tooling 已经强制检查的内容。

每个 smell 按 _what it is_ -> _how to fix_ 读取，并对照 diff：

- **Mysterious Name**：function、variable 或 type 的名称没有说明它做什么或装什么。-> rename it；如果找不到诚实名称，设计本身可能浑浊。
- **Duplicated Code**：同一 logic shape 出现在多个 hunk 或 file 中。-> 抽出共享形状，让两边调用。
- **Feature Envy**：method 访问另一个 object 的 data 多于自己的 data。-> 把 method 移到它羡慕的数据上。
- **Data Clumps**：同几组 fields 或 params 总是一起出现。-> 包成一个 type 来传。
- **Primitive Obsession**：primitive 或 string 代替了值得拥有自有 type 的 domain concept。-> 给该 concept 一个小 type。
- **Repeated Switches**：对同一 type 的相同 `switch`/`if` cascade 在改动中重复。-> 换成 polymorphism，或共享一个 map。
- **Shotgun Surgery**：一个 logical change 迫使 diff 分散修改很多文件。-> 把一起变化的东西收拢进一个 module。
- **Divergent Change**：一个 file 或 module 因多个无关原因被修改。-> 拆分，让每个 module 只因一个原因变化。
- **Speculative Generality**：为 spec 没有的需求增加 abstraction、params 或 hooks。-> 删除它，inline 回来，直到有真实需要。
- **Message Chains**：caller 不该依赖的长链式导航 `a.b().c().d()`。-> 把这段导航藏到第一个 object 的一个 method 后面。
- **Middle Man**：class 或 function 基本只是在继续委托。-> 删掉它，直接调用真实目标。
- **Refused Bequest**：subclass 或 implementer 忽略或 override 了继承来的大部分内容。-> 去掉 inheritance，使用 composition。

### 4. 并行启动两个子代理

同时发起两项审查，在前台等待并汇总报告。每个子代理都必须使用全新的上下文窗口启动。

**交给 Standards 子代理的材料和指令**

- 第 1 步中查看差异和列出未跟踪文件的两条命令，以及提交列表。
- 第 3 步找到的规范文件列表，以及**第 3 步的代码异味检查清单全文**。子代理无法从其他地方读取这份清单。
- 按文件和相关差异片段逐项报告。对每一处违反明文规范的改动，注明规范所在的文件和具体规则。对检查清单中的每一处可疑代码异味，写明名称并引用相关差异片段。区分硬性违规与需要判断的问题。违反明文规范可以判为硬性违规，代码异味始终只作为判断提示。仓库的明文规范优先于检查清单。跳过工具已经强制检查的内容。

**交给 Spec 子代理的材料和指令**

- 第 1 步中查看差异和列出未跟踪文件的两条命令，以及提交列表。
- 规格说明的路径或已经取得的正文。
- 逐项报告三类问题。哪些要求没有实现或只实现了一部分？哪些行为超出了需求范围？哪些要求看似已经实现，但实现方式可能有误？每项发现都要引用规格说明中的对应原文。

缺少规格说明时，跳过 Spec 审查，并在最终报告中说明。

### 5. 汇总

在 `## Standards` 和 `## Spec` headings 下展示两个 reports，可原样或轻微清理。**不要**合并或重新排序 findings；这两个轴线刻意保持分离（见 _为什么是两条轴线_）。

最后用一行总结：每个轴线的 findings 总数，以及每个轴线内最严重的问题（如果有）。不要跨轴线选一个总冠军；分离就是为了避免这种 reranking。

## 为什么是两条轴线

一个变更可能通过其中一个轴线，但失败在另一个轴线：

- 代码符合所有 standard，但实现了错误的东西 -> **Standards pass, Spec fail.**
- 代码完全符合 issue 要求，但破坏了项目约定 -> **Spec pass, Standards fail.**

分开报告能避免一个轴线掩盖另一个轴线。
