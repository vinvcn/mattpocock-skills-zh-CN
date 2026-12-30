# 分诊自动化任务提示词

> 这是复制后的设置流程所用的参考材料。使用内置的 `automate` 起草自动化任务。等 `automate` 确认复制的自动化包已提交到任务运行的仓库后，再用自己的话将以下需求写进草稿。

本次运行请阅读 `.cursor/automations/benny/skills/triage-issue-reports/SKILL.md` 并按其执行。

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

在创建需求中，将触发事件描述为在配置的 Slack 来源频道新发一条顶层报告。

来源频道和根消息时间戳一经确定不得更改。两者中任何一项缺失或与配置不符，都要停止，不得发消息或向问题跟踪系统写入内容。

分类、附件审查、原因追踪、分派、去重、写入问题跟踪系统和最终结论均以已提交的操作说明文件为准。不要发布进度消息。绝不能在来源频道发布顶层消息。

只有协调者可以向 Slack 发消息。每个受委派的子智能体都必须在全新的上下文窗口中启动，不继承父对话。它们只能执行只读操作，只返回调查结果，并且必须明确告知它们禁止执行任何 Slack 写入操作。

只发布一次结论，在结尾附上以下配置标记中的一个且仅一个。

```text
[benny:bug]
[benny:performance]
[benny:other]
```

缺陷或性能问题标记可附加 `tracker=<URL>`。
