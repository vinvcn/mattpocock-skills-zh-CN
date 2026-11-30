# In Progress

Beta。这些 skills 是有意公开的，欢迎试用并反馈问题。在毕业进入稳定 bucket 之前，它们被排除在 Claude plugin 和顶层 README 之外，没有 docs page，并且可能随时变更或消失。`answer-with-uml` 是本仓库原创 Skill。

Plugin 不会提供它们。直接安装某一个：

```bash
npx skills@latest add vinvcn/mattpocock-skills-zh-CN --skill=<name>
```

## User-invoked

只有人类显式输入名称时才能调用。

- **[loop-me](./loop-me/SKILL.md)** - 通过多个 sessions 把自己 grilling 成可实现的 workflow specs，使用当前目录作为 stateful workspace。
- **[writing-beats](./writing-beats/SKILL.md)** - 以自选路径风格，把文章塑造成一段节拍旅程。选一个 starting beat，只写那个 beat，然后转向下一个，直到文章自然结束。
- **[writing-fragments](./writing-fragments/SKILL.md)** - 通过追问式会话挖掘 fragments，也就是各类写作素材，并追加到单一文档中，作为未来文章的 raw material。
- **[writing-shape](./writing-shape/SKILL.md)** - 通过对话会话，把一份原始素材 Markdown 文件塑造成文章，逐段推进并讨论格式选择。
- **[claude-handoff](./claude-handoff/SKILL.md)** - 把当前对话交接给一个全新的 background agent，让它立即接手工作，通过 `claude --bg` 以 handoff summary 作为种子。
- **[setup-ts-deep-modules](./setup-ts-deep-modules/SKILL.md)** - 在 TypeScript repo 中接入 dependency-cruiser，让每个 package 成为 deep module，implementation 隐藏在 subfolders 中，只能通过 entry-point files 访问，tests 则通过这些 entry points 验证。
- **[chief-of-staff](./chief-of-staff/SKILL.md)** - 在单个 session 中通过协调 subagents 推进长期目标。

## Model-invoked

模型和用户都可以调用。

- **[answer-with-uml](./answer-with-uml/SKILL.md)** - 本仓库原创。用文字和 UML 图同步叙事，核对真实代码与 UML 语义，默认生成并打开带证据快照的离线 HTML，并支持按图局部修订。
