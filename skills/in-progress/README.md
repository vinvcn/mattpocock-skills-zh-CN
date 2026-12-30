# In Progress

这些技能还在试用阶段，欢迎试用并反馈问题。进入稳定目录前，它们可能随时调整或移除，暂不提供独立文档页，也不列入顶层 README 或 Claude Code 插件。

可以按名称单独安装。

```bash
npx skills@latest add vinvcn/mattpocock-skills-zh-CN --skill=<name>
```

## User-invoked

以下技能只能由用户显式调用。

- **[loop-me](./loop-me/SKILL.md)** - 以当前目录保存进度，通过多轮会话追问和澄清需求，整理出可实现的工作流规格说明。
- **[writing-beats](./writing-beats/SKILL.md)** - 一次只写一个段落或情节节点，再选择接下来的方向，直到文章自然收尾。
- **[writing-fragments](./writing-fragments/SKILL.md)** - 通过追问收集各类写作素材，追加到同一份文档中，供日后写作使用。
- **[writing-shape](./writing-shape/SKILL.md)** - 将 Markdown 素材逐段组织成文章，并解释每一步的结构和格式选择。
- **[claude-handoff](./claude-handoff/SKILL.md)** - 用 `claude --bg` 启动全新的后台代理，传入交接摘要，让它接手当前工作。
- **[setup-ts-deep-modules](./setup-ts-deep-modules/SKILL.md)** - 在 TypeScript 仓库中接入 dependency-cruiser，让每个包只通过入口文件暴露功能，测试也通过这些入口验证行为。
- **[software-factory](./software-factory/SKILL.md)** - 在讨论软件工厂的设计时统一术语，明确要运行的任务和接入的服务。
- **[ea](./ea/SKILL.md)** - 担任行政助理，委托子代理处理任务，把跨会话需要保留的信息写入知识库。

## Model-invoked

以下技能可由模型按需调用，用户也可以显式调用。

- **[perfect-docs](./perfect-docs/SKILL.md)** - 为库的文档站规划 Quick start、Learn、Guides 和 Reference，检查内容归属、学习顺序、代码示例、导出项覆盖、链接和重定向。
