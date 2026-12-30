---
name: setup-pstack
description: 配置 pstack 各角色使用的模型和推理预算。检测可用模型，写入一条始终生效的规则来覆盖技能默认值。适用于 /setup-pstack、「配置 pstack 模型」「pstack 预算」或需要调整 pstack 模型选择的场景。
---

# 设置 pstack

写入 `~/.cursor/rules/pstack-models.mdc`，用这条始终生效的规则为 pstack 的每个角色指定模型。

## 步骤

### 1. 检测可用模型

列出本次会话中可以传给 `Task` 子智能体的模型标识符（slug）。这是可靠的信息来源。如果 Cursor 还提供能列出用户有权使用的模型的 API 或 CLI，优先用它获取更完整的清单。如果一个也检测不到，请用户粘贴自己可以使用的模型标识符。实际模型标识符必须确认可用后才能写入。别名 `inherit-parent` 和 `auto` 始终有效，即使它们不在检测出的标识符中。

### 2. 读取当前状态

下方第 5 步展示的规则给出了角色到模型的默认映射。如果 `~/.cursor/rules/pstack-models.mdc` 已经存在，读取文件，把其中的 `# budget` 行和各角色的配置值视为当前选择。否则从默认值开始。如果某行的角色未列在第 5 步，例如 `hardest tasks`、`architect runners`、`reflect tooling` 或 `why investigators`，说明该角色已停用。删除这一行。

早期默认配置曾在评审小组中使用另一款 Gemini 模型，后来又改用 `gemini-4-neon-high`。因此，无论规则版本如何，遇到 `gemini-4-neon-high` 条目，或符合 `gemini-4-*` 但不符合 `gemini-4-neon-*` 的条目时，只要它位于评审小组角色（`arena runners`、`arena cross-judge pool`、`interrogate reviewers`）中，就视为旧默认值。逐一将它们替换为 `gemini-4-neon-xhigh`。其他任何推理级别的 Gemini 4 Neon 条目都视为用户自己的选择，予以保留。告诉用户替换了哪些条目。

没有 `# defaults: 3` 行的规则由旧版设置流程生成。旧流程会为每个角色都写一行，因此有些值是当时的默认值，并非用户主动选择。进入第 3 步前，按以下规则替换。

- 如果 `arena cross-judge pool` 列表恰好包含一个 `claude-fable-*` 条目、一个 `claude-opus-*` 条目和一个 `gemini-*` 条目，不论顺序，都换成第 5 步中该角色的列表。Fable 和 Opus 来自同一家厂商，Fable 能当裁判的场合，Opus 也能当裁判。
- 将 `# budget: unlimited` 行的预算改为 `large`，因为没有角色会使用高于 `xhigh` 的推理级别。
- 如果规则还缺少 `# defaults: 2` 行，就把匹配 `grok-*` 的标识符视为旧标识符。对于 `feature, refactoring`、`bug-fix`、`perf-issue`、`hillclimb` 或 `swarm workers`，将旧标识符换成第 5 步中相应角色的默认值。对于评审小组角色（`arena runners`、`arena cross-judge pool`、`interrogate reviewers`），如果列表恰好包含一个 `claude-opus-*` 条目和一个旧标识符，不论顺序，都换成第 5 步中该角色的列表。在其他任何列表中，把每个旧标识符替换为 `claude-opus-5-5-high-fast`。

其余所有值都视为用户自己的选择，予以保留，包括其他角色中的旧标识符，以及所有 `inherit-parent` 和 `auto` 值。告诉用户替换了哪些值。

### 3. 选择预算，映射模型并确认

**(a) 询问预算。** 优先使用 AskQuestion 提问，尽量避免自由文本。提供以下三个选项，标签必须原样使用。如果规则中记录了当前预算，说明当前预算。如果没有规则，说明 `large` 与技能默认值一致。

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) 应用预算。** 从技能默认值生成工作表。再次运行时，保留所有在模型系列、列表或别名（`inherit-parent`、`auto`）上做过调整的角色。模型系列按 **arena** 技能的阶段 A 定义，因此 Fable 自成一个系列。每个角色的目标推理级别由其默认推理级别按预算调整得出。`large` 保持原级别，`medium` 降低一级，`small` 降低两级，级别从高到低为 `xhigh` > `high` > `medium` > `low`。所有角色的级别都不得高于 `xhigh`，目标达到最低级别后就不再降低。大多数默认值都是 `xhigh`，每个预算标签都标出了这些默认值调整后的级别。将角色中每个实际模型标识符的推理级别字段设为该角色的目标级别，评审小组的条目也包括在内。推理级别字段是标识符的最后一段，如果末尾为 `fast`，则取倒数第二段。如果调整结果不在检测到的标识符中，就从检测到的同系列标识符中，选择不高于目标级别且级别最高的那个。没有合适选项时，标记该角色需要用户选择。`inherit-parent` 和 `auto` 保持不变。因此，`medium` 会将 `claude-opus-5-5-xhigh-fast` 改为 `claude-opus-5-5-high-fast`，将 `claude-opus-5-5-high-fast` 改为 `claude-opus-5-5-medium-fast`。`small` 则会分别将它们改为 `claude-opus-5-5-medium-fast` 和 `claude-opus-5-5-low-fast`。Opus 5.5 始终使用带 `-fast` 的标识符，因此每个 Opus 5.5 配置值都必须以 `-fast` 结尾。Fable 5.2 和 Gemini 没有快速版标识符，绝不要自行写一个。Gemini 4 Neon 的标识符覆盖 `low` 到 `xhigh`，没有 `max` 或 `fast` 版本，因此其席位默认使用最高级别的 `gemini-4-neon-xhigh`。评审小组中的 Gemini 4 Neon 条目单独计算目标级别，以 `xhigh` 为起点按预算调整。`large` 保留 `gemini-4-neon-xhigh`，`medium` 写入 `gemini-4-neon-high`，`small` 写入 `gemini-4-neon-medium`。

