---
name: principle-laziness-protocol
description: "重构、评估 diff 大小，或想增加抽象、层次、逐层传递信号时应用。优先考虑删除，选择能解决问题的最小改动。"
disable-model-invocation: true
---

# 偷懒原则

- **集中决策。** 不要在多处重复同一个判断。以唯一可信来源做出决策，再用简单标志传递结果。
- **尽量缩小 diff。** 只做能解决问题的最小改动。少写几行胜过「优雅」的样板代码。
