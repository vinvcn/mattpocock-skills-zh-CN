---
name: setup-matt-pocock-skills
description: "为此仓库配置 engineering skills：设置 issue tracker、triage labels 词汇与 domain docs 布局，并写入中文输出约定。在首次使用其他 engineering skills 前运行一次。"
disable-model-invocation: true
---

# 配置 Matt Pocock 的 Skills

搭建 engineering skills 所假定的每仓库配置：

- **Issue tracker** - issues 存放在哪里（默认 GitHub；也原生支持 local markdown）
- **Triage labels** - 五个 canonical triage roles 使用的字符串
- **Domain docs** - `GLOSSARY.md` 与 ADRs 的位置，以及读取它们的 consumer rules
- **中文输出约定** - 使用自然、准确的简体中文，保留必要的命令、标识符和专用术语

这是 prompt-driven skill，不是确定性脚本。先探索，展示发现，与用户确认，然后写入。

## 流程

### 1. 探索

查看当前 repo，理解起始状态。读取已有内容，不要假设：

- `git remote -v` 和 `.git/config` - 这是 GitHub repo 吗？是哪一个？
- repo root 的 `AGENTS.md` 和 `CLAUDE.md` - 是否存在？其中是否已有 `## Agent skills` section？
- 检查仓库根目录下的 `GLOSSARY.md`、`GLOSSARY-MAP.md` 和旧文件 `CONTEXT.md`、`CONTEXT-MAP.md`。只有确认旧文件确实是领域术语表时，才建议用 `git mv` 将它改为对应的 `GLOSSARY` 文件名，并更新 `docs/agents/domain.md` 中的引用。如果文件另有用途，例如供 `CLAUDE.md` 引用的上下文说明，就保留原名。
- `docs/adr/` 以及任何 `src/*/docs/adr/` directories
- `docs/agents/` - 这个 skill 之前是否已经输出过内容？
- `.scratch/` - 表明已经在使用 local-markdown issue tracker 约定
- 是否已安装 `triage` skill（本 skill 旁边有 `triage` folder，或 available skills 中存在 `triage`）？这决定 Section B 是否运行。
- 识别领域驱动设计中的[限界上下文（bounded contexts）](https://martinfowler.com/bliki/BoundedContext.html)。绝大多数仓库只有一个。

### 2. 呈现发现并询问

总结已有内容和缺失内容。按顺序处理 sections：每次一个 section、一个回答，再进入下一个。

每部分先给出推荐答案，让用户用一个词就能确认。只有选项确实会影响后续做法时，才用一句话解释差别。已经查明答案的部分直接跳过。未安装 `triage` 时跳过 B 部分，只有一个限界上下文时跳过 C 部分。

**Section A - Issue tracker.**

> Explainer: "issue tracker" 是这个 repo 存放 issues 的地方。`to-tickets`、`triage` 和 `to-spec` 等 skills 会从中读取并写入；它们需要知道是调用 `gh issue create`、在 `.scratch/` 下写 markdown 文件，还是遵循你描述的其他工作流。请选择你实际用于跟踪这个 repo 工作的位置。

默认姿态：这些 skills 是为 GitHub 设计的。如果 `git remote` 指向 GitHub，推荐 GitHub。如果 `git remote` 指向 GitLab（`gitlab.com` 或 self-hosted host），推荐 GitLab。否则（或用户偏好），提供：

- **GitHub** - issues 位于 repo 的 GitHub Issues（使用 `gh` CLI）
- **GitLab** - issues 位于 repo 的 GitLab Issues（使用 [`glab`](https://gitlab.com/gitlab-org/cli) CLI）
- **Local markdown** - issues 作为文件位于本 repo 的 `.scratch/<feature>/` 下（适合个人项目或没有 remote 的 repos）
- **Other**（Jira、Linear 等）- 让用户用一段话描述工作流；skill 会把它记录为 freeform prose

把选择记录到 `docs/agents/issue-tracker.md`。GitHub 和 GitLab 模板中的 “PRs as a request surface” 选项默认关闭，保持该设置。用户日后若想将外部 PR 纳入分流队列，可以直接修改文件。

GitHub 或 GitLab tracker 需要一个 reachable 的 repo。当用户选择了其中一个，而没有任何 `git remote` 指向该 host 时，先向用户取得 repo URL 并接好（必要时 `git init`，然后 `git remote add origin <url>`），再继续后续步骤。在本目录内运行 `gh repo view` / `glab repo view` 能打印出该项目就算完成；如果不能，停下来并告诉用户缺少什么。

**Section B - Triage label vocabulary.** 如果未安装 `triage`，完全跳过本 section；未安装的 skill 不需要 labels。

如果已安装，只问一个问题：

> 是否保留默认 triage labels？（recommended: **yes**）

默认值是五个 canonical roles，label string 与 role name 相同：`needs-triage`、`needs-info`、`ready-for-agent`、`ready-for-human`、`wontfix`。回答 yes 就原样写入。只有用户说 no（通常因为 tracker 已使用其他名称，例如用 `bug:triage` 表示 `needs-triage`）时，才收集 overrides，避免 `triage` 创建重复 labels。

**Section C - Domain docs.** 默认 **single-context**：repo root 下一个 `GLOSSARY.md` + `docs/adr/`。这适合几乎所有 repo，直接写入，无需提问。

只有发现多个限界上下文时，才提供**多上下文布局**选项，并请用户确认想用哪种布局。采用多上下文布局时，根目录的 `GLOSSARY-MAP.md` 链接到各个上下文的 `GLOSSARY.md`。

**Section D - 中文输出约定。** 默认加入简体中文输出约定，直接写入，无需提问。用户使用其他语言与 agent 交流时，以用户选择的语言为准；这条约定只约束简体中文表达。

### 3. 确认并编辑

向用户展示草稿：

- 要添加到 `CLAUDE.md` / `AGENTS.md` 的 `## Agent skills` block（选择规则见 step 4），包括中文输出约定
- `docs/agents/issue-tracker.md`、`docs/agents/domain.md`，以及仅在安装了 `triage` 时才有的 `docs/agents/triage-labels.md` 内容

写入前允许用户修改。

### 4. 写入

**选择要编辑的文件：**

- 如果 `CLAUDE.md` 存在，编辑它。
- 否则如果 `AGENTS.md` 存在，编辑它。
- 如果两者都不存在，询问用户要创建哪一个；不要替用户选择。

当 `CLAUDE.md` 已存在时，绝不创建 `AGENTS.md`（反之亦然）；始终编辑已经存在的那个。

如果所选文件已有 `## Agent skills` block，就原地更新其内容，而不是追加重复 block。不要覆盖周围 sections 的用户编辑。

Block：

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary of the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout - "single-context" or "multi-context"]. See `docs/agents/domain.md`.

### 中文输出

使用简体中文交流时，表达应自然、直接。普通叙述使用完整中文；专用概念首次出现时可附英文，后文沿用一致的中文称呼。产品名、命令、代码标识符和配置值保持原样。提问、任务和状态汇报应清楚说明实际行动与结果，不逐字直译英文，不堆砌术语。涉及状态、条件和操作时，保持含义准确。
```

如果使用 GitLab，在 `### Issue tracker` 的摘要末尾补上一句“使用 `pr` 技能撰写合并请求（MR）的说明。”

只有安装了 `triage` 且 Section B 实际运行时，才包含 `### Triage labels` sub-block 并写入 `docs/agents/triage-labels.md`；否则两者都省略。

当 Section B 在 GitHub 或 GitLab 上运行后，创建 tracker 缺失的每个已配置 label（`gh label create` / `glab label create`）。

然后使用本 skill folder 中的 seed templates 作为起点写 docs files：

- [issue-tracker-github.md](./issue-tracker-github.md) - GitHub issue tracker
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md) - GitLab issue tracker
- [issue-tracker-local.md](./issue-tracker-local.md) - local-markdown issue tracker
- [triage-labels.md](./triage-labels.md) - label mapping（仅当安装了 `triage`）
- [domain.md](./domain.md) - domain doc consumer rules + layout

对于 "other" issue trackers，根据用户描述从头写 `docs/agents/issue-tracker.md`。

### 5. 完成

告诉用户配置已完成，日后可直接编辑 `docs/agents/*.md`。切换问题跟踪系统或从头配置时才需要重新运行此技能。中文输出约定保存在项目的智能体配置中，也可以直接编辑。更新技能后，用户还可以重新运行配置流程，把新增约定补入现有的 `## Agent skills` 区块，保留用户在区块周围的修改。
