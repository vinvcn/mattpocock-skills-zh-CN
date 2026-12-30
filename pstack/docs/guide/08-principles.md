# 用原则名称引导智能体

pstack 将 24 条原则分别做成了独立的技能。`/poteto-mode` 在每项多步骤任务开始时都会阅读原则索引，应用任务触发的原则，然后在回复中逐一列出应用了哪些原则，以及每条原则改变了哪项决定。

你无需直接调用原则，只需说出它们的名字，就能引导智能体。每个名字都指向一条智能体已经读过的完整规则，所以一句短语就能比一大段指令更准确地调整工作方向。

## 实际如何引导

假设智能体正准备在已有三个适配器的基础上再加一个。

```text
use subtract before you add. delete the obsolete adapters first, then design what's left.
```

假设它因为构建通过就宣称任务成功。

```text
apply prove it works. run the real import flow and show me the written records.
```

假设两组并行尝试即将写入同一个分支。

```text
separate before serializing shared state. give each attempt its own worktree, no locks.
```

这些短语之所以管用，是因为每个短语背后的规则都非常具体。智能体仍然必须在回复中说明，这条规则改变了哪项决定。如果只引用一条原则，却没有对应的决定，就说明它只是提到这条规则，并没有真正应用。

## 24 条原则速览

核心原则决定做多少，以及什么时候该重新考虑设计。

- [偷懒原则（Laziness Protocol）](../../skills/principle-laziness-protocol/SKILL.md)。优先考虑删除，用能解决问题的最小改动完成任务。
- [打好基础（Foundational Thinking）](../../skills/principle-foundational-thinking/SKILL.md)。先选好核心数据结构，再编写逻辑。
- [从第一性原理重新设计（Redesign from First Principles）](../../skills/principle-redesign-from-first-principles/SKILL.md)。把新需求当作从第一天就存在的需求，融入整体设计。
- [质疑前提（Attack the Premise）](../../skills/principle-attack-the-premise/SKILL.md)。如果两次或更多次修复都失败了，先写下它们共同依赖的前提，直接检验该前提，再尝试下一次修复。
- [先删后加（Subtract Before You Add）](../../skills/principle-subtract-before-you-add/SKILL.md)。在现有基础上继续构建前，先移除多余的东西。
- [减轻阅读负担（Minimize Reader Load）](../../skills/principle-minimize-reader-load/SKILL.md)。精简代码层次，减少读者必须在脑中记住的隐式状态。
- [以结果为导向（Outcome-Oriented Execution）](../../skills/principle-outcome-oriented-execution/SKILL.md)。重写时逐步达到目标设计，避免保留过渡期间临时使用的兼容状态。
- [体验优先（Experience First）](../../skills/principle-experience-first/SKILL.md)。当用户得到的结果与实现的便利性发生冲突时，优先考虑用户。
- [充分探索设计空间（Exhaust the Design Space）](../../skills/principle-exhaust-the-design-space/SKILL.md)。没有先例可循时，做两三个可以相互比较的原型。
- [构建可复用的工具（Build the Lever）](../../skills/principle-build-the-lever/SKILL.md)。编写脚本来执行或验证工作，让评审者能重新运行。如果智能体反复手动做同一件事，就让它写出自己需要的工具或技能。凡是脚本能每次按同样方式执行的步骤，就用脚本，把需要判断的事留给智能体。

架构原则决定状态、验证和兼容逻辑应当放在哪里。

- [为领域建模（Model the Domain）](../../skills/principle-model-the-domain/SKILL.md)。把反复出现的规则编码到同一个结构中，避免把条件判断散布在各处。
- [严守系统边界（Boundary Discipline）](../../skills/principle-boundary-discipline/SKILL.md)。在边界处做验证，在系统内部信任类型。
- [严守类型系统约束（Type System Discipline）](../../skills/principle-type-system-discipline/SKILL.md)。让非法状态无法表示。
- [确保操作幂等（Make Operations Idempotent）](../../skills/principle-make-operations-idempotent/SKILL.md)。无论重试多少次，最终都到达相同的状态。
- [迁移调用方后删除旧 API（Migrate Callers Then Delete Legacy APIs）](../../skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md)。在同一轮变更中完成迁移和删除。
- [先隔离，再考虑串行写入共享状态（Separate Before Serializing Shared State）](../../skills/principle-separate-before-serializing-shared-state/SKILL.md)。先设法消除共享，再考虑增加协调机制。

验证原则界定什么才算证据。

- [证明它确实有效（Prove It Works）](../../skills/principle-prove-it-works/SKILL.md)。验证真实产物，避免借助替代品间接推断。
- [修复根因（Fix Root Causes）](../../skills/principle-fix-root-causes/SKILL.md)。在修改代码之前先复现问题，再追踪到根本原因。
- [按可验证的单元安排工作（Sequence Work into Verifiable Units）](../../skills/principle-sequence-verifiable-units/SKILL.md)。每个小单元都以一次检查收尾，然后才开始下一个。
- [测试可观察行为，避免绑定实现（Test Behavior, Not Implementation）](../../skills/principle-test-behavior-not-implementation/SKILL.md)。对代码使用者可以观察到的行为做断言。这样行为失效时测试就会失败，仅更改内部实现时测试仍能通过。
- [解释测量数字（Explain the Number）](../../skills/principle-explain-the-number/SKILL.md)。在相信或报告测量结果之前，说明什么因素限制了数值，并排除测错对象的可能。[`/benchmark-checklist`](../../skills/benchmark-checklist/SKILL.md) 把这条原则转化为七个问题，要求根据实际运行结果作答。

委派原则让并行工作有条不紊。

- [保护上下文窗口（Guard the Context Window）](../../skills/principle-guard-the-context-window/SKILL.md)。把大批量阅读任务交给子智能体，主会话只保留得出的结论。
- [别停下来等人（Never Block on the Human）](../../skills/principle-never-block-on-the-human/SKILL.md)。对可逆的工作，先继续执行，再展示结果。

最后还有一条关于原则本身的原则。

- [把经验落实到结构中（Encode Lessons in Structure）](../../skills/principle-encode-lessons-in-structure/SKILL.md)。把你已经说过两次的建议转化为 lint 规则、检查或脚本。[`/correct`](../../skills/correct/SKILL.md) 会在整个仓库中应用这条原则，详见[按需定制 pstack](./09-make-it-yours.md#fix-the-environment-with-correct)。

不必背下这份清单。现在先浏览一遍，等发现智能体做了某件本可用这里的一条原则避免的事，再回来查阅。用过几次，自然就记住了。

下一页 [按需定制 pstack](./09-make-it-yours.md)。
