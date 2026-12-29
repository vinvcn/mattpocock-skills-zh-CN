# PlantUML 对应语法

PlantUML 是文本绘图工具，不是 UML 标准本身。它包含 UML 与非 UML 图种，部分记号是工具自己的简化。这里只列常用 UML 沟通模板；以 [PlantUML 官方文档](https://plantuml.com/) 核对具体语法，以 `UML-SEMANTICS.md` 核对含义。

配色遵循 [SKILL.md 的 UML 配色规则](SKILL.md#uml-配色规则)。主题和布局调整仅在承载语义或用户明确要求时使用。标识符使用简短别名，显示名称可用中文。每段源码都可以独立渲染。

## Class Diagram

```plantuml
@startuml
skinparam classAttributeIconSize 0
hide empty members

interface PaymentGateway {
  +authorize(command: Authorization): Receipt
}

class Order {
  +id: OrderId
  +status: OrderStatus
  +authorize(gateway: PaymentGateway): Receipt
}

class Payment {
  +receipt: Receipt
}

Order "1" --> "0..*" Payment : attempts >
Order ..> PaymentGateway : uses >
@enduml
```

Visibility 为 `+ public`、`- private`、`# protected`、`~ package private`。上面 `-->` 是 navigable association，`..>` 是 dependency；不要仅因存在 method call 就把它改成 composition。

常用 relationships：

| 语义 | 模板 |
| --- | --- |
| Generalization | `Child --|> Parent` |
| Realization | `Implementation ..|> Contract` |
| Navigable association | `Order "1" --> "0..*" Payment : attempts >` |
| Aggregation | `Team o-- Member` |
| Composition | `Order *-- LineItem` |
| Dependency | `Client ..> Supplier` |

`o--` 与 `*--` 的 diamond 位于 left-hand whole。Multiplicity 引号紧邻各自 association end。若写 `Order *-- "1..*" LineItem`，`1..*` 描述 LineItem 一端。类或属性名含空格、中文或标点时使用 alias，例如 `class "订单" as Order`。

## Sequence Diagram

```plantuml
@startuml
actor Customer
participant "Checkout" as Checkout
participant "Payment Gateway" as Gateway

Customer -> Checkout : submit(order)
Checkout -> Gateway : authorize(command)
alt payment approved
  Gateway --> Checkout : receipt
  Checkout --> Customer : confirmation
else else
  Gateway --> Checkout : decline(reason)
  Checkout --> Customer : rejection(reason)
end
@enduml
```

`->` 发送 message，`-->` 常用于 return message。它们不足以单独证明完整 transaction 或精确 timing。使用 `activate` / `deactivate` 表达 execution，使用 `create` 与 `destroy` 表达 lifecycle；不要混为一谈。

用 `alt` / `else` 表达备选路径，`opt` 表达条件执行，`loop` 表达重复，`par` 表达并行。每个片段用 `end` 关闭。示例中 `else else` 的第二个 `else` 是守卫条件，表示其他分支的条件都不成立。

**时序图片段直接写条件**，如 `opt job.state == "queued"`。PlantUML 会自动显示 `[job.state == "queued"]`。手写外层方括号会形成双括号链接，导致条件开头被当成链接地址。旧稿中单独用一对方括号包住的简单条件在支持此修复的外部渲染器中可兼容处理。直接交付图源时应自行去掉这对方括号。状态机的转换仍写作 `trigger [guard] / effect`。

### 参与者的纵向边界

一个视图只选一个有证据支持的维度。只有代码依据时按模块分组，不能从容器名推断微服务或物理主机，也不要把本地适配器和远程服务画在同一个部署单元。

有依据时默认用 `box` 与 `end box` 把同一边界的参与者排在一起。声明完所有分组后再写消息。每个分组都有标题、可辨认的外框和比内部节点浅的背景。每个模块仍有自己的生命线。

| 读者关注的问题 | 分组依据 | 标题示例 |
| --- | --- | --- |
| 跨了哪些部署单元 | Compose 服务、工作负载配置 | 部署单元 · worker |
| 调用了哪个独立服务 | 已确认的服务契约与归属 | 微服务 · 订单 |
| 哪些设备之间发生通信 | 设备清单或主机拓扑 | 物理设备 · 边缘网关 |
| 哪些模块共同完成任务 | 代码依赖与职责 | 模块 · 评分 |

下面的示例假设部署配置确认了 web 和 worker 两个单元。图中省略队列中转。两个纵向区域之间的消息直接标记了交接点。

```plantuml
@startuml
hide footbox
skinparam BoxPadding 12
skinparam sequenceBoxBorderColor #879BA3
box "部署单元 · web" #F1F9F4
  participant "任务页面" as Web #D1EEDF
end box
box "部署单元 · worker" #F2F7FC
  participant "任务入口" as Job #D5E8F9
  participant "执行器" as Runner #D5E8F9
end box
Web ->> Job : <b>C1</b> 投递任务 ID
Job -> Runner : <b>C2</b> 执行任务
Runner --> Job : 执行结果
@enduml
```

用于离线 HTML 时，按 [图文叙事与草稿](NARRATIVE.md) 为 C1 和 C2 各写一条说明，分别补上证据和状态。

`box` 只标明参与者归属，不改变消息收发、顺序或并发语义。边界标题不能充当消息端点。时间阶段用 `group`，条件路径用 `alt`，按职责组织活动节点才用 Activity 的 `|泳道|`。缺少边界证据时说明未知，不猜测主机、进程或微服务归属。

## State Machine Diagram

```plantuml
@startuml
hide empty description

[*] --> Draft
Draft --> Pending : submit
Pending --> Paid : paymentApproved / issueReceipt
Pending --> Draft : paymentDeclined
Paid --> Refunded : refundRequested [refundable]
Paid --> [*] : close
Refunded --> [*]

state Pending {
  [*] --> AwaitingProvider
  AwaitingProvider : retry [attempts < 3] / requestAgain
}
@enduml
```

Transition 使用 `Source --> Target : trigger [guard] / effect`。示例中 `retry` 是留在 state 内的 internal transition；外部 self-transition 会执行 exit 与 entry。States 内可用 `entry / action`、`exit / action`、`do / action`；entry/exit/do 不是 transition triggers。Initial 与 final 使用 `[*]`，composite states 使用 `state Name { ... }`。

## Activity Diagram

```plantuml
@startuml
start
:Receive order;
if (Valid?) then (yes)
  fork
    :Reserve stock;
  fork again
    :Authorize payment;
  end fork
  :Capture order;
else (no)
  :Reject order;
endif
stop
@enduml
```

这里 `fork` / `end fork` 表达并发 flows 与同步，普通 `if` 表达 decision。Activities 用 `:action;`，不要画成对象的状态名称。

PlantUML 1.2026.10 中给活动节点配色时，把颜色放在动作之后，如 `:交付图源; <<#E1EEFC>>`。旧的颜色前缀写法会在图中显示警告，且颜色被忽略。

需要表达职责分区时使用 `|泳道|`：

```plantuml
@startuml
|Customer| 客户
|Checkout| 结算服务
|PaymentGateway| 支付网关

|Customer|
start
:Submit order;
|Checkout|
if (Valid?) then (yes)
  :Reserve stock;
  |PaymentGateway|
  :Authorize payment;
  |Checkout|
  :Capture order;
else (no)
  :Reject order;
endif
stop
@enduml
```

`|名称|` 切换当前泳道，后续节点归入该泳道，直到再次切换。多词或中文显示名称先用 `|Checkout| 结算服务` 声明 alias，之后写 `|Checkout|`，不使用 class 的 `as` 写法。泳道只改变节点所属分区；跨泳道箭头仍是 Activity 的 flow，不自动成为 message。

`partition Name { ... }` 用花括号显式包围一组 Activity 内容。`group`、`package`、`rectangle` 或 `card` 是其他视觉分组，不因外观相似就解释为 ActivityPartition。上述模板没有显式建立 UML `ActivityPartition.represents`；仅凭标签不能推出精确调用目标、实例或部署边界。需要 hierarchical / multidimensional partitions 或正式 partition constraints 时，使用支持这些语义的 UML 工具。

## Component Diagram

```plantuml
@startuml
interface "Payment API" as PaymentAPI
component Checkout
component Payments
component "Stripe Adapter" as StripeAdapter
database "Payment Store" as Store

Checkout -up-( PaymentAPI
PaymentAPI -down- Payments
Payments --> Store : persists
Payments ..> StripeAdapter : delegates >
@enduml
```

`-(` 生成 required socket；provided interface 用 component 与独立 interface 圆圈之间的实线，例如 `PaymentAPI -down- Payments`。需求方另有 Usage dependency 时写 `Checkout ..> PaymentAPI : <<use>>`。不要把 provided 端也画成 socket 或 dependency。若只需要 dependency 视图，直接使用 `component A` 与 `A ..> B`，省略接口装饰。

## Deployment Diagram

```plantuml
@startuml
node "Application Runtime" as AppRuntime {
  artifact "checkout-service.jar"
}

node "Managed PostgreSQL" as DBNode {
  database "orders"
}

AppRuntime -- DBNode : JDBC/TLS
@enduml
```

Nodes 表示运行资源，artifacts 表示可部署产物。Communication path 连接 DeploymentTargets，不是任意 artifact 与 database 之间的关联。它不表达 message ordering；需要调用或顺序时另画 Component 或 Sequence Diagram。

## Use Case Diagram

```plantuml
@startuml
left to right direction
actor Customer
rectangle Shop {
  usecase "Purchase order" as Purchase
  usecase "Pay for order" as Pay
  usecase "Apply loyalty discount" as Discount
}
Customer --> Purchase
Purchase ..> Pay : <<include>>
Discount ..> Purchase : <<extend>>
@enduml
```

Actors 位于 subject boundary 之外。Use cases 写目标，不写按钮点击。Include 指向被包含行为；extend 从扩展行为指向 base use case。

## 其他图与工具边界

- Object diagram 使用 `object "order-42: Order" as order42` 与 instance links。
- Composite structure 可结合 classes、parts、ports 与 connectors；复杂时先确认 PlantUML 对所需 notation 的支持。
- Timing diagram 使用 `clock`、`concise` / `robust` 与 `@time`；具体语法以官方 [Timing Diagram](https://plantuml.com/timing-diagram) 文档为准。
- Communication 与 Interaction Overview 没有这里假设的直接等价模板。需要严格 notation 时选择支持它的 UML 工具，不要用 flowchart 冒充标准图。
- Profile diagram 的完整 notation 支持有限；需要正式 UML profile 时使用专业建模工具。

## 检查

若本机已有 PlantUML，可执行：

```bash
java -jar plantuml.jar -checkonly design.puml
```

`-checkonly` 只检查 PlantUML 语法，不证明 UML 语义正确，也不检查跨图一致性。默认不把源码发送到 public rendering server，不把源码或图片上传到第三方。用户只要求文本时，不创建文件或图片。
