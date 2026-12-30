# 搜索笔记

用户可以按标题或正文搜索笔记，查看匹配的笔记，并区分查询无匹配结果和搜索功能不可用这两种情况。

## 子功能（Sub-features）

- `search-open` 从浏览器中每个受支持的入口打开搜索。
- `search-match` 返回标题和正文匹配的结果，保留笔记数据不变。
- `search-open-result` 在笔记编辑器中打开一条搜索结果。
- `search-empty` 查询没有匹配项时显示完整的空结果状态。
- `search-clear` 清空查询并恢复最近笔记视图。
- `search-cli` 从终端返回相同的匹配笔记。

## 用户入口（How to get to it (user POV)）

- 在浏览器工具栏选择 `Search` 按钮。
- 在浏览器中，当焦点位于可编辑字段以外时按 `/`。
- 在终端运行 `notes search <query>`。

## 用 control-notes 操作（Driving it with control-notes）

Preconditions: 前置条件

- Notes 在 `http://127.0.0.1:4173` 正常运行。
- 一次性数据目录中有一条标题为 `Quarterly plan`、正文为 `Draft budget` 的笔记。
- `control-notes doctor` 返回的 URL 和数据目录符合预期。

- **工具栏入口。** 选择 `Search` 按钮。运行 `control-notes browser click --role button --name "Search"`。出现名为 `Search notes` 的对话框，焦点位于搜索框。
- **键盘入口。** 关闭对话框，将焦点移到页面，按 `/`。运行 `control-notes browser press --key "/"`。出现同一个对话框，页面未插入斜杠。
- **标题匹配。** 输入 `quarterly`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "quarterly"`。`Search results` 列表包含 `Quarterly plan`，不包含 `Grocery list`。
- **正文匹配。** 将查询替换为 `budget`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "budget"`。结果中仍能看到 `Quarterly plan`，还会显示匹配的正文片段。
- **打开结果。** 选择 `Quarterly plan`。运行 `control-notes browser click --role link --name "Quarterly plan"`。对话框关闭，编辑器标题显示为 `Quarterly plan`。
- **空结果。** 重新打开搜索，输入 `volcano`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "volcano"`。搜索完成后，出现名为 `No matching notes` 的状态提示。
- **清空查询。** 选择 `Clear search`。运行 `control-notes browser click --role button --name "Clear search"`。搜索框清空，`Recent notes` 区域取代结果列表。
- **CLI 命中。** 从终端搜索。运行 `control-notes cli -- notes search "quarterly" --format json`。退出码为 `0`，stdout 中有一个对象，其标题为 `Quarterly plan`。
- **CLI 未命中。** 搜索一个不存在的值。运行 `control-notes cli -- notes search "volcano" --format json`。退出码为 `0`，stdout 为 `[]`。
- **取证。** 记录有结果时的状态。运行 `control-notes browser snapshot --aria --path artifacts/search/results.aria.txt` 和 `control-notes browser screenshot --path artifacts/search/results.png`。两份产物都能辨认出 Notes、查询内容和 `Quarterly plan`。

## 注意事项（Gotchas）

- 当焦点位于编辑器或搜索框时，按 `/` 会插入文本，无法打开搜索。
- 结果会在短暂的防抖延迟后更新。等待结果列表或空结果提示出现，避免采用固定等待时长。
- 只有用户启用 `Include archived` 时才会包含已归档的笔记。
- CLI 默认输出供人阅读的内容。使用 `--format json` 保证断言稳定。
- 打开结果会改变浏览器状态。验证下一个查询前要重新打开搜索。
