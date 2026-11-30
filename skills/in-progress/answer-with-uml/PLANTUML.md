# PlantUML 对应语法

PlantUML 是文本绘图工具，不是 UML 标准本身。它包含 UML 与非 UML 图种，部分记号是工具自己的简化。这里只列常用 UML 沟通模板；以 [PlantUML 官方文档](https://plantuml.com/) 核对具体语法，以 `UML-SEMANTICS.md` 核对含义。

省略 themes、colors 与 layout tuning，除非它们承载语义或用户明确要求。Identifiers 使用短 aliases；显示名称可用中文。每段源码都可以独立渲染。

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
alt [payment approved]
  Gateway --> Checkout : receipt
  Checkout --> Customer : confirmation
else [else]
  Gateway --> Checkout : decline(reason)
  Checkout --> Customer : rejection(reason)
end
@enduml
```

`->` 发送 message，`-->` 常用于 return message。它们不足以单独证明完整 transaction 或精确 timing。使用 `activate` / `deactivate` 表达 execution，使用 `create` 与 `destroy` 表达 lifecycle；不要混为一谈。

常用 fragments：`alt` / `else`、`opt`、`loop`、`par`，每个以 `end` 关闭。Guards 写在 fragment operand label 中，例如 `alt [payment approved]`。`else [else]` 使用 UML else guard，其含义是其他 guards 的析取的否定。只为当前问题需要的路径添加 fragments。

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
