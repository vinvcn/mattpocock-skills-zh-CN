# 文档相对代码的落地时机

这些 skills 不决定 `GLOSSARY.md` 的变更或 ADR 相对于它所描述的代码在什么时候提交。以下请求都不在范围内：把已规划的决定先压住，等代码落地再提交；给 ADR 加上 proposed/accepted 状态和一个晋升步骤；把规划文档先放到别处，等工作发布再说。

## 为什么这不在范围内

这个流程由用户自己管理，而团队之间的做法差别很大。有的团队希望在写任何代码之前，ADR 就已经在 main 上，这样决定在工作构建期间是已达成一致、且可见的。有的团队让 ADR 跟随构建它的 branch 一起提交，还有的团队干脆把规划文档完全放在 repo 之外。术语表也有同样的问题。skills 里的一条规则只会契合其中一种流程，而破坏其余的。

文档由 skills 来写。提交到哪里、什么时候提交，由你决定：你的分支策略、你的评审流程，或者你自己的 `CLAUDE.md` / `AGENTS.md`，都可以为你的 repo 定下规则。

## Prior requests

- #299: "grill-with-docs can write ADRs for unimplemented work, poisoning docs/adr/ as in-force context"