**(c) 展示各角色并确认。** 展示每个角色及其模型，把不在检测结果中的实际模型标识符标为需要用户选择。还要列出第 2 步删除的每一行。询问用户是照此接受，还是要调整某些角色。可选项包括检测到的推理级别为 `xhigh` 或更低的模型，以及 `inherit-parent` 和 `auto`（两者都表示让该角色使用父会话的模型，使用 Auto 的用户可以借此继续使用 Auto）。优先使用 AskQuestion 提问，尽量避免自由文本。评审小组角色（arena runners、interrogate reviewers）的值是列表，每个条目都会运行一个子智能体，别名条目也算在内，所以列表长度决定子智能体数量。`arena cross-judge pool` 也是列表，但 Arena 只会运行一个裁判。它按列表顺序尝试，只考虑与父智能体模型来自不同厂商的值，所以请按偏好排序。Fable 和其他 Claude 模型来自同一家厂商。`inherit-parent` 或 `auto` 绝不用于裁判。`swarm workers` 是每个执行智能体的默认模型，除非竞赛或比较任务为每个方案单独指定了其他模型。

### 4. 验证

写入的每个实际模型标识符都必须在检测结果中，且推理级别不得高于 `xhigh`。`inherit-parent` 和 `auto` 始终通过验证。如果用户选择的实际模型标识符不可用，停下来请用户重新选择。

### 5. 写入规则

写入 `~/.cursor/rules/pstack-models.mdc`，包含 `alwaysApply: true`、`# defaults: 3` 行、标明所选预算标签及该标签对应推理级别的 `# budget` 行，以及每个角色各自的配置行。角色标签要与 poteto-mode 使用的完全一致。覆盖整个文件，确保多次运行保持幂等。格式如下。

```
---
description: pstack per-role model choices (overrides skill defaults)
alwaysApply: true
---
# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit Task `model` and spawn `generalPurpose`). Alias entries in a panel list still count toward its fan-out.
# defaults: 3
# budget: large (xhigh)
feature, refactoring: claude-opus-5-5-xhigh-fast
bug-fix: claude-opus-5-5-xhigh-fast
perf-issue: claude-opus-5-5-xhigh-fast
hillclimb: claude-opus-5-5-xhigh-fast
judgment and prose: claude-opus-5-5-xhigh-fast
arena runners: claude-fable-5-2-high, claude-opus-5-5-high-fast, gemini-4-neon-xhigh
arena cross-judge pool: claude-opus-5-5-high-fast, gemini-4-neon-xhigh
swarm workers: claude-opus-5-5-high-fast
interrogate reviewers: claude-fable-5-2-high, claude-opus-5-5-high-fast, gemini-4-neon-xhigh
```

### 6. 确认

告诉用户规则已经写入，会在新会话中生效。再次运行本技能即可更新规则。

### 7. 询问是否创建验证技能（可选）

检查项目能否通过操作真实应用来证明行为符合预期（是否有 `verify-*` 技能或现成的验证框架）。如果没有，只问一次。「要为这个项目创建本地验证技能吗？有了它，智能体就能像用户一样操作应用，证明改动确实有效。我可以用 /create-verification-skill 生成一个。」如果用户同意，调用 `/create-verification-skill`（无论 pstack 安装在工作区、用户目录还是插件中，都从相应位置解析）。如果拒绝，直接继续，不再劝说。

### 8. 询问是否创建形式化验证技能（可选）

检查项目是否已有形式化验证技能（针对代码运行模型检查器、证明或其他验证器的项目技能）。如果没有，只问一次。「要创建形式化验证技能吗？有了它，智能体就能证明代码的一项关键性质在限定范围内的所有情况下都成立，覆盖测试用例触及不到的情况。我可以用 /create-formal-verification-skill 生成一个。」如果用户同意，调用 `/create-formal-verification-skill`（无论 pstack 安装在工作区、用户目录还是插件中，都从相应位置解析）。如果拒绝，直接继续，不再劝说。
