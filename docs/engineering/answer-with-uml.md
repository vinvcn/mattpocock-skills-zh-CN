## 何时使用

当你想知道一次请求经过哪些模块、哪个事件改变了订单状态，或哪一步负责重试时，可以调用 [answer-with-uml](../../skills/engineering/answer-with-uml/SKILL.md)。模型也可以根据问题自动调用它。

在项目根目录打开 agent，试着问一个能用代码核实的问题。

> /answer-with-uml 支付回调成功后，哪个模块把订单改为已支付？画出调用顺序，标出重复回调的处理位置，并给出对应代码。

它会先对照项目代码，在一轮对话中推荐关注点、图题和图种。例如，用时序图解释谁负责更新订单，用状态机图说明哪些状态允许更新。回复「按推荐画」「只画第 1 张」或直接增删内容即可确认。没有证据的行为会标为推断或未验证项。

只想看图源时，可以加上「只给 PlantUML 源码，不生成文件」。确认后只返回代码块。只读计划模式也不会创建文件。

## 安装与运行

单独安装这个技能可以运行以下命令。

```bash
npx skills@latest add vinvcn/mattpocock-skills-zh-CN --skill answer-with-uml
```

本地渲染需要 Node.js 20+ 和 Java。技能自带 PlantUML MIT 版和 highlight.js，无需把源码上传到外部服务。手动安装时请复制整个技能目录。在本仓库根目录可以检查渲染环境。

```bash
node skills/engineering/answer-with-uml/scripts/uml.mjs doctor
```

## 对照代码看图

默认在浏览器打开离线 HTML。用目录按图题跳转，悬停或点击结论编号可定位到图中对应位置。点击图面可全屏查看，拖动平移、滚轮缩放，按 `Esc` 返回。图下方的「证据」和「PlantUML」可以查看代码快照和图源。分享前请检查页面内嵌的代码和日志。

图文交付后，聊天回复末尾通常会[推荐 3 至 5 个追问](../../skills/engineering/answer-with-uml/FOLLOW-UP.md)。例如，你可以继续问「如果两次回调都读到待支付，订单会被保存两次吗？」也可以直接回复追问编号。要指明图或结论，请写「图 2」或「C2」。

## 从 HTML 继续修改

- **只改一张图**　提供页面路径和具体改动，例如「把 `answer.html` 第 1 张图的『仓储』改名为『订单存储』」。其他图和原有证据快照会保留。
- **更新证据**　代码变化后，可以说「从这份 HTML 恢复最新草稿，重新核对支付状态的判断条件，保留刚才的改名」。技能会重新取证并渲染。

也可以在本仓库根目录运行以下命令。[提取命令](../../skills/engineering/answer-with-uml/REVISE.md) 将页面内嵌的 Markdown 或单张图的 PlantUML 输出到终端。把示例中的路径和图 ID 换成实际值。

```bash
node skills/engineering/answer-with-uml/scripts/uml.mjs extract answer.html
node skills/engineering/answer-with-uml/scripts/uml.mjs extract answer.html --diagram payment-flow
```

局部修订只更新 HTML，旁边的旧草稿可能没有同步。需要重新生成时，以页面内嵌的版本为准。另见[图文草稿示例](../../skills/engineering/answer-with-uml/NARRATIVE.md#示例)和[渲染步骤](../../skills/engineering/answer-with-uml/RENDER.md)。
