## 它做什么

把已确定的[实现任务](https://www.aihero.dev/ai-coding-dictionary/ticket)、[规格说明](https://www.aihero.dev/ai-coding-dictionary/spec)或刚在对话中敲定的计划交给 `implement`。它会在约定的测试边界上使用 [tdd](https://aihero.dev/skills-tdd) 编写代码，期间反复做类型检查。完成后，它先把工作提交到当前分支，再用 [code-review](https://aihero.dev/skills-code-review) 审查本次会话中的全部提交。审查发现的问题由它修复，修复另行提交。

`implement` 按已经敲定的方案执行，不会重新访谈或提出其他方案。相比直接让一个全新的 [agent](https://www.aihero.dev/ai-coding-dictionary/agent) “把它做出来”，这样能避免边写代码边重新设计。任务引用有歧义时，它仍会先请你确认。

## 何时使用

你通过输入 `/implement` 调用它，而 agent 不会自行取用它。它带着 `disable-model-invocation: true` 发布，所以其他 skill 也不能调用它。无论 [ask-matt](https://aihero.dev/skills-ask-matt) 还是 [to-tickets](https://aihero.dev/skills-to-tickets) 说"然后每个 ticket 走 `/implement`"，那都是给你的指令，而不是 agent 会在未提示下自己去做的事。

工作当前住在哪里，决定了这是否是正确的 skill：

| 工作… | 该用哪个 |
| --- | --- |
| 是 tracker 上的一个 ticket | `/implement #42`，每次 [session](https://www.aihero.dev/ai-coding-dictionary/session) 一个 ticket，ticket 之间 [clearing](https://www.aihero.dev/ai-coding-dictionary/clearing) context |
| 是一份 spec，尚未拆分，而构建横跨多个 sessions | 先用 [to-tickets](https://aihero.dev/skills-to-tickets)，然后每个 ticket 走 `/implement` |
| 是一份 spec，而且构建很小 | 直接对着 spec 走 `/implement` |
| 只存在于你刚刚那场对话里，而且仍然很小 | 就在那里、在同一个 window 里走 `/implement` |
| 还没有写在任何地方 | [grill-with-docs](https://aihero.dev/skills-grill-with-docs)，如果没有 codebase 则用 [grill-me](https://aihero.dev/skills-grill-me) |
| 是一个你想 test-first 的具体行为，没有 spec | 直接 [tdd](https://aihero.dev/skills-tdd) |
| 已经构建好了，你想让它被检查 | 直接 [code-review](https://aihero.dev/skills-code-review) |

同一个 session 的情况值得点名，因为 skill 自己的第一行没有覆盖它。`SKILL.md` 说的是 "the spec or tickets"，这会促使 [model](https://www.aihero.dev/ai-coding-dictionary/model) 去找一个并不存在的文件。如果计划只活在对话线程里，调用时就说清楚。

## 前置条件

`implement` 提交到你当前所在的 branch。它不会创建分支，也不会问。开始之前确认你正处于你想要工作落在其上的 branch。

如果 tickets 来自 [to-tickets](https://aihero.dev/skills-to-tickets)，是 [setup-matt-pocock-skills](https://aihero.dev/skills-setup-matt-pocock-skills) 配置了它们所在的 tracker。`code-review` 读取同一配置，以便在收尾时找到源起 spec。

## 一次运行做什么

一次运行依次完成五个步骤。

1. 阅读实现任务及其关联的规格说明（如有），明确测试边界。
2. 在事先约定的边界上使用 [tdd](https://aihero.dev/skills-tdd)，每次先写一个失败的测试，再写让它通过的最小实现。
3. 开发过程中反复做类型检查，运行相关的单个测试文件。
4. 完成实现后运行完整测试套件。
5. 先把本次工作提交到当前分支，再运行 [code-review](https://aihero.dev/skills-code-review) 审查本次会话中的所有提交。修复审查发现的问题，并另行提交修复。

一次只处理一项实现任务。[to-tickets](https://aihero.dev/skills-to-tickets) 拆出的每项任务都能独立验证，工作量应能放进一个全新的[上下文窗口](https://www.aihero.dev/ai-coding-dictionary/context-window)。开始下一项任务前可以清空上下文，因为每次运行只需要当前任务和对应的规格说明。

## 预先认可的 seams

这个 skill 的核心观念是 **seam**，即你在其上观察行为的公开边界，而不伸手进去。测试活在 seams 上。只要在任何代码存在之前就认可了 seam，测试就能持久有效，你还可以重写底下的实现，而不必改动测试。

"pre-agreed" 这个部分很重要，它同时也是这个 skill 最薄弱的一点。`implement` 内部没有任何东西去认可 seams。`tdd` 才是发问的那个 skill，它拒绝在未经确认的 seam 上写测试。所以在实践中，认可要么发生在 spec 的上游，要么发生在运行的第一次对话里。如果哪里都没发生，运行就会变成"就是把代码写了"，而不会有任何东西提醒你。在 spec 中指名 seams 正是阻止这一点的方法。

## 常见问题

**为什么实现和审查都完成了，任务仍未关闭，验收标准也没勾选？**

`implement` 会修复审查发现的问题并另行提交，但不会自动勾选来源 issue 中的 `- [ ]` 或关闭任务。无论使用 GitHub Issues 还是本地 Markdown 文件，都需要你逐项核对验收标准，确认通过后再关闭任务。`to-tickets` 记录的前置任务全部关闭后，依赖它们的任务才可能开始。

**我可以一次指向我所有的 tickets，或者并行运行几个吗？**

用 `/implement` 不行：一次调用，一个 ticket。要在一次运行里构建一整份 spec，用 [implement-spec](https://aihero.dev/skills-implement-spec)，它把 ready frontier 上的每个 ticket 交给一个 [subagent](https://www.aihero.dev/ai-coding-dictionary/subagent)，每个在自己单独的 worktree 里，然后把结果合并到一条 integration branch 上。在同一个 checkout 里并排运行多个 `/implement` sessions，比"不受支持"更糟。一份现场报告描述了某个 session 里的 `git commit --amend` 落在另一个 session 的 commit 上、一条 stash 从 `refs/stash` 里消失、以及 commit 落到错误的 branch 上，全部发生在一个下午、横跨三个 issues。这些 sessions 共享同一个 working directory、同一个 index 和同一个 HEAD。用户用 git worktrees 绕开这一点，但 `refs/stash` 也跨 worktrees 共享，所以单靠 worktrees 并不能修复 stash 的情形。

**它可以开 pull request 而不是 commit 吗？**

不是内建的。它直接提交到当前 branch。有几个人觉得这太急切，因为代码在他们还来不及验证它能工作之前就落地了。没有任何配置 flag，也没有 PR 模式。人们会在调用里覆盖它（"commit 到一个 branch 并开一个 PR"），或者通过编辑他们本地的那份 skill 副本来覆盖。而当 agent 真的去写 PR 时，[pr](https://aihero.dev/skills-pr) 会塑造它的正文。

**可以把代码审查留到下次会话吗？**

可以。调用时说明要跳过本次审查，之后在全新会话中指定比较基准，单独运行 [code-review](https://aihero.dev/skills-code-review)。这样能减少实现者审查自己代码时对原方案的偏好。`code-review` 也会用两个独立的子代理分别检查编码规范和需求，避免两份判断互相影响。

**一个 ticket 烧掉了 150k tokens。我用错了吗？**

很可能没有用错。更可能是 ticket 太大。一次运行要做 codebase 探索、每个 seam 一个 red-green 循环、一整套完整测试和一次 review，所以一个不平凡的 ticket 超过 100k [tokens](https://www.aihero.dev/ai-coding-dictionary/token) 是正常的，而不是某种东西坏掉的迹象。解决办法在上游。在 [to-tickets](https://aihero.dev/skills-to-tickets) 里把 tickets 调到合适大小，让每个都能装进一个全新的 window。如果单个 ticket 老是超支，就拆分它，而不是调高 [effort](https://www.aihero.dev/ai-coding-dictionary/effort) 级别。

**为什么在全新会话里运行 `/implement #2`，处理的却是另一件事？**

`#2` 可能被误解为待办清单里的第二项。现在 `implement` 会先从项目配置的 issue tracker 读取任务及其关联的规格说明（如有），在开始前复述任务标题，引用有歧义时先询问。核对它复述的标题，也可以直接传入 issue URL 或 `owner/repo#2`。

## 它正常工作的标志

- session 以读取 ticket 或 spec 并复述它将构建什么来开场，而不是问你该构建什么。
- 你能在 trace 里看到一次真实的 `tdd` Skill tool call，而不只是在 diff 里出现测试。
- Typecheck 和单个测试文件在运行期间反复执行，完整套件在临近结束时跑一次。
- 它先把实现提交到当前分支，再审查本次会话的所有提交。若有问题，修复会出现在后续提交里。
- diff 是一个 ticket 分量的变更：贯穿每一层的垂直切片，而不是几个 tickets 被扫成一堆。

## 它在整体中的位置

`implement` 是 main chain 的 build step：

```txt
grill-with-docs → to-spec → to-tickets → implement → code-review → retro
```

[to-tickets](https://aihero.dev/skills-to-tickets) 拆分实现任务，用前置依赖明确执行顺序。`implement` 在约定的测试边界上使用 [tdd](https://aihero.dev/skills-tdd)，提交实现后调用 [code-review](https://aihero.dev/skills-code-review) 审查本次会话的所有提交，修复另行提交。它依赖规划阶段的结果，不会重新拆分任务。前期规划有遗漏或按技术层次拆分了任务，都会直接影响实现。

这份信任正是 [wayfinder](https://aihero.dev/skills-wayfinder) 在 [to-spec](https://aihero.dev/skills-to-spec) 处并入这条 chain、而不是把它的地图直接循环进 `implement` 的原因。只有当场得出 effort 很小时，才从一张地图直接去 `implement`。

当你不确定自己身处哪个 flow 时，[ask-matt](https://aihero.dev/skills-ask-matt) 是覆盖全集的 router。