# Ticket trackers

> 2026-10 调研，不保证是最新的。用它来建立整体认识，然后自己去调研当前的选项：产品、价格、限制和 beta 状态都变得很快。

Ticket tracker 是工厂面向人的接口。下面每种类型都是一个起点：读它是什么、工厂何时选它，然后用[进一步调研](#进一步调研)里的问题逐个检查示例。

## 类型

### 1. Git host 自带的 tracker

内置于 git host 的 tracker，所以 tickets、branches 和 PRs 共用一个产品、一套权限模型和一个身份。工厂小、团队已经住在 git host 上，或仓库是公开的，就选它。这就是 "All on GitHub" 设计：git host 的 CI 不用胶水代码就能填上 orchestrator 槽位。Label 是可靠的路由依据，因为状态存放在一块单独的 board 上。外部开发者在代码所在的地方提交；非开发者需要账号，所以反馈按钮通过 API 来提交。自托管 git hosts 会自带它们的 tracker。

- [GitHub Issues](https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents)：默认选择；支持把 issue 指派给 Copilot、Claude 和 Codex。
- [GitLab Issues](https://about.gitlab.com/blog/how-to-use-a-work-item-created-trigger/)：由 work item 触发的 Duo Agent Platform 流程。
- [Forgejo](https://forgejo.org/2026-10-release-v17-0/)：自托管，兼容 Actions。

需要核实：哪些 assign-to-agent 功能仍在 preview、哪些套餐包含它们；原生 agent 是会读后续的评论，还是只读指派时的 ticket（截至 2026-10，Copilot 只读指派时的内容）。

### 2. Agent 原生的开发 tracker

面向软件团队的独立 SaaS tracker，把 agents 当作一等公民的指派对象，带 agent API 和自己的编码 agent。产品、客服或设计人员来安排工作、团队已经住在里面，或者想要精致的 triage 和规划视图时，工厂就选它。这就是 "Linear tickets" 设计。状态和 workflow 是一等公民，所以“移到 Ready”是一个干净的 trigger。Agents 显示为人类可以委托的 app 用户，runs 可以把进度流式写进 ticket。这里的原生 agent 是所有类型里最深入的，所以一个产品还能部分填上 orchestrator 和 runner 槽位。

- [Linear](https://linear.app/developers/agents)：最以 agent 为中心的 tracker。
- [Jira](https://support.atlassian.com/jira-software-cloud/docs/collaborate-on-work-items-with-ai-agents/)：由状态触发的 agents；适合已经在用 Atlassian 的组织。
- [Shortcut](https://www.shortcut.com/help/integrations/using-ai-agents)：指派一个 story，或在评论中 @ 一个 agent。
- [YouTrack](https://www.jetbrains.com/youtrack/)：workflow 即代码；可自托管。

需要核实：agent API 的状态（截至 2026-10，Linear 的还是 developer preview）；原生 agent runs 如何计量和定价；agent 席位成本；agent webhook 的确认时限；哪个套餐解锁面向客户的表单；自托管版本的生命周期终止日期。

### 3. 开源开发 tracker

可以跑在自己基础设施上的 Linear 式 tracker，旁边还有云版本。数据要留在内部（物理隔离、受监管），或用户想在购买它的同时仍能阅读和修补 tracker 的源码时，工厂就选它。按状态、label 和自定义属性路由的方式与类型 2 大体相同；原生 agent 还不够成熟。

- [Plane](https://developers.plane.so/dev-tools/agents/overview)：类 Linear；每个 app 一个 bot 用户；agents 在评论里回复。
- [Huly](https://github.com/hcengineering/huly-selfhost)：带双向 GitHub 同步的全能工作区；一套很重的技术栈要运维。
- [OpenProject](https://www.openproject.org/)：成熟、经典的项目管理。

需要核实：agent 功能状态（截至 2026-10，Plane 的还是 beta）；哪个版本带有访客角色和录入表单；许可证；自托管技术栈的运维成本。

### 4. 通用工作工具

数据库或任务列表兼任 tracker 的工作管理或文档工具。它已经在服务于一个住在里面的非工程团队，或 tickets 主要是内容、运维或研究而非代码时，工厂就选它。表单是它的强项：任何有链接的人都能提交 ticket。路由靠灵活的数据库属性，所以每个工厂都要发明自己的 schema。开发者上下文（diffs、PRs）在 git host 上点一下就到。只有 SaaS。

- [Notion](https://www.notion.com/help/custom-agents)：数据库即 tracker；agents 在数据库变动时触发。
- [Asana](https://asana.com/product/ai/ai-teammates)：AI Teammates 接手被指派的任务。
- [ClickUp](https://clickup.com/brain/cloud-agents)：Cloud Agents 在任务的评论串里返回一个 PR。
- [Trello](https://developer.atlassian.com/cloud/trello/guides/rest-api/webhooks/)：boards 和 lists；webhook 加 Butler 自动化。

需要核实：webhook 延迟和粒度（截至 2026-10，Notion 会批量处理内容更新，晚一两分钟到达）；哪个套餐包含 agents。

### 5. 仓库原生 tracker

Tickets 以文件形式存在仓库里（JSONL、Markdown），由 agents 通过 CLI 或 MCP server 编辑，并像代码一样合并。一个开发者在本地驱动 agents、想把计划放进 git 时，或作为一次 run 在真正 tracker 旁边的工作记忆时，工厂就选它。对 git host 的 push 是唯一的 trigger，所以 orchestrator 要 diff 文件来找出变了什么。身份就是 git host 的。外部提交靠 commit 或 PR，是所有类型里最弱的，所以一旦有其他人要提交 tickets，工厂就会升级到 git host 自带的 tracker。

- [Beads](https://github.com/steveyegge/beads)：带依赖跟踪的 JSONL，所以一次 run 能挑出下一个未被阻塞的 ticket。
- [Backlog.md](https://github.com/MrLesk/Backlog.md)：用 Markdown 文件管理的 tickets，带看板视图和 MCP server。

### 6. 自建

工厂自己的应用在自己的数据库里保存 tickets，通常就在 orchestrator 旁边。这就是 "Own tracker" 设计。当 tracker *就是* 产品本身（一个内部平台、一个面向客户的支持工厂），或没有现成的模型合适时，工厂就选它。Triggers 变成函数调用；下面问题里的每一条特征都变成要编写和维护的代码，这也是这个 skill 倾向于购买的原因。一个带 webhook 的 [Airtable](https://airtable.com/developers/web/api/webhooks-overview) base 是一个搭了一半的中间方案。

## 进一步调研

用这些问题逐个检查候选。它们决定这个槽位：

- **Triggers**：ticket 的哪些变动（创建、打 label、状态移动、指派、评论、@ 提及）会发出 orchestrator 能转成一次 run 的 webhook 或事件？多快、多细？
- **路由**：一次 run 能读哪些 labels、状态或字段来判断自己的类型（explore、implement、rework）？
- **对话串**：人能否在评论里回答 agent，而这个回复会不会触发下一次 run？
- **身份**：有没有 API 加一个 bot 身份，让 runs 以自己的名义行动，人也分得清 agent 和同事？这个 bot 要不要占一个席位？
- **原生 agents**：ticket 能否直接指派给 agent？哪些 agents、在哪个套餐、怎么计量？它读什么：只读指派时的 ticket，还是整个对话串？
- **外部提交**：ticket source 或客户如何创建 tickets：表单、邮件、聊天、API？哪个套餐解锁它？
- **托管**：只有 SaaS，还是可以自托管，许可证是什么？

答案在一手资料里：API 和 webhook 参考（事件列表、payload、投递和重试规则）、agent 或 app 开发者文档、定价页和套餐对比表，以及 changelog 或 release notes。优先这些，而不是博客和对比网站。

最易过时的排前面：agent 功能及其 preview 或 beta 状态、agent 计量和 credit 价格、agents 和表单的套餐门控、速率限制，以及自托管版本的收购、关停和生命周期终止日期。Webhook 事件列表和路由模型变化很慢。

## 长期存在的坑

在依赖它们之前逐条确认仍然成立：

- **GitHub 的 `GITHUB_TOKEN` 陷阱**：用默认 `GITHUB_TOKEN` 做的改动不会触发新的 workflow runs。一次 run 如果靠给 ticket 打 label 或加评论来触发下一次 run，就要通过 GitHub App token 来做。
- **指派时的上下文**：有些原生 agent 只在被指派时读 ticket，所以后续上下文要写在 PR 上。
- **Agent webhook 要求快速确认**：orchestrator 先立即确认，之后再启动 run。
- **通用工作工具的批量 webhook**会晚到；需要及时 runs 的工厂要改为按属性变动触发，或选别的类型。
