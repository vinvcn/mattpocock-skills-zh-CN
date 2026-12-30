# 复现自动化任务提示词

> 这是复制后的设置流程所用的参考材料。使用内置的 `automate` 起草自动化任务。等 `automate` 确认复制的自动化包已提交到任务运行的仓库后，再用自己的话将以下需求写进草稿。

本次运行请阅读 `.cursor/automations/benny/skills/reproduce-and-fix-issues/SKILL.md` 并按其执行。

配置来源。仅当配置文件已提交到同一目标仓库时才使用以下仓库相对路径。否则用自己的话描述配置值。绝不能使用插件源目录或缓存路径。

```text
{{BENNY_CONFIG_PATH}}
```

触发器

```json
{
	"source_channel_id": "{{SLACK_CHANNEL_ID}}",
	"message_ts": "{{SLACK_MESSAGE_TS}}",
	"thread_ts": "{{SLACK_THREAD_TS_OR_EMPTY}}"
}
```

在创建需求中，将触发事件描述为在配置的 Slack 来源频道新发一条顶层报告。写明配置的仓库、默认分支、问题跟踪系统、控制适配器、功能地图，以及创建草稿 PR 的能力。

来源频道和根消息时间戳一经确定不得更改。两者中任何一项缺失或与配置不符，都要停止，且不发送任何消息。

在这个消息串中等待指定的分诊身份发出配置的分诊标记。只有收到 `[benny:bug]` 或 `[benny:performance]` 才继续。

尝试复现前，必须具备已配置的控制适配器技能。通过真实 UI 两次复现能准确区分该问题的症状。验证已有 PR 或提交，不另写与之冲突的修复。只有在确认复现且满足操作说明文件中的修复条件后，才可尝试范围受限的修复。

只有协调者可以向 Slack 发消息。每个子智能体都必须在全新的上下文窗口中启动，不继承父对话。每份子智能体提示词都必须禁止 `SendSlackMessage`、`PostToSlack`、`chat.postMessage` 和其他所有 Slack 写入操作。子智能体只返回调查结果。

绝不能在来源频道发布顶层消息。
