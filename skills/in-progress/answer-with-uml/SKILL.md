---
name: answer-with-uml
description: 用文字和 UML 图同步叙事，把复杂软件问题讲清楚。适用于模块交互、状态生命周期、领域关系、故障路径、部署拓扑，或用户要求图解、UML、PlantUML、离线 HTML 和按图局部修订时。先核对代码与语义，再选择最少视图；普通回答直接给文字和 PlantUML，需要证据文档时生成本地离线 HTML。
---

# Answer with UML

先回答问题，再用最少的 UML 视图支撑结论。文字解释图中的关键元素、消息和约束，图承担关系、顺序与状态，不把同一内容讲两遍。

## 工作流

### 1. 先确定问题与证据

阅读相关代码、日志或规范，区分事实、推断、提案和未知项。先读最多 6 个直接相关文件，更多细节只在用户追问时补充。

用一句话写出每张图要回答的问题。简单问题直接回答，不为画图而画图。完成标准是每个关键结论都有来源，未核实内容明确标出。

### 2. 选择最少视图

按问题选择图种：消息顺序用 sequence，生命周期用 state machine，类型关系用 class，工作流用 activity，模块契约用 component，部署用 deployment。通常先画一张，第二张必须回答另一个独立问题。

写图前阅读 [UML-SEMANTICS.md](UML-SEMANTICS.md) 中对应图种的小节，核对箭头、 multiplicity、guard 与 ownership。需要语法模板时阅读 [PLANTUML.md](PLANTUML.md)。完成标准是每个元素都服务于开头的问题，图与代码事实一致。

若已安装相关 Skill，需要打磨领域词汇时调用 `/domain-modeling`，需要设计模块接口时调用 `/codebase-design`。它们与 UML 表达互补。

### 3. 让文字与图同步叙事

把短说明放在对应图或图组旁边，用元素 alias、消息名或步骤编号指出它解释的对象。图前只交代问题和结论，图后只补充图中无法表达的约束、证据与未知项。

普通回答直接在回复中输出完整 `plantuml` fenced block，不创建文件。用户要求离线页面、代码证据或持续修订时，再按下一节生成 HTML。完成标准是读者不需要在长篇文字与整图之间自行重建联系。

### 4. 生成有证据的离线 HTML

每个 `##` 是一个 UML panel，必须有 `{id=...}` 和一张图。实测记录、附录与纯文本说明放在开头的结论中，不另立 panel。

~~~markdown
---
title: 支付回调如何更新订单
layout: evidence
---

# 结论

支付成功只写 outbox，订单状态由消费者更新。

## 支付回调 {id=payment-flow}

```plantuml
@startuml
participant Gateway
participant Consumer
Gateway -> Consumer: payment.succeeded
@enduml
```

> reading: 订单更新发生在异步消费者中。
> evidence: src/PaymentConsumer.ts#L81-L104
> status: fact
~~~

`reading + evidence + status` 组成一条独立论断。项目内代码使用 `evidence: src/file.ts#L10-L30`，CLI 会保存真实快照。用户提供的材料使用 `user:`、`log:` 或 `document:` 前缀，不声称已核实本地文件。没有证据时使用 `inference` 或 `proposal`，不要伪装成事实。

ID 以字母开头，只能含字母、数字、点和连字符。每张长期维护的图都显式命名，不能用 SVG hash 代替 ID。

生成前先运行 `doctor` 确认环境，再运行 `check`，修复具体诊断后才运行 `render`：

```bash
node "<skill-dir>/scripts/uml.mjs" doctor
node "<skill-dir>/scripts/uml.mjs" check answer.md --root .
node "<skill-dir>/scripts/uml.mjs" render answer.md --root . --no-open
```

生成需要 Node.js 20+ 和 Java，Skill 自带固定版 PlantUML MIT JAR。最终 HTML 不需要 Java、Chrome 或网络。完成标准是 `check` 与 `render` 成功，最终回复先给文字结论和未验证项，再给 HTML 路径。

### 5. 局部修订

从 HTML 恢复源稿，只替换用户要求的图：

```bash
node "<skill-dir>/scripts/uml.mjs" patch page.html --diagram payment-flow --source revised-flow.puml
```

也可用 `--stdin` 传入单个 `.puml` 或 `plantuml` fence。找不到 ID、语法错误或渲染失败时不得覆盖原 HTML。未变图必须复用原 SVG。patch 不刷新证据快照，代码或证据变化时重新 render。

## 检查边界

- PlantUML 语法正确不证明 UML 语义正确，也不证明设计事实正确。确认箭头、消息、状态与代码事实一致。
- 使用自包含 PlantUML，禁用 `!include`、远程主题、图片与 `svgInteractive`。不要自动改用 Mermaid，不要把源码上传到公共渲染服务。
- 模型只写 Markdown 和 PlantUML，CLI 负责渲染与清理 SVG。不要手写 HTML、CSS 或 SVG 代替答案。
- 分享 HTML 前检查嵌入的代码与日志，避免泄露秘密。
