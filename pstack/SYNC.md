# pstack 同步记录

## 最新同步

2026-12-30 同步 [`cursor/plugins@af458a9b`](https://github.com/cursor/plugins/tree/af458a9b16b38f5777f6961c27cd628910380dfa/pstack) 的 `pstack/` 子目录。上游插件版本为 `0.15.51`，完整提交为 `af458a9b16b38f5777f6961c27cd628910380dfa`。

## 同步范围

由 Codex 按本仓库的 [translate-skill](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/.skills/translate-skill/SKILL.md) 规则执行内容本地化。上游源码包按提交固定版本，逐文件核对 Git 对象标识及执行权限。不同步上游仓库的 Git 历史、发布流程或其他插件。Matt 中文版的同步和发版规则另见[仓库同步记录](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/SYNC.md)。

- 上游共 643 个文件。翻译 117 份 Markdown 和两个清单中的说明。另 524 个文件逐字节保留，包括原始许可、图片、脚本、依赖锁文件、测试样本与配置示例。测试目录下的 Markdown 是预期输出，保留原文。
- 主插件包含 60 个技能、22 份操作手册、2 个子智能体定义和 10 章指南。Benny 另有 3 个自动化技能，未注册为主插件命令。
- 中文版新增[领域术语表](./GLOSSARY.md)、[翻译术语表](./TRANSLATION-GLOSSARY.md)、[许可译本](./LICENSE.zh-CN.md)、本地 Claude Code 清单、Codex 调用配置及[独立 dsh 插件](./dsh-plugin/README.md)。派发子智能体时要求使用全新的上下文窗口。原有英文标题作为锚点或文件定位依据时，保留对应的 ID 或英文索引。
- Cursor 清单、本地 Claude Code 清单和 dsh 包初始版本均为 `0.15.51`。不改变 Matt 插件的版本，也不把 pstack 加入它的插件市场。dsh 包从本地源码构建。

## 验证

- [x] 对照上游检查 63 份技能的 frontmatter、调用设置、142 个代码块、1,877 段行内代码及链接目标。代码里的原文、预算选项的精确标签和测试样本按原样保留。
- [x] 在仓库根目录运行 `node scripts/check-translation.mjs`，用 `node scripts/audit-english.mjs` 复核英文片段，检查 README 索引、相对链接、锚点与 Git 空白字符。
- [x] `claude plugin validate pstack --strict` 通过。`npx skills@latest add ./pstack/skills --list` 可识别全部 60 个主技能。仓库根目录已有的 `CLAUDE.md` 加载警告仍会让 `claude plugin validate . --strict` 失败，未修改 Matt 的插件文件。
- [x] 在临时目录验证原脚本。`watch-pr` 通过 54 项测试。`statechart` 通过 403 项，失败 0 项。因未设置 `TLA2TOOLS` 和 `LEAN_SYSROOT`，另有 70 项 TLC 与 18 项 Lean 实时测试跳过。测试使用中文版 `references/render.md` 中原样保留的 CSS。
- [x] dsh 包通过构建、权限、引用及资源检查。用 `@deepseek-ai/dsh@0.4.0-rc.2` 的独立 web 配置安装本地包，确认插件已挂载，并通过实际技能注册表逐个读取 60 个技能。未调用在线模型或运行 Cursor 自动化。

## 同步记录

- 2026-12-30 首次引入 `cursor/plugins@af458a9b` 的 pstack 简体中文版。可在仓库根目录用 `git log -1 --diff-filter=A --format=%h -- pstack/SYNC.md` 定位本次独立提交。
