# Git hosts

> 2026-10 调研，不保证是最新的。用它来建立整体认识，然后自己去调研当前的选项：产品、价格、限制和 beta 状态都变得很快。

## 类型

### All-in-one 平台

把 git host 与 ticket tracker、充当 orchestrator 的 CI 系统以及托管 runners 捆在一起的平台，全部共享一条事件流和一套权限模型。一个产品就填满了 git host、ticket tracker、orchestrator 和 runner 四个槽位，它的 CI run 页面往往也顺带覆盖了 observability platform。每个 PR、review、label 和 check 事件既是 webhook 也是原生 trigger，所以这一类型的 trigger 目录最丰富。

**何时选它**：工厂从小做起、代码已经放在那里，或用户想要一份账单、一个登录。这就是 [SKILL.md](SKILL.md) 里的 "All on GitHub" 设计。这些厂商也自带 agents，它们要么与用户自己的 runs 竞争，要么恰好嵌进去成为其中之一。

- [GitHub](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)：默认选择；Issues、Actions、Apps 以及最大的集成生态。
- [GitLab](https://about.gitlab.com/pricing/)：issues、merge requests、CI/CD 和 runners 都在一个产品里，有 SaaS 版，也可自托管。

### 套件式 git hosts

作为更大套件中的一个模块出售的 git host，ticket tracker 是它的兄弟产品（Jira、Azure Boards），两者靠链接和 webhook 连接。Tracker 的事件走另一条流到达，所以 orchestrator 要自己把两个事件源拼起来。

**何时选它**：组织已经在用这套件，而且成员日常就在 Jira 或 Azure Boards 里工作。工厂会把这个 tracker 继承为它面向人的接口。

- [Bitbucket Cloud](https://support.atlassian.com/bitbucket-cloud/docs/api-request-limits/)：Atlassian 的 git host，与 Jira 和 Bitbucket Pipelines 搭配。
- [Azure DevOps (Azure Repos)](https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/rate-limits)：Repos、Boards、Pipelines 和 Entra 身份都在一个组织里，所以它填满了全部四个槽位。
- [AWS CodeCommit](https://aws.amazon.com/blogs/devops/aws-codecommit-returns-to-general-availability/)：一个只有 IAM 身份的裸 git host，要搭配外部 tracker 和 CI 使用。

### 自托管 git hosts

由用户在自己的基础设施上运行的 git host，常常与 orchestrator 和 runners 处在同一网络。速率限制由运维者设定，所以上限就是硬件。它填的每个槽位，升级、备份和正常运行时间都由用户自己负责。

**何时选它**：代码必须留在内网或与外网物理隔离的环境里、用户想要零按席位成本，或 SaaS 的 API 预算限制了一个繁忙的工厂。Forgejo 和 Gitea 适合小团队，并捆绑了 issues 和兼容 GitHub Actions 的 CI；GitLab self-managed 和 GitHub Enterprise Server 适合组织，并保留各自的 Apps 和服务账号。

- [Forgejo](https://forgejo.org/2026-10-release-v17-0/)：社区治理、轻量，自带 Forgejo Actions。
- [Gitea](https://about.gitea.com/)：轻量，自带 Gitea Actions；也有托管版出售。
- [GitLab self-managed](https://about.gitlab.com/install/) 和 [GitHub Enterprise Server](https://docs.github.com/en/enterprise-server@latest)：跑在用户自己基础设施上的完整平台。

### 以审查为先和去中心化的 git hosts

审查模型偏离 branch-and-PR 形态的 git hosts：按 commit 的 patchsets 加带投票的 label，或者跨多个用户自行运行的节点联邦化的仓库。大多数工厂工具都假定有 PRs，所以预期要自己多写一些胶水代码。在 Gerrit 里，自动化检查的 run 用一个 bot 账号给 `Verified` 投票，由人给 `Code-Review` 投票。

**何时选它**：用户的团队已经按这种方式做审查，或者更看重联邦而非生态。

- [Gerrit](https://www.gerritcodereview.com/)：带 label 投票的 patchset 审查；Android 和 Chromium 用的模型。
- [Tangled](https://blog.tangled.org/ci/)：建在 AT Protocol 上的 git 托管，有 stacked PRs 和自己的 CI runner。

### Agent 原生的 git hosts

围绕以 agents 为主要作者而构建的新一代 git hosts：高 commit 吞吐、用服务端读取代替 clone、按 agent 归属。整个类型都还很早期（截至 2026-10），门禁和速率限制可能尚未公开：去问厂商。

**何时选它**：工厂针对一个大仓库跑大量并发 runs，而 clone 耗时或 API 限制成了瓶颈。先在单个仓库的镜像上试点，保留 GitHub 作为兜底。

- [Cursor Origin](https://cursor.com/origin)：来自 Graphite 团队，支持 GitHub 同步，以及签名的 PR、review 和 push webhook。
- [GitLab next-gen SCM](https://about.gitlab.com/blog/gitlab-next-gen-scm/)：重建的 GitLab 后端，带免 clone 的 agent API。

### 供 runs 使用的 Git 存储

无头、API 优先的 git 仓库，成千上万个地创建：有 branches、commits 和 diffs，没有 PRs、reviews 或门禁。它们只填半个槽位，靠按 run 生成的短命单仓库 token 访问。

**何时选它**：runs 需要廉价的、每次 run 临时使用的仓库或 forks（每个 ticket 一个 fork、一个 agent 的工作状态），而 PR 最终仍落在上面某种类型的完整 git host 上。

- [Cloudflare Artifacts](https://www.cloudflare.com/product/artifacts/)：跑在 Workers 上的 git 兼容存储；按 task fork 一个基线。
- [Pierre code.storage](https://code.storage/docs)：带临时 branches 的白标 git API。

## 进一步调研

用这些问题逐个检查候选：

1. **Triggers**：哪些事件（PR 打开、push、review 提交、label 添加、check 完成）能以 webhook 形式到达 orchestrator，投递有没有签名？
2. **身份**：一次 run 能否以专用的 bot 或 app 身份行动？这能让 runs 可归因，让一次自动化审查 run 可以批准由另一个身份创建的 PR，也决定了一次 run 自己的 push 是否会触发下一次 run。
3. **门禁**：在用户的套餐和仓库可见性下，是否提供必需检查、必需批准和分支保护，bot 能否进入绕过名单？
4. **速率限制**：每个 runner 上的每次 run 共享多大的 API 预算，按什么单位计（installation、token、user、workspace），以及如何扩容？
5. **填满的槽位**：同一个产品能覆盖 ticket tracker、orchestrator、runner 和 observability platform 中的哪几个？

到一手资料里找答案：REST API 和 webhook 参考文档、速率限制页面、价格与套餐对比页、访问令牌或 app 文档，以及 changelog 或 release notes。

最容易过时的内容：beta 和 preview 状态（整个 agent 原生和 git 存储类型）、速率限制数字、哪个套餐解锁门禁，以及收购、关停和重新开放之后的可用性。例如截至 2026-10，AWS CodeCommit 已重新向新客户开放，而 Bitbucket Data Center 只以带 Cloud 的混合许可出售。

## 长期存在的坑

在设计依赖它们之前，逐条确认仍然成立。

- **GitHub 的 `GITHUB_TOKEN` 会终结链条。** 由内置 Actions token 引起的事件不会启动新的 workflow runs（`workflow_dispatch` 和 `repository_dispatch` 除外），所以用它的 run 一 push，下一次 run 就悄无声息地停了。从第一天起就给 runs 一个 GitHub App 身份。
- **门禁常常藏在付费套餐后面。** 截至 2026-10，私有仓库上的 GitHub rulesets 需要 Pro、Team 或 Enterprise，GitLab 的批准规则需要 Premium，强制执行的 Bitbucket 合并检查需要 Premium。
- **速率限制按身份计算，bot 的类型会改变它。** 截至 2026-10，一个 GitHub App installation 每小时 5,000 次请求，`GITHUB_TOKEN` 则是 1,000 次；Bitbucket 的用户 token 停留在基础速率，而 access token 可以扩容；Azure DevOps 按 bot 的访问级别提高其预算。
- **套件式 tracker 意味着两条事件流。** orchestrator 得自己把 git host 和 ticket tracker 的事件拼起来。
