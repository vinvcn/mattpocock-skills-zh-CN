## 最新同步

`mattpocock/skills@688f28b`（上游 `main`，未发版，最新 release 仍为 v1.3.2）于 2026-12-26

## 版本管理

上游版本和提交号用来追溯同步来源。本仓库独立发版，Claude Code 插件、Marketplace 中的插件条目和 dsh 的 npm 包共用一个发行版本号。

- **同步上游时**，更新本文的同步记录。准备正式发版时才升级发行版本。仅修复本仓库的问题无需新增上游同步记录。
- **发布中文版时**，三处版本号一起递增。即使只修复 dsh 或中文翻译，也要使用新版本号。[npm 已发布的版本不能覆盖或复用](https://docs.npmjs.com/cli/v11/commands/npm-publish/#description)。

例如，上游仍为 `1.3.2` 时，本仓库可以从 `1.3.3` 升到 `1.3.4`。之后同步上游 `1.3.3` 时，保留本仓库的 `1.3.4`，下次发布补丁用 `1.3.5`。

### 统一升级版本号

在仓库根目录运行下列命令之一。每个示例都从 `1.3.3` 开始。

| 变更 | 命令 | 新版本 |
| --- | --- | --- |
| 修复问题或改进译文 | `node scripts/bump-version.mjs patch` | `1.3.4` |
| 新增向后兼容的功能 | `node scripts/bump-version.mjs minor` | `1.4.0` |
| 引入不兼容的变更 | `node scripts/bump-version.mjs major` | `2.0.0` |
| 指定更高的正式版本 | `node scripts/bump-version.mjs 1.5.0` | `1.5.0` |

在命令末尾加 `--dry-run` 可以预览。脚本会更新四个文件中的五个字段。

- `.claude-plugin/plugin.json` 和 `dsh-plugin/package.json` 的 `version`
- `.claude-plugin/marketplace.json` 的 `plugins[0].version`
- `dsh-plugin/package-lock.json` 的 `version` 和 `packages[""].version`

若现有版本不一致，脚本会在写入前停止。请核对上次发布的版本并修正差异，再重新运行脚本。脚本只修改文件，不会提交、打标签或发布。

### 验证与发布

1. 运行 `npm --prefix dsh-plugin run version:check` 校验三处发行版本，再运行 `claude plugin validate . --strict` 检查插件清单。
2. 检查差异，将四个文件一起提交。按 `v<发行版本>` 创建 GitHub Release，例如 `v1.3.4`。
3. 发布 Release 后，[发布工作流](./.github/workflows/publish-dsh-plugin.yml) 会核对标签与 npm 包版本，并在打包前运行版本校验、构建、测试和验证。全部通过后自动发布到 npm。

## 同步记录

- 2026-12-26：已同步 `mattpocock/skills@688f28b`（上游 `main`，v1.3.2 之后的 72 个提交，未发版）：新增 in-progress `software-factory`、`perfect-docs` skill；`chief-of-staff` 重写并改名为 `ea`（聚焦委托与记忆）；移除 `misc/setup-pre-commit` 与 `teach/GLOSSARY-FORMAT.md`；`code-review` 改为审查 merge-base 以来的全部变更（含未提交内容）并取消 400 词上限；`implement` 先提交再 review，并随 ticket 获取 spec；`implement-spec` 每个 ticket 使用全新的 implementer，收尾时重写 PR 正文并贴出 review 报告；`setup-matt-pocock-skills` 以限界上下文取代 monorepo 信号，GitHub frontier 查询改读 sub-issues API，GitLab 改用 `glab mr note create`；`grilling` 不再在 sub-agent 探索期间提问；`wayfinder`、`to-tickets`、`domain-modeling`、`tdd`、`handoff`、`teach`、`prototype`、`retro`、`wizard`、`improve-codebase-architecture` 及对应 docs 页面随上游刷新；`.out-of-scope/` 新增 `doc-landing-flow`、`grilling-question-metadata` 两条记录；README 安装章节新增按 commit 固定安装单个 skill。上游未发版（仍为 v1.3.2），plugin 版本无变化，dsh-plugin 无需 bump；dsh 技能数 38 → 39。采用 skill-guided content localization，由 Claude（Claude Code）执行翻译。维护 commit 为 `a7d6940`。
- 2026-11-10：已同步 `mattpocock/skills@d1478fc`（v1.3.2）：8 个 skill 明确要求 subagent 使用全新的 context window，维护指南同步补充这一约定；Claude plugin 与 dsh-plugin 版本统一升级为 `1.3.2`，发布时通过同名 GitHub Release 自动发布 npm。采用 skill-guided content localization，由 Codex 执行翻译。维护 commit 为 `ca6464f`。
- 2026-10-28：已同步 `mattpocock/skills@59db609`：新增 in-progress `chief-of-staff` skill；`setup-matt-pocock-skills` 落地 reachable repo 检查、tracker label 创建，GitHub tracker 换用 sub-issue 与 native blocking 新约定；`implement` 先 fetch 传入的 ticket reference 并复述标题；`grilling` 新增「yes 即接受推荐答案」措辞规则；28 个 docs 页面随上游 prose 重写刷新；`.out-of-scope/` 新增 6 条记录并新增顶层 `SCOPE.md` 译本；README 安装章节随上游重构，新增 Codex、Copilot、Gemini CLI 路线（安装路径已适配本仓库）。上游未发版（仍为 v1.3.1），plugin 版本无变化，dsh-plugin 无需 bump。维护 commit 为 `72f94d0`。
- 2026-10-08：已同步 `mattpocock/skills@24fe0ef`（v1.3.1）：`implement-spec`、`pr`、`retro` 从 in-progress 毕业至 engineering，移除 `resolving-merge-conflicts`，`CONTEXT.md`/`CONTEXT-MAP.md` 约定重命名为 `GLOSSARY.md`/`GLOSSARY-MAP.md`，并落地上游的 em-dash 清理与跨 skill 调用措辞修正；维护 commit 为 `f659bb3`，PR 为 [#40](https://github.com/vinvcn/mattpocock-skills-zh-CN/pull/40)。
- 2026-09-24：已同步 `mattpocock/skills@c55ee46`，新增 beta `pr` skill 的简体中文翻译；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `d71a03d`。
- 2026-09-17：已同步 `mattpocock/skills@959a8e9` 对 `retro` 的 deterministic checks 指引，并补齐既有的 `Skills` 行为说明；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `fb3bd36`。
- 2026-08-25：已同步 `mattpocock/skills@6654f6b` 的内容变化；由 Codex 自动翻译并通过本地结构、行为不变量和 Markdown 检查，维护 commit 为 `df042c8`，PR 为 [#29](https://github.com/vinvcn/mattpocock-skills-zh-CN/pull/29)。该工作使用 `/Users/hcc/projects/mattpocock-skills-zh-CN` 作为持久化维护副本。
