# UML 2.5.1 语义参考

本文件是设计沟通用的精简指引，不替代规范。语义基线为 OMG **UML 2.5.1**，文档 `formal/17-12-05`，发布于 2017 年 12 月：[规范 PDF](https://www.omg.org/spec/UML/2.5.1/PDF) 与 [版本信息](https://www.omg.org/spec/UML/2.5.1/About-UML)。

UML model 是被描述系统的抽象；diagram 是 model 的一个视图，不是 model 本身。不同图可以投射同一批 elements。语法正确或外观相似都不能证明语义正确。

## 标准图分类

规范 Annex A 的 Figure A.5 将主要图种归为 structure 与 behavior 两大类，共 14 种。该分类是逻辑组织，规范允许在一个视图中混合结构和行为 elements。

| 分类 | 图种 | 回答的问题 | 规范章节 |
| --- | --- | --- | --- |
| Structure | Class Diagram | classifiers、features 与 relationships | 9、11 |
| Structure | Object Diagram | 某时刻的 instances 与 links | 9 |
| Structure | Package Diagram | model 的 packages 与依赖 | 12 |
| Structure | Composite Structure Diagram | classifier 内部的 parts、ports 与 connectors | 11 |
| Structure | Component Diagram | components 及其 provided/required interfaces | 11 |
| Structure | Deployment Diagram | artifacts 在 nodes 上的部署 | 19 |
| Structure | Profile Diagram | stereotypes、metaclasses 与 extensions | 12 |
| Behavior | Activity Diagram | actions 之间的 control/object flows | 15 |
| Behavior | State Machine Diagram | 对象随 events 发生的状态变化 | 14 |
| Behavior | Use Case Diagram | actors 与系统提供的 use cases | 18 |
| Behavior / Interaction | Sequence Diagram | lifelines 上的消息与 occurrence 顺序 | 17 |
| Behavior / Interaction | Communication Diagram | lifelines 间的消息及其结构关系 | 17 |
| Behavior / Interaction | Interaction Overview Diagram | interaction fragments 的控制组织 | 17 |
| Behavior / Interaction | Timing Diagram | lifeline 状态随时间的变化与时间约束 | 17 |

不要把 C4、ER、BPMN、flowchart 或 DFD 当作 UML 图种。它们可以另有用途，但应明确标成其他表示法。

## 一、先说人话

### 结构图：系统“长什么样”

| 图 | 为什么需要它 | 适合做什么 |
| --- | --- | --- |
| **类图 Class** | 先统一语言：有订单、客户、商品这些“种类”，它们各有什么信息、能做什么、彼此什么关系。 | 梳理领域模型、代码类型、继承、关联和数量关系。例如：一个订单包含多个订单项。 |
| **对象图 Object** | 类图说的是“订单 generally 长什么样”，对象图看的是“这一张订单此刻具体是什么样”。 | 展示某个时刻的具体对象、属性值和连接。例如：订单 42 属于张三，目前包含两件商品。适合讲解例子、测试数据和异常现场。 |
| **包图 Package** | 东西多了，需要分组，并看清各组之间谁依赖谁。 | 展示模型或代码的分包、分层、命名空间和依赖。例如：`order` 依赖 `payment`，但 `payment` 不应反向依赖 `order`。 |
| **组合结构图 Composite Structure** | 想看清楚一个整体内部由哪些零件组成、零件之间怎么接线。 | 描述某个类、组件或系统内部的 parts、ports 和 connectors。例如：订单服务内部有校验器、计价器和库存端口。 |
| **组件图 Component** | 把系统看成一组可以替换、组合的模块，重点看模块对外提供什么、需要别人提供什么。 | 划分模块边界和接口契约。例如：结算组件需要支付接口，支付组件提供该接口。适合模块设计和集成关系。 |
| **部署图 Deployment** | 软件设计好了，还要说明它到底安装、运行在哪里。 | 展示服务、程序包等部署到哪些服务器、容器或设备上，以及节点之间的通信路径。适合部署方案、环境规划和基础设施沟通。 |
| **剖面图 Profile** | UML 自带的词不够用，想给某个行业或平台定义一套受约束的专用词汇。 | 定义 stereotype、tagged value 等 UML 扩展。例如：统一规定 `<<RESTService>>` 的含义和必填属性。通常用于建模规范，而不是画普通业务流程。 |

### 行为图：系统“怎么运转”

| 图 | 为什么需要它 | 适合做什么 |
| --- | --- | --- |
| **活动图 Activity** | 想讲清楚一件事从开始到结束怎么做，包括步骤、分支、并发和汇合。 | 描述下单、审批、履约等流程。例如：校验订单后，同时检查库存和冻结余额，两者完成后再生成出库任务。 |
| **状态机图 State Machine** | 想讲清楚一个东西一生有哪些状态，发生什么事件后会变成什么状态。 | 描述订单从待支付、已支付到已发货、已关闭的变化；也适合连接、任务、设备等生命周期。 |
| **用例图 Use Case** | 在深入设计前，先确认系统为谁提供什么价值。 | 展示客户可以下单、取消订单，运营人员可以退款。适合梳理系统范围、参与者和业务目标，不是画页面或按钮。 |
| **时序图 Sequence** | 一次协作涉及很多人或模块，需要按先后顺序看清谁给谁发了什么。 | 描述客户、结算服务、支付网关之间的调用和返回。适合分析正常流程、失败流程、异步消息和接口调用顺序。 |
| **通信图 Communication** | 同样讲对象互发消息，但更关心“哪些对象彼此相连、怎样协作”，不想突出一条时间轴。 | 展示几个对象基于现有关系完成一次协作，并用编号表示消息次序。适合强调对象角色和结构关系。 |
| **交互概览图 Interaction Overview** | 一个业务流程里有多段复杂交互，每张时序图只讲一段，需要一张总目录把它们串起来。 | 把“提交订单”“支付”“取消”等交互片段，按分支、并行和顺序组织成总流程。 |
| **计时图 Timing** | 普通先后顺序不够，必须明确多长时间、何时变化、是否超时。 | 描述心跳间隔、信号持续时间、超时点和截止时间。例如：支付请求发出后 30 秒内必须收到确认。 |

## Class Diagram

只展示当前问题需要的 classifiers、attributes、operations 和 relationships。

- **Attribute** 表达实例的结构性值；**operation** 表达可请求的行为。典型形状为 `name: Type [multiplicity]` 与 `name(parameter: Type): ReturnType`。
- **Multiplicity** 标明允许的实例数量：`0..1` 表示可选，`1` 表示恰好一个，`*` 表示零个或多个，`1..*` 表示至少一个。Association end 未画出 multiplicity 时，不能据此推断模型中的值；Property 完整声明中省略 `[multiplicity-range]` 才隐含 `1`。
- **Generalization** 从 specific classifier 指向 general classifier，使用空心三角形箭头。
- **Realization** 从实现方指向被实现的 specification，例如 interface，使用虚线与空心三角形箭头。
- **Association** 描述 classifiers 的实例之间的结构化关系。它不代表调用顺序，也不自动表示 ownership。关联端的 role 与 multiplicity 属于关联端所指向的那一侧。
- **Navigability** 表示可沿关联导航，开放箭头不是 generalization 箭头，也不等同于一次 method call。
- **Aggregation** 的空心菱形位于 whole 一端，表达 whole/part grouping。它本身不声明 part 的生命周期由 whole 控制。
- **Composition** 的实心菱形位于 composite 一端。Composite 对 parts 的存在与存储负责；一个 part 同时最多属于一个 composite。只有生命周期语义确实是设计的一部分时才使用它。
- **Dependency** 从 client 指向 supplier，表示 client 的定义或实现需要 supplier。它比 association 更弱，不表示实例间存在稳定 link。

类图表达结构，不把一条 association 画成运行时调用链。领域概念与代码 class 可以处在不同 abstraction levels，但必须标明当前是哪一种。

## Sequence Diagram

Sequence diagram 描述 interaction 中 lifelines 之间的 messages 及其 occurrence specifications 的顺序。

- 每条 lifeline 有自己的 occurrence 顺序。垂直位置表达顺序，不自动提供跨 lifelines 的精确时间或持续时间。
- 完整 message 应有明确 sender 与 receiver。Lost message 只有已知 sender，found message 只有已知 receiver；必须使用对应记号和语义，不能用普通箭头代替。Label 使用 operation 或 signal 的名称，不要把无副作用的文字箭头当作已定义 API。
- Activation 表示 execution specification 的持续时间，不表示 object 的创建时间。Object creation 与 destruction 是不同事件。
- Return message 是返回通信，不是 function 内部的每个动作。Arrow style 的精确语义必须与所用 notation 对齐，不能只凭粗细或颜色推断同步性。
- `alt` 表示带 guards 的备选 operands，`opt` 表示条件执行，`loop` 表示重复，`par` 表示可交错执行的 operands。写出 guards，避免把备选路径画成顺序必然发生。`else` guard 表示同一 combined fragment 中其他 guards 的析取的否定。
- **ActivityPartition（泳道）属于 Activity，不属于 Interaction。** 绘图工具在 Sequence diagram 中提供的 participants 外框、消息分组或类似泳道的布局，只是 interaction 的视图组织，不承担 ActivityPartition 的职责与 token-flow 语义。需要按职责组织行为流程时使用 Activity diagram，需要消息顺序时保留 Sequence diagram。
- Sequence diagram 不证明 transactions、threading 或 timing。需要这些结论时显式建模，或另加约束。

Sequence diagram 回答「谁向谁发出什么消息，顺序如何」。Class diagram 中的 association、component dependency 或 deployment link 都不能替代它。

## State Machine Diagram

State machine 描述一个 entity 对 events 的响应及其生命周期中的 states。

- **State** 是某种条件或状况；**transition** 连接 source 与 target。**Action** 是可执行行为，不是 state。
- Transition label 的核心形状是 `trigger [guard] / effect`。Trigger 等待 event，guard 是在给定上下文求值的布尔条件，effect 是 transition 触发时执行的行为。
- 不要把 `[guard]` 当 trigger，也不要把 `/ effect` 写成 target state。
- State 内的 `entry`、`exit`、`do` 区分进入、离开和处于该状态期间的行为。外部 self-transition 会离开并重新进入 source state，执行 exit 与 entry；内部 transition 留在当前 state 内。
- Initial pseudostate 不是可持续停留的普通 state。Final state 表示 enclosing Region 完成；仅当该 Region 直属 StateMachine 且其他 Regions 也完成时，才表示整个 StateMachine 完成。
- Event processing 遵循 run-to-completion。图中未说明的 queueing、并发或优先级不能被读者默认推断。

State machine 适合生命周期与事件响应；Activity diagram 适合工作如何经过 actions 推进。不要用 state names 伪装业务流程步骤。

## Activity Diagram

Activity diagram 描述 actions 之间的 control flows 与 object flows。它是行为流程，不是 object 的生命周期。

- 区分 action、object flow 与 control flow。Decision 选择路径，fork 分出并发 flows，join 同步 flows。
- **ActivityPartition（泳道）** 是一种 ActivityGroup，用于标识具有共同特征的 ActivityNodes，也可包含 ActivityEdges。它常用于组织单位、业务角色、执行资源或其他分类；partitions 可以共享内容，不能默认它们互斥。
- Partition 可通过 `represents` 关联被代表的 element，并据此约束其中 nodes 所调用的行为。仅当这种关联及其约束明确时，才进一步陈述 classifier、instance 或 property 的职责与调用目标；仅凭泳道名称不能证明 ownership、具体执行实例、部署位置或线程边界。
- **ActivityPartition 不改变 token flow。** 它不引入 decision、fork、join、并发或消息顺序。跨泳道 flow 仍是同一个 Activity 中的 control flow 或 object flow，不自动成为 method call、message 或接口契约。
- UML 允许 hierarchical 与 multidimensional partitions。泳道是 ActivityPartition 的一种记法；需要这些结构时明确画出层级或维度，不能用相邻栏位暗示未建模的关系。
- UML swimlane 与 BPMN pool/lane 不是同一套语义。不要从 UML 泳道自动推出 BPMN participant、pool 间的 message flow 或独立流程边界。

## Component 与其他图

- **Component Diagram**：Component 通过 provided 与 required interfaces 展示契约和依赖。Component 不等于任意方框，interface 也不等于某个 REST route。
- **Deployment Diagram**：展示 nodes、artifacts、deployment 与 communication paths。连线不表示某次请求的先后顺序。
- **Use Case Diagram**：Use case 表达 actor 与 subject 交互所达成的目标或价值，不是 UI 页面清单或 function decomposition。`include` 指向被复用的必需行为；`extend` 从扩展行为指向 base use case，并依赖 extension points 与 condition。
- **Object Diagram**：Instance specification 与 link 是实例层事实，不与 class 和 association 混为一谈。
- **Composite Structure Diagram**：展示 classifier 的内部 parts、ports 与 connectors，不是把 component dependency 图换个标题。
- **Communication Diagram**：用带顺序标号的 messages 强调 lifelines 及其结构关系；不是 sequence diagram 的任意排版变体。
- **Interaction Overview Diagram**：组织 interaction fragments；不要用来替代普通业务流程而不说明其中 fragments。
- **Timing Diagram**：表达时间约束与随时间变化的状态，不用 sequence diagram 的垂直距离代替时间单位。
- **Package / Profile Diagram**：分别表达 model packaging 与 UML extension。Stereotype 需要明确含义，不把任意团队标签当成标准 UML 术语。

## 约束与跨图一致性

用 `{constraint}` 或注释表达 notation 无法承载的约束；需要正式 constraint language 时再使用 OCL，并指出它属于 OCL，不是 UML diagram taxonomy 中的一种图。

检查所有视图是否指向同一个 model：

1. 同名 element 的含义、abstraction level 与 ownership 一致。
2. Sequence messages 不发明 class/component interfaces 中不存在的契约；如有意提出新契约，标成提案。
3. Multiplicity 位于正确 association end，generalization 与 composition 的箭头或菱形位于正确一端。
4. States、events、actions 与 messages 不互相冒充。
5. 未画出的细节保持未知，不被解释为不存在。

规范定位：基础与 dependency 见 Clause 7，classifiers 与 associations 见 Clause 9，components 与 composite structures 见 Clause 11，state machines 见 Clause 14，activities 见 Clause 15，interactions 见 Clause 17，use cases 见 Clause 18，deployments 见 Clause 19。
