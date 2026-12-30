# pstack 使用指南

使用 pstack 时，放手让智能体处理细节，效果最好。你只需说清楚想做什么，以及如何判断任务已经完成。`/poteto-mode` 会选择合适的操作手册，在执行各个步骤时按需调用其他技能，并向你展示证据。本指南用贴近实际的提示词带你养成这个习惯。

你将学到以下内容。

1. [设置 pstack](./01-setup.md)。安装插件，选择模型。
2. [用 `/poteto-mode` 分派任务](./02-poteto-mode.md)。给出目标，看看它如何选择操作手册。
3. [理解代码](./03-understand.md)。先做只读调查，再用 `/how`、`/why`、`/teach` 和 `/recall` 了解情况，之后再动手改代码。
4. [设计变更](./04-design.md)。趁代码还没定型，使用 `/architect`、`/arena`、`/swarm`、`/interrogate`，制作原型并制订计划。
5. [实现变更并清理代码](./05-build-and-clean.md)。了解各类实现任务的操作手册，以及 `/tdd`、`/unslop` 和 `/no-comments`。
6. [验证与交付](./06-verify-and-ship.md)。在真实应用中证明行为符合预期，用形式化验证检查测试难以覆盖的情况，用 `/benchmark-checklist` 核查数据，再创建一个范围明确的 PR，一直跟进到合并。
7. [让智能体在夜间继续工作](./07-overnight.md)。先建立信任再启动循环，约定夜间任务的执行条件，留下可供审核的决策日志，再借助 Projects 和自动化让多个智能体协同工作。
8. [用原则名称引导智能体](./08-principles.md)。掌握 24 条原则的名称，随时调整智能体执行任务的方向。
9. [按需定制 pstack](./09-make-it-yours.md)。创建自己的模式，用 `/correct` 解决反复出现的错误，学习如何测试技能变更。
10. [实用示例与常见误区](./10-recipes-and-pitfalls.md)。获取可直接复制的提示词，了解应当避免的错误。

初次阅读时，建议按顺序读完。之后每一页都可以单独查阅。

遇到困难，或者不知道该用哪个技能时，输入 [`/poteto-help`](../../skills/poteto-help/SKILL.md)，再写上你的问题。

```text
/poteto-help which skill should i use to review this branch?
```

它会回答你的问题，给出一段可以直接发送的提示词，并附上答案所依据的技能或指南页面链接。运行 pstack 确实要消耗 token，所以它会等你准备好后自己发送提示词，不会直接开始执行任务。只有你主动输入命令时它才会运行。

## 如果只记住一件事

用自己的话告诉智能体目标是什么，以及如何检查结果。

```text
/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

无需指定操作手册或列出技能。「先复现」加上一个可以检查的结果，已经足够让 `/poteto-mode` 判断该怎么做。它会匹配到「修复缺陷」操作手册，将步骤复制到待办清单中，每执行到一个步骤就调用相应的技能。

下一页 [设置 pstack](./01-setup.md)。
