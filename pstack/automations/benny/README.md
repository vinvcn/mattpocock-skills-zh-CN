# Benny

Benny 提供两项 Cursor 自动化任务，用于处理 Slack 上的问题报告。一项逐条分诊报告，另一项复现已确认的缺陷，并可为小范围修复准备草稿。

本目录中的设置和自动化源文件默认不会运行，也不会出现在斜杠技能列表中。

## 设置方法

1. 让 Cursor 阅读 [`FOR_AGENTS.md`](./FOR_AGENTS.md)，并指定目标仓库。
2. 让设置流程把整个目录合并到目标仓库的 `.cursor/automations/benny/`。必须保留仅在目标目录存在的文件，遇到冲突先审查，不得覆盖本地编辑。
3. 让设置流程在目标仓库的 `.cursor/settings.json` 中启用 pstack，以提供共享依赖。

```json
{
	"plugins": {
		"pstack": { "enabled": true }
	}
}
```

4. 将用户自行维护的配置放在复制的自动化包之外，例如 `.cursor/benny/` 中。按需调整 [`configuration.example.yaml`](./templates/configuration.example.yaml) 和 [`feature-map.example.md`](./skills/reproduce-and-fix-issues/references/feature-map.example.md)。
5. 启用任一自动化任务之前，提交 `.cursor/settings.json`、`.cursor/automations/benny/` 和所有不含密钥的配置。
6. 审核每份新建的自动化草稿，或在各自的编辑器里更新已有任务。然后发送一条无害的测试报告，确认发往来源频道的所有消息都留在原消息串内。
