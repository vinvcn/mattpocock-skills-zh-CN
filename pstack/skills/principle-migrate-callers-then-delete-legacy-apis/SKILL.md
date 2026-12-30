---
name: principle-migrate-callers-then-delete-legacy-apis
description: "引入新内部 API 且仍有旧调用方时应用。在同一批改动中迁移调用方并删除旧 API，不保留兼容层。"
disable-model-invocation: true
---

# 迁移调用方后删除旧 API

- 更新测试，针对新契约做断言。删除只保护重构前实现细节的测试

**适用条件**
- 没有外部用户依赖向后兼容性
- 项目能够承受协调一致的破坏性变更
- 新 API 属于简化或重构工作的一部分
