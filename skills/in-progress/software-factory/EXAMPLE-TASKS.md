# 示例 tasks

按所要解决的问题分组的 tasks。每个都写明启动其 runs 的 trigger、一次 run 做什么、以及接下来触发什么。大多数工厂从其中一种起步，再通过串联下一种成长。

## 未 triage 的 tickets 越积越多

**Explore task**
- Trigger：有 ticket 被创建，或有人给它打 label。
- 做什么：对照代码库核实 ticket 的说法，能复现的就复现，把它归入某一类（容易处理、需要人来看、不是 bug），并把结论留在 ticket 上给 implementer。它从不 push。
- 后续触发：对容易处理的触发一次 implementer run。其余情况以给 ticket 打上「等待人工处理」label 结束。

## 已就绪的 tickets 在等人实现

**Implementer task**
- Trigger：一个 ticket 被打上 ready label，可能由人打，也可能由一次 explore run 打。
- 做什么：实现这个 ticket，直到自动化检查通过，然后开一个草稿 PR。
- 后续触发：一次自动化审查 run。

## PRs 在等审查

**Automated review task**
- Trigger：一个 PR 打开时还没有自动化审查，或有人给它打 label。
- 做什么：对照代码库的标准和它所来源的 ticket 审查 diff。
- 后续触发：不通过时触发一次 rework run。通过时它直接结束，PR 等待人工审查，由人合并。

## 失败的自动化审查无人修复

**Rework task**
- Trigger：一次自动化审查 run 判定某个 PR 不通过。
- 做什么：只修自动化审查点名的问题，然后 push。
- 后续触发：一次自动化审查 run。失败达到设定次数后，它以给 PR 打上「等待人工处理」label 结束。

## spec 太大，一次 run 做不完

**Decompose task**
- Trigger：一个 spec ticket 被打上 label。
- 做什么：把 spec 拆成多个 tickets，每个都记录它依赖哪些 tickets。
- 后续触发：一次 implementer run。

这里的 implementer run 会挑选下一个所有依赖都已关闭的 ticket，并再次触发自己，直到没有剩余的 ticket。

## 迁移到更严格的自动化检查

一条新的 lint 规则（或更严格的类型设置）被启用，但只有部分文件能通过。规则只在通过的文件上强制执行，未通过的文件放进一份例外清单。

**Ratchet task**
- Trigger：一个每天一次的时钟。
- 做什么：从例外清单里拿出一个文件，修到通过更严格的检查，然后开一个 PR。
- 后续触发：一次自动化审查 run。例外清单清空后，ratchet run 没有东西可拿，迁移就完成了。

每天一个小 PR 让人工审查保持便宜，而检查只会越来越严格。

## 用户报告的 bug 没人看

应用里的反馈按钮就是一个 ticket source：它把每条报告提交为一个 ticket，并预先打上 explore label。剩下的交给 explore run。

## 生产问题发现得太晚

一个监控（慢查询、错误率）就是一个 ticket source。它为每个问题提交一个 ticket；再次看到同一问题时，改为在尚未关闭的 ticket 上加评论。修复合并后，如果问题仍然存在，它会重新打开这个 ticket。

## 工厂自己的 runs 失败了

**Fix task**
- Trigger：orchestrator 报告一次失败的 run。
- 做什么：把失败的 log 提交为一个 ticket，如果这个失败可以修，就尝试以 PR 的形式修复。
- 后续触发：一次自动化审查 run。fix run 自身工作中的失败不触发任何东西，所以修复永远不会链式扩散。因为修复改的是工厂本身，它总是经过人工审查。

## 代码库逐渐漂移

**Architecture task**
- Trigger：一个每晚一次的时钟。
- 做什么：扫描最近的改动，寻找重构候选，并把它们提交为一个 ticket。
- 后续触发：不触发任何东西。由人挑选一个候选并打上 label，从而启动常规的链条。

## 同样的错误反复出现

**Retro task**
- Trigger：一个 PR 被合并，限流为每十个合并的 PR 取一个。
- 做什么：读这个 PR、它的 ticket、它的自动化审查和它的 run logs，然后以 PR 的形式提议修改工厂自己的指令。
- 后续触发：一次自动化审查 run。
