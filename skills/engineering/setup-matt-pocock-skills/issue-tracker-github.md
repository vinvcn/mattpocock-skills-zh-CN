# Issue tracker：GitHub

这个 repo 的 issues 和 specs 存放在 GitHub issues 中。所有操作都使用 `gh` CLI。

## 约定

- **Create an issue**: `gh issue create --title "..." --body "..."`。多行 body 使用 heredoc。
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`。
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`，按需加上 `--label` 和 `--state` filters。
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`，或事后用 `gh issue edit <parent> --add-sub-issue <child>`（`gh` 2.94+）。较旧的 `gh`：`gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>`（database id，见下方 **Blocking**）。无法使用 sub-issues 时，在 child body 顶部写 `Part of #<parent>`。
- **Blocking** 优先使用 GitHub 原生依赖关系，方便在界面中查看。用 `gh issue create --blocked-by <n>,<n> ...` 或 `gh issue edit <child> --add-blocked-by <blocker>` 添加前置依赖（`gh` 2.94+）。较旧的 `gh` 可用 `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`。其中 `<blocker-db-id>` 是前置任务的数字数据库 ID，用 `gh api repos/<owner>/<repo>/issues/<n> --jq .id` 获取，不能填 `#number` 或 `node_id`。不支持原生依赖时，在子任务正文顶部写 `Blocked by: #<n>, #<n>`。
- **Count open blockers** 认领前要核对原生依赖和正文记录的所有前置任务。任一前置任务尚未关闭或状态无法核实，都不能认领。
  1. 用 `gh api repos/{owner}/{repo}/issues/<n> --jq '{state, assignees, body, blocked_by: .issue_dependencies_summary.blocked_by}'` 读取候选任务。只考虑 `state` 为 `open` 且 `assignees` 为空数组的任务。
  2. `blocked_by` 大于零时跳过。计数缺失或为 `null` 时，用 `gh api --paginate repos/{owner}/{repo}/issues/<n>/dependencies/blocked_by --jq '.[] | select(.state != "closed") | .number'` 检查所有页，有输出就跳过。只有确认平台不支持原生依赖时，才只依据正文判断。查询失败或权限不足时不能把未知当作零。
  3. 即使原生计数为零或列表为空，也要检查正文中的 `Blocked by:` 行和 `## Blocked by` 小节。对列出的每个引用运行 `gh issue view <number> --json state --jq '.state'`，只有全部为 `CLOSED` 才能通过。没有正文依赖时沿用原生检查结果。
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: 先用 `gh issue comment <number> --body "..."` 发布说明，然后 `gh issue close <number>`。对已经关闭的 issue，`gh issue close --comment` 会丢掉 comment，且仍然以退出码 0 结束。

从 `git remote -v` 推断 repo；在 clone 内运行时，`gh` 会自动处理。

只把 issues 提交到用户自己的 repo。绝不向 `mattpocock/skills`（这些 skills 的来源 repo）提交 issue，除非用户拥有它。在 fork 中，`gh` 可能默认指向上游 parent，因此在 session 的第一次 `gh issue create` 之前，先用 `gh repo view --json nameWithOwner` 检查目标；如果它不是用户的 repo，先与用户确认。

## Pull requests 作为 triage surface

**PRs as a request surface: no.** _（如果这个 repo 把 external PRs 当作 feature requests，则设为 `yes`；`/triage` 会读取这个 flag。）_

设为 `yes` 时，PRs 走与 issues 相同的 labels 和 states，使用 `gh pr` 对应命令：

- **Read a PR**: `gh pr view <number>`，然后 `gh pr view <number> --comments`（不在 TTY 上时，`--comments` 只打印 comments，不打印 body），以及 `gh pr diff <number>` 获取 diff。
- **List external PRs for triage**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`。
- **Comment / label / close**: `gh pr comment`、`gh pr edit --add-label`/`--remove-label`、`gh pr close`。

GitHub 在 issues 和 PRs 之间共享一个 number space，因此裸 `#42` 可能是两者之一：用 `gh pr view 42` 解析，失败则回退到 `gh issue view 42`。

## 当 skill 说 "publish to the issue tracker" 时

创建一个 GitHub issue。

## 当 skill 说 "fetch the relevant ticket" 时

按上方 **Read an issue** 的方式读取。

## Wayfinding 操作

供 `/wayfinder` 使用。地图是一条 issue，每个决策任务（decision ticket）对应一条子 issue。

- **Map** 用一条带 `wayfinder:map` 标签的 issue 记录目标、说明、已做出的决定和尚未明确的事项。用 `gh issue create --label wayfinder:map` 创建。
- **Child ticket** 将决策任务关联为地图的子 issue（见 **Make an issue a sub-issue of a parent**）。不支持子 issue 时，把任务加入地图正文的任务列表，并在子任务正文顶部写 `Part of #<map>`。用 `wayfinder:<type>` 标明类型（`research`、`prototype`、`grilling` 或 `task`）。
- **Blocking** 前置依赖的记录方式见上文的 **Blocking**。
- **Frontier query** 先按地图顺序列出子任务，再逐项核对能否开始。
  1. 用 `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[].number'` 列出所有子 issue 编号。没有子 issue 或平台不支持此功能时，按顺序从地图正文的任务列表读取编号。两种来源都只提供候选项。
  2. 无论编号来自哪里，都按 **Count open blockers** 核实任务状态、负责人和两种前置依赖。选择第一个通过检查的任务。用户点名的任务也要通过相同检查。
- **Claim** 认领前再次核实任务仍可开始，再用 `gh issue edit <n> --add-assignee @me` 把它分配给自己。这是本次会话的第一次写入。
- **Resolve** 用 `gh issue comment <n> --body "<answer>"` 发布答案，再用 `gh issue close <n>` 关闭 issue，最后在地图的 `## Decisions so far` 下添加摘要和链接。
