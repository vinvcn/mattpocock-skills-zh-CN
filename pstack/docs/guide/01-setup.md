# 设置 pstack

本页将带你安装插件，选择 pstack 使用的模型，并运行第一个任务。执行一条命令，再进行一轮简短的对话，就能完成设置。

## 安装插件

> 下列命令安装的是上游英文版。中文版的安装方法见 pstack 目录中的 README。

在 Cursor 聊天窗口中运行以下命令。

```text
/add-plugin pstack
```

Cursor 会确认插件已安装。

如果使用 Claude Code，先运行 `/plugin marketplace add cursor/plugins`，再运行 `/plugin install pstack@cursor-plugins`。Claude Code 会给插件命令加上前缀，因此在这里使用本指南中的各条命令时，都要加上 `pstack:` 前缀。例如，`/pstack:setup-pstack` 会将模型规则写入 `~/.claude/rules/pstack-models.md`。其他差异见 [Claude Code 适配说明](../harness/claude-code.md)。

## 选择模型

运行以下命令。

```text
/setup-pstack
```

[`/setup-pstack`](../../skills/setup-pstack/SKILL.md) 会检测你能使用的模型，询问推理预算，展示各个角色（负责代码的子智能体、负责判断的角色、各评审小组），再询问你的选择。按提示回答即可。它会把配置写入 `~/.cursor/rules/pstack-models.mdc`，这是一份简短的规则文件，每个 pstack 技能都会读取它。

默认设置等同于 `large` 预算。代码、文稿和判断任务都使用 Opus 5.5，推理级别为 `xhigh`。评审小组和 swarm 执行智能体使用 `high`。所有角色的推理级别都不超过 `xhigh`。除评审小组外，只有在你为某项任务明确指定 Fable 5.2，或 Opus 5.5 按同一份任务说明运行两次都没通过检查时，才会使用 Fable 5.2。选择 `medium` 会将每个角色的推理级别降低一级，`small` 则降低两级，两者都能节省 token。

只需覆盖你关心的设置。规则文件中没有对应配置行的角色沿用技能默认值。要恢复默认值，删除该角色所在的行即可。重新运行 `/setup-pstack` 时，凡是所用模型与默认值不同的角色，都会保留原配置。默认值变更后，之前写入的规则仍会锁定旧的默认值，直到你再次运行 `/setup-pstack`。它会替换能识别出的旧默认值，告诉你具体替换了哪些，并保留其他选择。要解除它无法识别的锁定，请先删除相应角色所在的行，或删除整个文件。

如果在聊天中使用 Auto 会怎样？把角色设为 `inherit-parent` 或 `auto` 后，pstack 会省略子智能体的 `model` 字段，让它继承父会话的模型。两个值含义相同，都不是模型标识符。评审小组角色的值是一个列表，每个条目都会启动一个子智能体，因此列表长度决定小组规模。设置时还会配置 `swarm workers`，所有 `/swarm` 执行智能体默认都使用这个模型，除非在竞赛中为每个参赛方案分别指定模型。

## 决定是否创建验证技能

设置快结束时，`/setup-pstack` 会在项目中查找能证明应用实际行为的工具，可以是 `verify-*` 技能，也可以是已有的验证框架。如果两者都没有，它会询问一次，是否要用 [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md) 生成一个验证技能。

如果同意，它会写入 `.cursor/skills/verify-<app>/`。这是一个项目本地技能，教智能体像用户一样操作应用。交付前它会实际运行一次，证明这个技能可用。如果拒绝，设置流程会继续。你随时都可以自己运行 `/create-verification-skill`。详见[验证与交付](./06-verify-and-ship.md#create-a-project-verification-skill)。

刚接触 pstack 时，建议同意。能自行检查工作的智能体会一直干到检查通过。做不到这一点的智能体，每次都得把结果交给你手动检查。在本指南介绍的所有内容中，验证技能带来的回报最大。

接下来，除非项目中已有形式化验证技能，否则设置程序会询问一次，是否要用 [`/create-formal-verification-skill`](../../skills/create-formal-verification-skill/SKILL.md) 生成一个。测试能检查人们想到并写下的用例。形式化验证技能则会在明确限定的范围内，检查代码的一项关键性质在所有情况下是否都成立，例如「同一个作业绝不会同时执行两次」。如果代码涉及并发、重试、状态机或解析器，出错代价高，测试又很难覆盖引发故障的情况，就选同意。其他情况可以先拒绝，等需求改变时再运行。详见[验证与交付](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill)。

设置完成后，请新建一个聊天。模型规则会在新会话中生效。

## 控制成本

为了让工作更严谨，pstack 会在子智能体和评审小组上额外花费 token。你可以用以下方法降低开销。

- 重新运行 `/setup-pstack`，选择更小的推理预算或更便宜的模型。主会话使用能力强的模型，代码角色使用更便宜、更快的模型，就是一种不错的搭配。
- 把角色设为 `auto` 或 `inherit-parent`，让它使用当前聊天的模型。
- 缩短评审小组列表。每个条目都会运行一个子智能体。
- 将 `/poteto-mode` 留给需要严谨处理的工作。小而明确的修改通常用不上它。

<a id="run-your-first-task"></a>

## 运行第一个任务

选一个真实的小任务，像和同事交代工作那样描述它。

```text
/poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

观察待办清单。最先出现的几项是从匹配到的操作手册中复制过来的步骤。这个提示词会匹配到「开发功能」操作手册。

接下来可以像平常一样继续对话。如果想让 `/poteto-mode` 在整个聊天过程中都保持启用，在 `/` 菜单中选中它时，请按 Option+Enter（Mac）或 Alt+Enter（Windows），别只按 Enter。这样会将它设为[自定义模式](https://cursor.com/docs/skills#using-a-skill-as-a-custom-mode)，每轮对话都会保留在上下文中，直到你退出。Agents Window 和 CLI 都支持自定义模式。只按 Enter 会将技能附加到一条消息上，随着对话推进，它的影响会逐渐减弱。

下一页 [用 `/poteto-mode` 分派任务](./02-poteto-mode.md)。
