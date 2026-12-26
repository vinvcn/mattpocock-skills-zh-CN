## 最新同步

`mattpocock/skills@688f28b`（上游 `main`，未发版，最新 release 仍为 v1.3.2）于 2026-12-26

提醒：每次同步上游导致 `.claude-plugin/plugin.json` 版本变化时，要同步 bump
`dsh-plugin/package.json` 并按同名 tag 打 GitHub Release，`publish-dsh-plugin.yml`
workflow 会自动把 dsh 插件发布到 npm。

`.claude-plugin/marketplace.json` 的 plugin 条目同样声明了 `version`（随上游
`mattpocock/skills@688f28b` 引入，供按版本比较的 marketplace client 识别新版本），
发版时与上面两处一起更新。`dsh-plugin` 的 `version:check`（`prepack` 门禁之一）
会校验这三处一致。

## 同步记录

- 2026-12-26：已同步 `mattpocock/skills@688f28b`（上游 `main`，v1.3.2 之后的 72 个提交，未发版）：新增 in-progress `software-factory`、`perfect-docs` skill；`chief-of-staff` 重写并改名为 `ea`（聚焦委托与记忆）；移除 `misc/setup-pre-commit` 与 `teach/GLOSSARY-FORMAT.md`；`code-review` 改为审查 merge-base 以来的全部变更（含未提交内容）并取消 400 词上限；`implement` 先提交再 review，并随 ticket 获取 spec；`implement-spec` 每个 ticket 使用全新的 implementer，收尾时重写 PR 正文并贴出 review 报告；`setup-matt-pocock-skills` 以限界上下文取代 monorepo 信号，GitHub frontier 查询改读 sub-issues API，GitLab 改用 `glab mr note create`；`grilling` 不再在 sub-agent 探索期间提问；`wayfinder`、`to-tickets`、`domain-modeling`、`tdd`、`handoff`、`teach`、`prototype`、`retro`、`wizard`、`improve-codebase-architecture` 及对应 docs 页面随上游刷新；`.out-of-scope/` 新增 `doc-landing-flow`、`grilling-question-metadata` 两条记录；README 安装章节新增按 commit 固定安装单个 skill。上游未发版（仍为 v1.3.2），plugin 版本无变化，dsh-plugin 无需 bump；dsh 技能数 38 → 39。采用 skill-guided content localization，由 Claude（Claude Code）执行翻译。维护 commit 为 `a7d6940`。
- 2026-11-10：已同步 `mattpocock/skills@d1478fc`（v1.3.2）：8 个 skill 明确要求 subagent 使用全新的 context window，维护指南同步补充这一约定；Claude plugin 与 dsh-plugin 版本统一升级为 `1.3.2`，发布时通过同名 GitHub Release 自动发布 npm。采用 skill-guided content localization，由 Codex 执行翻译。维护 commit 为 `ca6464f`。
- 2026-10-28：已同步 `mattpocock/skills@59db609`：新增 in-progress `chief-of-staff` skill；`setup-matt-pocock-skills` 落地 reachable repo 检查、tracker label 创建，GitHub tracker 换用 sub-issue 与 native blocking 新约定；`implement` 先 fetch 传入的 ticket reference 并复述标题；`grilling` 新增「yes 即接受推荐答案」措辞规则；28 个 docs 页面随上游 prose 重写刷新；`.out-of-scope/` 新增 6 条记录并新增顶层 `SCOPE.md` 译本；README 安装章节随上游重构，新增 Codex、Copilot、Gemini CLI 路线（安装路径已适配本仓库）。上游未发版（仍为 v1.3.1），plugin 版本无变化，dsh-plugin 无需 bump。维护 commit 为 `72f94d0`。
- 2026-10-08：已同步 `mattpocock/skills@24fe0ef`（v1.3.1）：`implement-spec`、`pr`、`retro` 从 in-progress 毕业至 engineering，移除 `resolving-merge-conflicts`，`CONTEXT.md`/`CONTEXT-MAP.md` 约定重命名为 `GLOSSARY.md`/`GLOSSARY-MAP.md`，并落地上游的 em-dash 清理与跨 skill 调用措辞修正；维护 commit 为 `f659bb3`，PR 为 [#40](https://github.com/vinvcn/mattpocock-skills-zh-CN/pull/40)。
- 2026-09-24：已同步 `mattpocock/skills@c55ee46`，新增 beta `pr` skill 的简体中文翻译；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `d71a03d`。
- 2026-09-17：已同步 `mattpocock/skills@959a8e9` 对 `retro` 的 deterministic checks 指引，并补齐既有的 `Skills` 行为说明；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `fb3bd36`。
- 2026-08-25：已同步 `mattpocock/skills@6654f6b` 的内容变化；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `df042c8`，PR 为 [#29](https://github.com/vinvcn/mattpocock-skills-zh-CN/pull/29)。该工作使用 `/Users/hcc/projects/mattpocock-skills-zh-CN` 作为持久化维护副本。
