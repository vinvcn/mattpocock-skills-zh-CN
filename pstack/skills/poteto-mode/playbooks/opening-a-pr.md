### 创建 PR

在其他每份操作手册结束时调用。

在基于主干创建的 git 工作树中工作，隔离无关改动。通过变基整理成能独立合入的小提交。提交前对 diff 运行 `/deslop`，该命令来自 `cursor-team-kit`。

标题采用 `type(scope): subject`。如果改动集中在某个具体符号上，就点出它的名字。正文写成一分钟能读完、少于 40 行的简报，按顺序使用以下 `##` 级标题，省略内容为空的章节。标题依次为 `## Why`、`## What changed`、`## Scope`、`## Tradeoffs`（只列出若不交代评审者就会追问的落选方案）、`## Blast Radius`、`## Verification`。

按基分支将后续 PR 组织成 PR 栈。通过本次运行的 PR 工具创建就绪待评审的 PR，设置 `draft: false`。没有该工具时，使用 `gh pr create` 且不加 `--draft`。如果 Origin 的 CLI 能解析此仓库，则使用 `origin pr create --status open`。创建 PR 不会自动开始跟进 PR。
