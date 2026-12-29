# 修订已有文档

以目标 HTML 内嵌的最新源稿为准，`patch` 不会同步旁边的 Markdown。按 [外部工具](RENDER.md#外部工具) 确定 `UML_CLI`。未配置时，请用户从离线页面的「PlantUML」面板复制要修改的图源，按要求返回修改后的代码块。若只提供 HTML 且没有工具，说明无法自动提取或写回。以下命令中的 `page.html` 和 `payment-flow` 换成实际路径和图 ID。

`extract` 将源码写到标准输出，不改动文件。用户只要源码时，返回提取结果即可。只读模式或用户不要文件时，在聊天中给出修改后的源码，到此结束。

## 只改一张图

适用于修改图面且正文、结论编号和证据保持不变的请求。先读取目标图，保留原有编号和对应关系。

```bash
node "$UML_CLI" extract page.html --diagram payment-flow
```

按要求修改这一张图。将完整替换源码保存为 `revised-flow.puml`，或用 `--stdin` 代替 `--source revised-flow.puml` 传入单张 PlantUML 源码或一个 `plantuml` 代码块。

```bash
node "$UML_CLI" patch page.html --diagram payment-flow --source revised-flow.puml
```

`patch` 成功才替换原 HTML，保留其他图的 SVG 和原证据快照。核对返回的 `diagramId` 和 `unchanged`，告知用户改动和页面路径。ID 不存在、编号失配、语法或渲染失败时保留原件，按诊断纠正，避免覆盖整页。

## 更新文字、代码或证据

即使只涉及一张图，`patch` 也无法刷新证据。先读取完整 Markdown，保留之前的局部修订。

```bash
node "$UML_CLI" extract page.html
```

在新草稿中按 [图文叙事与草稿](NARRATIVE.md) 更新受影响的总结、图、说明与证据行号，保留未变的 ID 和内容。按 [渲染与交付](RENDER.md) 从当前项目重新取证、检查并渲染到目标路径，核对新快照和先前的修改。找不到内嵌源稿时，先核实可用草稿的版本，避免用过时文件覆盖原件。
