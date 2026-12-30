# pstack 翻译术语表

通用术语沿用[仓库翻译术语表](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/TRANSLATION-GLOSSARY.md)。本页记录 pstack 译文的实际用词和必须逐字保留的标识。概念之间的关系见 [GLOSSARY.md](./GLOSSARY.md)。

## 已有约定

| 原文 | 中文或保留形式 | 使用范围 |
| --- | --- | --- |
| context window / fresh context window | 上下文窗口 / 全新的上下文窗口 | 派发时明确每个子智能体都要独立启动 |
| plain English | 平实的语言 | 解释表达方式时使用。针对英文语法的具体规则保留英文例词 |
| ticket / issue tracker | 实现任务 / issue tracker、问题跟踪系统 | 跟踪系统中的原始编号和命令不改 |
| Steps / Reference | 步骤 / 参考 | 技能结构性标题 |
| User-invoked / Model-invoked | 保留英文 | 说明谁可以调用，沿用[仓库调用约定](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/docs/invocation.md) |

## pstack 中的用词

| 英文 | 译文 | 用法和来源 |
| --- | --- | --- |
| agent / subagent / worker | 智能体 / 子智能体 / 执行智能体 | [并行协作](./skills/swarm/SKILL.md)中的职责。`Task`、`Agent` 等工具名不译 |
| operator | 操作者 | [执行智能体须知](./skills/poteto-mode/worker.md)里委托工作的人，面对用户时也可直接写“你” |
| skill / mode | 技能 / 模式 | [使用指南](./docs/guide/02-poteto-mode.md)。保留 `-mode` 后缀、文件名和斜杠命令 |
| playbook / principle | 操作手册 / 工程原则 | [模式技能](./skills/poteto-mode/SKILL.md)按英文标题定位文件，索引保留英文名称 |
| reasoning budget / effort | 推理预算 / 推理级别 | [模型设置](./skills/setup-pstack/SKILL.md)里的预算标签、模型标识符、角色键和别名原样保留 |
| panel / judge | 评审小组 / 裁判 | [方案比较](./skills/arena/SKILL.md)。区分提交候选方案的人和负责评分的人 |
| brief | 任务说明 / 简报 | 委派前交给执行者的是任务说明，[恢复工作背景](./skills/recall/SKILL.md)后交付的是简报 |
| baseline / limiter | 基线 / 瓶颈 | [基准测试](./skills/benchmark-checklist/SKILL.md)。数字、单位和样本数量保持原值 |
| hillclimb | 爬山优化 | [反复优化一个可测指标](./skills/poteto-mode/playbooks/hillclimb.md)。作为模型配置中的角色键时保留 `hillclimb` |
| blast radius | 影响范围 | [核对变更的影响](./skills/blast-radius/SKILL.md)。PR 约定标题 `Blast Radius` 不译 |
| PR stack / trunk / land | PR 栈 / 主干 / 合入 | [合入流程](./skills/poteto-mode/playbooks/shipping.md)。单纯的 commit 译为“提交”，不表示已经合并 |
| verification / formal verification | 验证 / 形式化验证 | [验证与交付](./docs/guide/06-verify-and-ship.md)。保留 `PASS`、`PASS+NOTES`、`FAIL` 等判定值 |
| feature map / control adapter | 功能地图 / 控制适配器 | [功能地图示例](./skills/create-verification-skill/references/feature-map-example/README.md)和 [Benny 控制适配器](./automations/benny/skills/reproduce-and-fix-issues/references/control-adapter.md)。有匹配要求的标题保留英文 |
| decision trail | 决策记录 | [决策日志](./skills/show-me-your-work/SKILL.md)中列名和 `start` 阶段名不译 |
| triage | 分诊 | [Benny](./automations/benny/README.md)对问题报告的判断和分派。状态标签与路由键保留英文 |

## 需要逐字保留的内容

- 保留 frontmatter 键、技能名、工具与 API 标识、模型值、路径、URL、命令、代码块和行内代码。自然语言的 `description` 译为中文。
- 必须逐字输出的开场白、模板标签、状态值和预算选项依上游原文，包括标签内的标点。说明文字不用破折号。
- dsh 的 `zh-pstack-` 前缀仅用于独立插件的构建产物。翻译源文件仍用原名。

## Translate terms（翻译请求）

需要新译法时，按[贡献指南](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/CONTRIBUTING.md)提出术语、来源位置、上下文和建议。通用术语的决定以仓库根目录术语表为准。这里不代替维护者的批准记录。
