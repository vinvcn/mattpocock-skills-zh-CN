# Runners

> 2026-10 调研，不保证是最新的。用它来建立整体认识，然后自己去调研当前的选项：产品、价格、限制和 beta 状态都变得很快。

runner 是**用完即弃**的：每次 run 都从一台干净的机器开始，不留任何东西。有五种类型可以填这个槽位。它们的区别主要在于谁拥有 agent loop、谁拥有机器：

| 类型 | Agent loop | 机器 | 同时还能填 |
| --- | --- | --- | --- |
| CI runner | 你自己的，在 CI job 里 | CI 厂商的，或你自己的 | orchestrator、observability platform |
| MicroVM API | 你自己的，在 orchestrator 里或在 runner 上 | 提供商的 | 无 |
| 捆绑式 agent 平台 | 厂商的 | 厂商的 | 部分 orchestrator、observability platform |
| 自带 worker | 厂商的 | 你自己的 | 部分 orchestrator、observability platform |
| 自有 VPS 或容器 | 你自己的 | 你自己的 | 无 |

runner 是按 run 选择的：审查 runs 用便宜的 CI runner、implementer runs 用 microVM，是很正常的设计。

## CI runners

每个 CI job 一台全新的 VM 或 pod，由 git host 自己的 workflow 引擎启动；agent CLI 是 job 里的一步。Orchestrator 用 workflow trigger（issue、PR、定时、手动触发）启动一次 run，而 concurrency group 保证两次 run 不会同时处理同一个 ticket。托管 runners 天生就是用完即弃的；自托管 runners 则要靠 ephemeral 模式做到这一点，每个 job 一个 pod，用完即删。按分钟计费。

**何时选它**：git host 是 GitHub 或 GitLab，且每个 trigger 都是 git host 事件或时钟：workflow file 就是 orchestrator，run 页面就是 observability platform，一个产品填了三个槽位。

