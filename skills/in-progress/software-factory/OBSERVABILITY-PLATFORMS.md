# Observability platforms

> 2026-10 调研，不保证是最新的。用它来建立整体认识，然后自己去调研当前的选项：产品、价格、限制和 beta 状态都变得很快。

用于给 observability platform 槽位选型，或决定有意留空的入门指引。类型按**人在一次 run 里需要看到什么**来划分：它的 log、它的 agent trace（每次模型调用和工具调用各为一个 span），或把这条 trace 与用户系统其余部分关联起来。自托管与 SaaS 的区分则横切后三种类型。当一次 run 需要根据平台看到的东西采取行动时，把平台变成一个 ticket source：由监控提交 ticket，run 去读它。

## Runners 如何接入

每种类型都通过五种 hook 之一接收数据。填槽位时，把 hook 和产品一起写明。

- **Harness OTel**：由 agent harness 自己导出 OpenTelemetry。Claude Code 和 Claude Agent SDK 需要设置 `CLAUDE_CODE_ENABLE_TELEMETRY=1` 加上 `OTEL_*` 变量，prompts 和工具输出需要手动开启；Codex CLI 需要在 `config.toml` 里写一个 `[otel]` block。（[Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/observability)、[Claude Code](https://code.claude.com/docs/en/monitoring-usage)、[Codex config](https://developers.openai.com/codex/config-advanced)）
- **Platform push**：由模型平台替你发送 traces，例如 Claude Managed Agents 发送到 Claude Console 里配置的 OTLP 目标。（[Claude 文档](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)）
- **SDK wrapper**：在 runner 的代码里加一次调用，例如 LangSmith 的 `configure_claude_agent_sdk()`。
- **Hook plugin**：由一个 Claude Code hook 在每次 Stop 时读取 session transcript 并发送出去，例如 Langfuse 的 Claude Code plugin。
- **Gateway**：runner 的模型 base URL 指向一个记录日志的代理。runner 零代码，但它只看得到模型调用：harness 内部的工具调用仍然不可见。

OpenTelemetry 是共同的传输层：harness OTel 和 platform push 都能落到任何 OTLP 后端。GenAI 语义约定（`invoke_agent`、`chat`、`execute_tool` spans）仍在稳定中，所以预期 span 名称会漂移。（[OTel GenAI agent spans](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans)）

## 类型 1：无（runner 或 orchestrator 产品已经展示得够多）

**它是什么**：人直接在 runner 或 orchestrator 已经展示 run 的地方读每次 run：CI run 页面、sandbox dashboard、作为 run artifact 保存的 agent transcript。不用构建任何 hook，与 runner 同等程度地自托管，费用也打包在一起。

**工厂何时选它**：一天没几次 run，一个人盯着，问题只是“失败了吗，打印了什么？”。大多数工厂从这里起步，当他们需要跨 run 搜索、按 run 汇总 token 或成本、或需要比 runner 保留得更久的记录时，再从这里升级。

**起点**：[GitHub Actions run 日志](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)、[E2B sandbox 日志和指标](https://e2b.dev/docs)、[Daytona sandbox 遥测](https://www.daytona.io/docs/en/observability/otel-collection/)、[OpenAI Agents SDK traces](https://openai.github.io/openai-agents-python/tracing/)。Sandbox 产品常常会通过 OTLP 转发同样的数据，这就是通往类型 2 的路。

**需要核实**：每个 runner 产品的保留天数；有些 sandbox 保留得很少（Daytona：3 天，截至 2026-10）。

## 类型 2：LLM 与 agent tracing 平台

**它是什么**：围绕 agent trace 构建的后端：每次 run 是一棵由模型调用和工具调用组成的树，附带 token 成本、prompts 和 sessions，通常上面还有 evals 和数据集。

**工厂何时选它**：人要跨多次 run 追问“agent 为什么那样做？”；一次 retro run 或人要对比多次 runs；token 开销需要按 run 汇总。自托管一个开源产品可以把 transcripts 留在自己手里。

**类型特征**：接受 harness OTel、SDK wrapper 或 hook plugin，通常也接受 platform push。按量计费，而 agent runs 的 span 密度很高（每次工具调用一个 span），所以要按 run 而不是按请求做预算。

**起点**：[Langfuse](https://langfuse.com/pricing) 和 [Arize Phoenix](https://phoenix.arize.com)（开源，可自托管）、[LangSmith](https://www.langchain.com/pricing-langsmith)、[Braintrust](https://www.braintrust.dev/pricing)。

**需要核实**：免费层限制、计费单位（trace、span、unit 还是 GB；Braintrust 于 2026-03 改为按 GB）、哪个套餐解锁自托管，以及当前的归属。

## 类型 3：通用 APM 与日志后端

**它是什么**：用户已有的可观测性技术栈（每个服务的日志、指标、分布式 traces），再加上一个 agent 或 LLM 视图。

**工厂何时选它**：团队已经在为它付费；runs 需要与应用自身的 traces 关联起来（Agent SDK 会传播 `TRACEPARENT`，所以一次 run 会嵌在调用方的 trace 里面）；或者某个作为 ticket source 的监控已经在读它。

**类型特征**：harness OTel 直接送往厂商的 OTLP endpoint。按 GB、事件或主机计价，所以工厂的用量在已有账单上只是零头，在新账单上则是个意外。

**起点**：[Datadog Agent Observability](https://www.datadoghq.com/product/llm-observability/)、[Grafana Cloud](https://grafana.com/pricing/)、[Honeycomb](https://www.honeycomb.io/pricing)、[SigNoz](https://signoz.io/pricing/)（开源）。

**需要核实**：agent 视图是 GA 还是 preview、哪些 harness 有接入指南，以及免费层的用量。

## 类型 4：带请求日志的 LLM gateway

**它是什么**：位于 runner 和模型提供商之间的代理，记录每个请求和响应，附带路由、密钥、预算和缓存。

**工厂何时选它**：用户想要按 run 设开支上限，或为许多 runners 用一个统一的密钥库，而日志是顺带的；或者 harness 自己没有导出能力。它只看得到模型调用，所以工具调用要搭配类型 2 或 3。

**起点**：[LiteLLM Proxy](https://docs.litellm.ai/docs/proxy/logging)（开源，可把日志转发到 Langfuse 或 OTel）、[Portkey](https://portkey.ai/pricing)。

**需要核实**：SaaS 版是否按请求计价，以及产品是否仍在积极开发（Helicone 在一次收购后进入了维护模式，截至 2026-10）。

## 进一步调研

用决定这个槽位的问题逐个检查候选：

1. **runner 或 orchestrator 已经展示得够多了吗？** 把人需要的东西（跨 run 搜索、按 run 成本、保留期）与 run 页面或 sandbox dashboard 给出的做比较。这里答“是”，就意味着有意留空。
2. **agent harness 如何导出 traces？** 弄清 harness 支持五种 hook 中的哪几种，再看产品接受哪些。确认工具调用会以 span 形式到达，以及 prompts 和工具输出是否需要手动开启。
3. **它能自托管吗？** 许可证、哪个套餐允许、以及它运行在什么之上。当 transcripts 必须留在自己手里时，这一条是决定性的。
4. **成本的形状是怎样的？** 计费单位、免费层，以及按每次工具调用一个 span 估算出的单次 run 成本，再乘以每天的 runs 数。
5. **保留期有多长？** 各套餐保留的天数，对照 run 出错时人要回看多远。

**答案在哪里**：厂商的定价页（单位、套餐、保留期）；厂商针对具体 harness 的集成文档；harness 自己的监控文档（导出什么、哪些 flag 是 beta）；OpenTelemetry GenAI 语义约定；产品仓库里的许可证和发布动态；厂商的 changelog 或博客里的归属变更。

**什么过时得最快**：免费层限制和价格；beta 和 preview flag（Claude Code trace 导出、Console platform push、厂商的 agent 视图）；归属和维护状态；计费单位；保留天数；GenAI span 名称。
