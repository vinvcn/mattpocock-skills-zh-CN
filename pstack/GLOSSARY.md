# pstack 领域术语表

pstack 把工程任务拆成有明确完成条件的步骤。用下面的例子看看几个术语怎样连起来。翻译和保留英文的规则另见[翻译术语表](./TRANSLATION-GLOSSARY.md)。

> 用户说“聊天列表每隔 750 毫秒就自己滚一下。先复现，再修好，最后给我看证据。”主对话选用[修复缺陷](./skills/poteto-mode/playbooks/bug-fix.md)操作手册，先在实际界面观察滚动位置，再安排调查和修复。测试通过只能说明测试覆盖的行为正确。还要回到同一界面，确认静置时位置不再变化。

## 语言

### 任务如何推进

**技能（Skill）** 是一份有名称、用途和调用条件的指令，正文保存在 `SKILL.md`。有些技能负责一项具体工作，例如 [how](./skills/how/SKILL.md) 解释运行过程。另一些技能负责组织工作，例如 [poteto-mode](./skills/poteto-mode/SKILL.md) 选择操作手册。

**模式（Mode）** 规定智能体处理一类任务时遵循的工作方式。在 Cursor 中，只给当前消息附加技能与把技能设为持续生效的自定义模式，作用范围不同。见[提示词与模式](./docs/guide/02-poteto-mode.md)。

**操作手册（Playbook）** 针对一种任务规定步骤、验证方法和交付要求。每份手册放在 [playbooks/](./skills/poteto-mode/playbooks/) 中，由主对话选择。例如，追踪一次性能问题用 [Perf issue](./skills/poteto-mode/playbooks/perf-issue.md)，围绕一个目标反复优化指标用 [Hillclimb](./skills/poteto-mode/playbooks/hillclimb.md)。

**工程原则（Principle）** 提供在某个决策点判断方案的依据。例如，[修复根因](./skills/principle-fix-root-causes/SKILL.md)要求追溯到系统最先出错的地方。每条原则都有独立技能文件，便于不同手册引用。参见[全部原则](./README.md#工程原则)。

### 谁来完成任务

**操作者（Operator）** 是提出目标、接收结果并对需要人决定的事项作出选择的人。即便任务由智能体转交，操作者仍然是最初委托工作的人。

**主对话** 接收任务，负责选择手册、记录待办、分派工作和核验结果。**子智能体（Subagent）** 在全新的上下文窗口中处理明确委派的任务。**执行智能体（Worker）** 负责分到的一部分实现、调查或测量工作，**评审智能体** 则核查方案或证据。参见 [poteto-agent](./agents/poteto-agent.md) 和 [Comment Sicko](./agents/comment-sicko.md)。

**角色（Role）** 表示要做的工作。**模型标识符（Model slug）** 表示交给哪个模型。**推理预算（Reasoning budget）** 用来调整各角色的推理级别。[setup-pstack](./skills/setup-pstack/SKILL.md) 维护这些配置。

**评审小组（Panel）** 由多个独立执行或评审任务的模型组成。[arena](./skills/arena/SKILL.md) 让多方试做同一任务并整合方案。[swarm](./skills/swarm/SKILL.md) 可以分片并行或安排竞赛。[interrogate](./skills/interrogate/SKILL.md) 集中查找有运行证据的问题。

### 用什么证明结果

**完成条件（Predicate）** 是一个能判断真假的具体条件。例子里可以检查“静置期间滚动位置是否保持不变”。**基线（Baseline）** 是变更前、在可比条件下测得的结果。**证据（Evidence）** 是能复查的输出，例如修复前后的录屏、失败和通过的测试、跟踪记录或脚本输出。

**功能地图（Feature map）** 记录某项功能的入口、操作方法、可观察结果和验证办法。**控制适配器（Control adapter）** 把这些步骤对应到实际平台的交互工具上。应用行为变化后，用 [maintain-verification-skill](./skills/maintain-verification-skill/SKILL.md) 核验地图。

**形式化验证（Formal verification）** 把待验证的性质写进模型或证明中。检查的结论取决于模型与实际代码的对应关系。[statechart](./skills/statechart/SKILL.md) 可以把 TLA+ 模型或 Lean 4 证明画成图，标注违反性质的路径或未证明的部分。

**决策记录（Decision trail）** 按时间追加每次重要选择、理由、证据位置和结果。[show-me-your-work](./skills/show-me-your-work/SKILL.md) 使用 TSV，长任务交接后仍可逐行复核。

### 从评审到合并

**PR 栈（PR stack）** 是一组按依赖关系排列的 PR。栈底的 PR 以主干为目标，其上的 PR 依赖下方的改动。**最新提交（Head）** 标识分支当前的版本。提交变化后，要按[合入操作手册](./skills/poteto-mode/playbooks/shipping.md)判断原有验证结论是否仍适用。

**就绪待合并（Merge-ready）** 表示合并所需的条件已经满足。**已合并（Merged）** 表示变更确实进入目标分支。只进入合并队列时，仍需查询最终结果。

## 术语间关系

- 操作者给出目标，主对话选定操作手册。每一步都可以引用技能和工程原则。
- 任务可分给多个子智能体。主对话核查执行结果，验证者用真实产物检查完成条件。
- 合并有依赖的 PR 时，从栈底开始，只合入连续通过验证的部分。中间的 PR 未通过，上面的 PR 即使已经通过也要等待。

## 容易混淆的说法

- [how](./skills/how/SKILL.md) 查现在怎样运行，[why](./skills/why/SKILL.md) 查当初为什么这样设计。[teach](./skills/teach/SKILL.md) 把两类材料组织成讲解。
- [recall](./skills/recall/SKILL.md) 跨会话恢复某个主题的背景，[ketchup](./skills/ketchup/SKILL.md) 只回顾当前对话中自用户上次发言以来的变化。[接手续办](./skills/poteto-mode/playbooks/session-pickup.md) 则要继续执行一项具体工作。
- [Benny](./automations/benny/README.md) 是单独配置的自动化包。分诊、复现与修复都受其权限和证据规则约束。安装 pstack 不会启动 Benny。