起点：
- [GitHub Actions](https://docs.github.com/en/actions/reference/limits)：全 GitHub 工厂的默认选择；[定价](https://docs.github.com/en/billing/reference/actions-runner-pricing)。
- [Claude Code GitHub Action](https://code.claude.com/docs/en/github-actions)：Claude Code 作为一个 workflow 步骤。
- [GitLab 托管 runners](https://docs.gitlab.com/ci/runners/hosted_runners/linux/)：每个 job 一台 ephemeral VM。
- [Actions Runner Controller](https://docs.github.com/en/actions/concepts/runners/actions-runner-controller)：自托管，在用户自己的 Kubernetes 上每个 job 一个 ephemeral pod。

## MicroVM API

一次 SDK 调用就能在大约一秒内创建一个隔离的 microVM（厂商称之为“sandbox”）；orchestrator 在里面 exec 命令，或在它里面启动一个 agent CLI。按 vCPU 和 RAM 的使用秒数计费。Orchestrator 每次 run 创建一个，结束时杀掉，并设一个超时作为兜底。提供商还出售持久化能力（暂停/恢复、快照、磁盘）；工厂只把它当缓存用，runs 之间的记忆保存在 ticket tracker、git host 和 orchestrator 里。

**何时选它**：工厂有自己的 orchestrator（一台服务器、一个队列），想要许多短命、并行的 runs，又不用管机器。比较时看最长 run 时长、并发上限，以及等待模型的时间是否计费：截至 2026-10，Vercel 只对活跃的 CPU 计费，所以在那里等待模型的时间几乎免费。

起点：[E2B](https://e2b.dev/pricing)、[Daytona](https://www.daytona.io/pricing)、[Modal Sandboxes](https://modal.com/docs/guide/sandboxes)、[Vercel Sandbox](https://vercel.com/docs/vercel-sandbox/pricing)。

## 捆绑式 agent 平台

自带 runner 的托管编码 agent：厂商每次 run 提供一台全新的 VM 或容器，在里面跑它自己的 agent loop，然后 push 一个 branch 或 PR。只有 branch 会留下来。Runs 由 git host 或 ticket tracker 里的 @ 提及或指派、一条聊天消息、一个定时计划或一次 HTTP 调用启动，所以这类平台填了 orchestrator 的大部分；它的 transcript 视图则填了 observability platform。费用折算进席位或订阅，或按 run 收取。

**何时选它**：用户想要最少的活动部件，并且对那家厂商的 agent 满意。确认它的 triggers 覆盖了用户的 ticket tracker。

起点：
- [Claude Code cloud](https://code.claude.com/docs/en/claude-code-on-the-web)，配合[定时任务](https://code.claude.com/docs/en/routines)支持 cron、API 和 GitHub 事件触发。
- [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview)：API 优先；针对一个环境创建 run，并以流的方式接收事件。
- [Codex cloud](https://developers.openai.com/codex/cloud)：每个 task 一个容器。
- [Copilot coding agent](https://docs.github.com/en/copilot/concepts/agents/coding-agent/about-coding-agent)：把一个 issue 指派给 Copilot；它的 runner 是一个 GitHub Actions runner。

## 自带 worker

捆绑式平台保留它的 agent loop 和它的 run 队列，但工具调用在用户自己托管的 worker 上执行。Worker 轮询厂商的出站接口，认领一次 run、执行、然后退出：与自托管 CI runner 同样的形态。用完即弃是用户自己的事：把 worker 跑在 Kubernetes 或 MicroVM API 下，让每次 run 都拿到一块干净的磁盘。费用是厂商的席位或用量，加上用户自己的机器。

**何时选它**：用户想要捆绑式 agent，但 runs 必须能访问私有网络、把数据留在用户的机器上，或使用定制的硬件。

起点：[Claude Code 自托管环境](https://code.claude.com/docs/en/self-hosted-environments)、[Cursor 自托管池](https://cursor.com/docs/cloud-agent/self-hosted-pool)、[运行在 ARC 上的 Copilot coding agent](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-environment)。

## 自有 VPS 或容器

用户租用或自己运行的机器，每次 run 一个全新的容器（或机器）：机器可能活上几个月，容器只活一次 run。最长 run 时长就是 orchestrator 设定的截止时间。用完即弃来自 `docker run --rm`、一个 `ttlSecondsAfterFinished: 0` 的 Kubernetes Job，或结束时销毁机器；每个缓存都放在下一次 run 视为可选的路径上。费用是固定月费，或按运行秒数计费。

**何时选它**：runs 很长、很稳定或很重，每小时成本占主导，或已有一台服务器在承载 orchestrator。

起点：[Fly Machines](https://docs.fly.io/machines/overview)（[定价](https://docs.fly.io/about/pricing)）、[Hetzner Cloud](https://www.hetzner.com/cloud/) 加 Docker、[Kubernetes Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/)。

## 进一步调研

### 决定这个槽位的问题

手里拿着工厂的 runs，用这些问题逐个检查候选：

1. **Orchestrator 如何启动它？** 一次 workflow trigger、一次 SDK 调用、一次 @ 提及、一次 HTTP 调用，还是由 worker 认领的厂商队列。这能与设计里已经选定的 orchestrator 对上吗？
2. **最长 run 时长和并发上限是多少？** 找出默认超时和上限，按套餐分别看，以及到达上限时会发生什么。拿它们对照设计里最长的 run 和最繁忙的突发。
3. **成本的形状是怎样的？** 按分钟、按 vCPU 和 RAM 的秒数、只算活跃 CPU、按 run、按席位，还是固定月费。等待模型的时间是否计费？模型 token 是含在价格里还是另计？
4. **用完即弃是如何实现的？** 默认就是干净的、一个 ephemeral 开关，还是 orchestrator 自己拆除。有哪些持久化功能，设计能否把它们限制在缓存上？
5. **一次 run 能触达什么？** 私有网络访问、出站防火墙或允许名单、secrets 如何到达 runner，以及还有谁能读到它们。
6. **它还能填哪些槽位？** 把它读取的 triggers 算作 orchestrator 覆盖，把它的 run 页面或 transcript 算作 observability platform 覆盖。

### 答案在哪里

- 厂商的**限制或配额页**和**定价页**，优先于首页。
- **SDK 或 API 参考**里关于创建调用的部分：它的超时、生命周期和网络参数。
- **安全或网络文档**，关于防火墙、允许名单和 secret 处理。
- **Changelog 或 release notes**，关于 beta、preview 和 GA 状态，以及按套餐（Team、Enterprise）的门控。
- 对 CI runners，是 git host 的**计费文档**。

### 什么过时得最快

- **价格和免费额度。** 截至 2026-10，GitHub 已宣布对自托管 runners 按分钟收费，随后又推迟了。
- **Beta、preview 和抢先体验状态**，以及哪些套餐解锁某项功能。截至 2026-10，Claude Managed Agents 和 Claude Code 自托管环境都还在 beta。
- **默认超时和最长 run 时长**，按套餐分。
- 捆绑式平台上的 **trigger 集成**：哪些 ticket trackers 和聊天工具能启动 run。
- **启动时间**，这些是厂商的说法；如果重要，就自己测。

上面各类型的特征（谁拥有 loop、谁拥有机器、填哪些槽位）变化很慢；比起这里的任何数字，更值得相信它们。
