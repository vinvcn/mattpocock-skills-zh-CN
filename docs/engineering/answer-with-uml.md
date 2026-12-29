## 何时使用

想弄清请求经过哪些模块、谁负责重试，或者什么事件会改变订单状态时，可以用 [answer-with-uml](../../skills/engineering/answer-with-uml/SKILL.md)。模型也可以根据问题自动选用它。

在项目里试着问一个能用代码核实的问题。

> /answer-with-uml 支付回调成功后，谁把订单改为已支付？请画出调用顺序，标出重复回调的处理位置。

技能会先核对代码，在一轮对话中推荐图题和图种。回复「按推荐画」「只画第 1 张」或直接调整范围即可。默认在聊天里给出说明和完整的 PlantUML 图源，把缺少证据的行为标为推断或待验证项。写图源无需 Java 或渲染器。

可以回复[推荐追问](../../skills/engineering/answer-with-uml/FOLLOW-UP.md)的编号继续讨论。只想复制源码时，加上「只给 PlantUML 源码」即可省略说明和追问。

## 安装轻量版

```bash
npx skills@latest add vinvcn/mattpocock-skills-zh-CN --skill answer-with-uml
```

## 可选的离线预览

轻量版只包含文档和配置。已有兼容的完整版渲染工具时，将其放在技能目录外，保留工具的配套文件。在启动 agent 的环境里将 `UML_CLI` 设为该工具入口的绝对路径。下面的路径需要换成实际位置。

```bash
export UML_CLI="/path/to/answer-with-uml/scripts/uml.mjs"
node "$UML_CLI" doctor
```

[生成离线 HTML](../../skills/engineering/answer-with-uml/RENDER.md) 需要 Node.js 20+ 和 Java。没有配置工具时，仍可取得图源。技能不会自动下载安装渲染器。

已有工具生成的 HTML 可以离线阅读。要[提取图源或局部修订](../../skills/engineering/answer-with-uml/REVISE.md)，请提供页面路径。没有工具时，也可以从页面的「PlantUML」面板复制图源，在聊天中修改。分享 HTML 前请检查其中的代码快照和日志。
