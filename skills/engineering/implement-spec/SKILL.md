---
name: implement-spec
description: "在代码中实现 /to-spec 和 /to-tickets 的产出。"
disable-model-invocation: true
---

你已经获得一份 spec。这份 spec 应该有与之关联的 tickets，说明如何实现它。

Issue tracker 应当已经提供给你。如果没有，就告诉用户运行 `/setup-matt-pocock-skills`。

目标是在单个 **integration branch** 上实现整个 spec，并按 issue tracker 关闭工作的方式解决每一个 ticket。

各项实现任务通过前置依赖组成**任务图**。其中尚未关闭、无人认领且所有前置任务都已完成的任务，构成**可开始任务集合（frontier）**。

将所有实际操作（包括调试）交给子代理。每个子代理都必须使用全新的上下文窗口启动。

与 subagents 的通信应当简洁。主要通过 **context pointers** 通信：指向 spec、tickets、research notes 和之前的 commits。不要重复 pointers 已经提供的信息。

在可能的情况下，**implementer subagents** 应当在 background 中运行，以获得最大并发度。

## 步骤

1. 阅读 spec 和 tickets，理解 task graph。

2. （可选）使用一个 **exploration subagent** 完成 tickets 所需的探索，即相关的 codebase files 或 external documentation。确保 exploration subagent 能够保存文件：它应当把 Markdown notes 保存到 repo 外、所有后续 subagents 都能访问的目录。这样 **implementer subagents** 就能专注于实现，而不必重复探索。

3. 创建 integration branch。如果 issue tracker 通过 PRs 关闭工作，或用户要求开 PR，就在第 5 步的首次合并之后打开一个 draft PR（不领先于 main 的 branch 无法开 PR），并标记它会关闭 spec 和 tickets。

4. 为每项可以开始的任务启动一个全新的**实现子代理**，让它在独立的工作树（worktree）和分支上工作。每个实现子代理都要完成以下步骤。
   - 开始前确认工作树基于集成分支，如果不是，将它重置到集成分支。
   - 调用 Skill 工具并指定 `tdd` 来实现任务。
   - 报告完成前，将集成分支的最新提交合并到自己的分支。

5. 每个 **implementer subagent** 完成后，使用一个 **merger subagent** 把它的工作合并到 integration branch。

6. 每次合并后重新检查前置依赖。如有新的任务可以开始，立即为每项任务启动新的实现子代理，尽量并行推进。

7. 所有任务完成后，在集成分支上调用 Skill 工具并指定 `code-review`。启动一个全新的**实现子代理**，由它统一修复审查发现的所有问题。

8. 如果已有草稿 PR，重写正文并保留用于关闭 issue 的引用，将代码审查报告作为评论发布到 PR，再把 PR 标记为可供评审。没有草稿 PR 时，按 issue tracker 的约定逐项完成任务，并报告集成分支。

9. 清理所有 **implementer subagent** 的 worktrees。
