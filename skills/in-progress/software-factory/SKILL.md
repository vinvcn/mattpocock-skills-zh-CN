---
name: software-factory
description: "设计软件工厂的共用语言：它运行哪些任务，接入哪些服务。"
disable-model-invocation: true
---

**软件工厂**（software factory）是一个由 agents 组成的系统：它把 tickets、PRs 和定时计划变成合并后的代码，部署在用户选定的远程基础设施上。这个 skill 提供设计软件工厂的共用语言。讨论或在白板上推演一个工厂时，只使用这些术语，不用别的；当用户用到 _Avoid_ 列出的词时，直接说出对应的规范术语。

## Tasks 与 runs

**Task**（任务）：
工厂执行的一类工作，定义一次、运行多次：review、explore、implement、ratchet。一个 task 可以针对一个 ticket、一个 PR，或整个代码库。
_Avoid_: job, workflow, action，不要用它们来称呼 task。CI 厂商的 workflow file 和其中的 jobs 是 task 接线的地方，而不是 task 本身。

**Trigger**（触发事件）：
启动一次 run 的事件：ticket tracker 或 git host 上的变动、orchestrator 里的时钟，或另一次 run。

**Run**（运行）：
一个 task 在一个 runner 上的一次执行，从触发到结束，整体当作黑盒。一次 run 通过三种方式之一触发后续的 runs：直接触发、通过 orchestrator 里的逻辑、或通过改动 ticket tracker / git host。一次 run 从不等待人：它直接结束，人之后对 ticket tracker 或 git host 的改动会触发新的 run。
_Avoid_: session

**Runner**（运行机器）：
一次 run 所在的用完即弃的机器。run 结束后，机器上什么都不保留，即使机器本身长期存活：一次 run 对之前 runs 的唯一记忆，就是 ticket tracker、git host 和 orchestrator。
_Avoid_: server, host, box, compute, sandbox

## 服务

**Ticket tracker**（ticket 跟踪系统）：
tickets 存放的地方，也是工厂面向人的接口：人通过提交 tickets 安排工作，在 ticket 的评论里与 agents 对话，而他们对 tickets 的改动会触发 runs。
_Avoid_: issue tracker, ticket manager, project board

**Ticket source**（ticket 来源）：
工厂之外、会在 ticket tracker 里创建 tickets 的任何东西：一个反馈按钮、一个监控、一个错误跟踪系统、一个收件箱。
_Avoid_: data source, trigger source, intake

**Git host**（Git 托管平台）：
分支、PRs 和 reviews 存放的地方。
_Avoid_: code host, forge, repo

**Orchestrator**（编排器）：
接收 triggers、在 runners 上启动 runs，并记录哪些 runs 在排队、进行中或已结束的组件。
_Avoid_: dispatcher, scheduler, control plane

**Observability platform**（可观测性平台）：
runners 把 logs、traces 和状态发送到的地方，让人能看到每次 run 里面发生了什么。它是可选的：填在 runner 或 orchestrator 槽位里的产品，自己往往就能展示足够的信息。一次 run 从不直接依据它做决定，除非有东西先把它写进了 ticket tracker 或 git host。
_Avoid_: observability, logs, monitoring, dashboard

## 设计一个工厂

一个设计分两半：一半是**服务**，每个服务是一个槽位，由一个产品来填；另一半是 **tasks**，它们的 runs 推动工作流经这些服务。

从用户的问题出发，而不是从工厂出发：未 triage 的 tickets 越积越多、PRs 在等自动化审查、要迁移到更严格的自动化检查、没人看的 bug 报告。当用户说出一个问题，或者不知道该构建什么时，读 [EXAMPLE-TASKS.md](EXAMPLE-TASKS.md)，里面有解决常见问题的 tasks。

### 起步要慢

每个 trigger 都是加速器。只有加速器而没有刹车，造出来的就是一台 slop 制造机。刹车有三种：

- **自动化检查**：确定性的门禁（类型检查、lint、测试），每次 run 都必须通过。
- **自动化审查**：由另一次 run 读 diff，对照代码库的标准和对应的 ticket（如果有）来审查，不带任何先入之见。
- **人工审查**：合并前由人读 PR；人工审查发现的问题，会变成新的自动化检查和更锋利的自动化审查。

每次只加一个自动化 trigger，起初要限流（十条 bug 报告只处理一条，时钟一天只响一次），并且每个 PR 都经过人工审查。随着刹车逐渐赢得信任，再放开油门；每个 run 循环都要设上限，尝试几次后必须交给人。

### 填满每个槽位

每个服务就是一个槽位。一个产品可以填多个槽位，一台服务器也可以承载多个服务。三种设计并排对比：

| 服务                   | All on GitHub                   | Linear tickets                 | Own tracker              |
| ---------------------- | ------------------------------- | ------------------------------ | ------------------------ |
| Ticket tracker         | GitHub Issues                   | Linear                         | 自建应用                 |
| Ticket source          | 反馈按钮                        | 反馈按钮、监控                 | 反馈按钮、监控           |
| Git host               | GitHub                          | GitHub                         | GitHub                   |
| Orchestrator           | GitHub Actions                  | 自建服务器 + 数据库            | 自建应用                 |
| Runner                 | Actions runner                  | Actions、E2B、Daytona 或 VPS   | 自建应用，或 sandboxes   |
| Observability platform | 无：Actions 的 run 页面就够用   | 一个 LLM tracing 平台          | 自建应用                 |

当用户在为某个槽位挑选产品时，先读该槽位的调研文档建立整体认识，然后自己去调研当前的选项；每份调研都按类型分组列出选项，并给出决定这个槽位的问题：

- [TICKET-TRACKERS.md](TICKET-TRACKERS.md)
- [GIT-HOSTS.md](GIT-HOSTS.md)
- [RUNNERS.md](RUNNERS.md)
- [OBSERVABILITY-PLATFORMS.md](OBSERVABILITY-PLATFORMS.md)

服务买现成的，tasks 自己构建：tasks 承载的是用户自己的设计，服务则是通用的。优先选用现成的 ticket tracker：它够稳健，大家已经会用，外部用户也容易接入。

### 逐一审视每个 task

对每个 task，回答：

1. 什么触发它？
2. 它做什么，读写哪些服务？
3. 它接下来触发什么？
4. 人在哪里重新介入？
5. 什么阻止两次 run 做同一件事？

对每个 ticket source，回答：什么阻止它把同一个 ticket 提交两次？

当每个槽位都写明了一个产品（observability platform 槽位则可以是有意留空），并且每个 task 和每个 ticket source 都回答了所有问题，设计才算完成。
