# 实现变更并清理代码差异

各类实现任务的操作手册都遵循同一条规则。你说清楚观察到了什么，操作手册负责要求提供证据。本页会介绍几类常见实现任务的提示词该怎么写，再介绍如何养成清理习惯，让代码差异便于评审。

## 按任务类型把已知信息写进提示词

修复缺陷时，描述症状并要求先复现。

```text
/poteto-mode this command emits two records after a retry. repro first, then fix and verify.
```

开发新功能时，说明期望的行为和必须保持不变的部分。

```text
/poteto-mode add a --json flag. text output stays byte-identical. verify both forms.
```

重构时，要求先确定当前行为，再调整结构。

```text
/poteto-mode move parsing into one module, zero behavior change. record the current output first and prove it's unchanged after.
```

处理性能问题时，给出测量数据，别只凭感觉描述。

```text
/poteto-mode startup takes 1.8s on this fixture. trace it, fix the measured cause, show me before and after.
```

这些提示词会分别匹配相应的操作手册（[修复缺陷](../../skills/poteto-mode/playbooks/bug-fix.md)、[开发功能](../../skills/poteto-mode/playbooks/feature.md)、[重构](../../skills/poteto-mode/playbooks/refactoring.md)、[性能问题](../../skills/poteto-mode/playbooks/perf-issue.md)）。手册会补上你没有写出的步骤，例如修复前先复现，实现前先明确数据结构，重组代码前先锁定当前行为，优化前先做性能分析。

如果想持续改善一项指标，可以使用[爬山优化操作手册](../../skills/poteto-mode/playbooks/hillclimb.md)。给出指标、目标和最少尝试次数，它就会固定测量框架，循环验证假设，每次只验证一个。它会保留带来改善的改动，撤销其余改动。

两份性能相关的操作手册都会使用 [`/benchmark-checklist`](../../skills/benchmark-checklist/SKILL.md) 核查数据。「性能问题」会核查基线和此后每次测得的数据，「爬山优化」会在固定测量框架之前先核查框架本身。[验证与交付](./06-verify-and-ship.md#vet-a-measured-number-with-benchmark-checklist) 介绍了什么时候需要自己输入这个命令。

有时你想先查明原因，暂缓修复。如果症状正在出现，例如内存泄漏、空闲时 CPU 忙等或画面异常，[运行时取证操作手册](../../skills/poteto-mode/playbooks/runtime-forensics.md) 会在运行中的进程里加入检测手段。如果已经采集了性能分析文件，[跟踪记录取证操作手册](../../skills/poteto-mode/playbooks/trace-forensics.md) 会读取文件，把热点栈帧映射回源代码。两者都只返回诊断结果，不做修复。

```text
/poteto-mode here's a cpuprofile from the slow startup. tell me where the time goes and which source lines own it. no fix yet.
```

## 用 `/tdd` 先写会失败的测试

如果某个缺陷很容易在本地用测试验证，整段提示词可以只有两个词。

```text
/tdd implement
```

有了上下文，这就够了。[`/tdd`](../../skills/tdd/SKILL.md) 会写出一个最小测试，让它因预期的原因失败，再编写修复代码，最后重新运行测试。如果写测试需要大范围搭建测试框架，或依赖脆弱的模拟对象，技能会说明情况，改用最接近目标且能实际运行的检查。如果运行一条真实命令能提供更有力的证据，就不必强求写测试。

## 点名加载 TypeScript 规则

[`typescript-best-practices`](../../skills/typescript-best-practices/SKILL.md) 把类型系统原则落实为具体规则，包括使用可辨识联合、在边界处使用 `unknown`、穷尽所有变体，以及从模式定义推导类型。它不会自动加载。记得主动输入 `/typescript-best-practices`，只要任务涉及 `.ts` 或 `.tsx` 文件就要这样做。

## 提交前先清理

[创建 PR 操作手册](../../skills/poteto-mode/playbooks/opening-a-pr.md) 会在每次提交前对代码差异运行 `/deslop`，poteto-mode 则会用 [`/unslop`](../../skills/unslop/SKILL.md) 清理 PR 描述和提交说明正文。`/deslop` 随 `cursor-team-kit` 插件提供，pstack 中没有这个技能。如果你没装它，也可以用平实的语言要求达到同样的效果，比如删掉复述代码的注释、缺乏依据的防御性检查、已经走不到的兼容逻辑，以及不相关的改动。

处理文稿时，可以告诉 `/unslop` 要处理的对象和额外要求。

```text
/unslop the readme changes, no emdashes
```

你会慢慢形成自己的简短说法。即使提示词简短到只有 `unslop that, tighten it`，技能也能理解意图。

## 用 `/no-comments` 清理注释

注释值得单独检查一遍，最好交给没写过这些注释的智能体。作者会像你维护自己写的注释那样，为自己的注释辩护。所以在评审前，让另一个评审者来看看这些注释。

```text
/no-comments the diff
```

[`/no-comments`](../../skills/no-comments/SKILL.md) 会启动只读评审者 [Comment Sicko](../../agents/comment-sicko.md)。它只保留少数几类注释，包括许可证头、公共 API 的文档注释、解释代码本身无法说明的事情的链接，以及说明哪些行为受制于你无法修改的外部依赖的注释。其他注释全部删除。如果让人意外的行为出在你自己的代码里，相关注释就不能例外保留。它会被标记为需要重构的地方，`/no-comments` 会从根源上解决它认可的重构项。如果注释声称存在某项约束，例如「不可删除」，技能会提议把这项约束写成类型、测试或 lint 规则。无论采用哪种办法，注释都会删掉。

记清三个技能的分工。`/deslop` 清理代码里的冗余内容，`/unslop` 清理文稿里的冗余内容，`/no-comments` 把注释交给没写过这些注释的评审者。

**常见误区** 清理是必要的工作。代码差异里充斥着复述代码的注释和多余的防御逻辑，评审者会觉得工作还没做完。下一个缺陷也可能就藏在这些多余的代码里。如果感觉改动有些臃肿，请在提交前就说 `deslop it`，别等评审时再让别人指出来。

下一页 [验证与交付](./06-verify-and-ship.md)。
