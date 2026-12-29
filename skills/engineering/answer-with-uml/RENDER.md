# 渲染与交付

在项目根目录运行命令，将 `<skill-dir>` 换成当前技能的实际目录。生成需要 Node.js 20+ 和 Java，使用随包附带的 PlantUML MIT JAR。阅读成品无需 Java 或网络。

1. 先运行 `node "<skill-dir>/scripts/uml.mjs" doctor` 检查环境。环境无法渲染时说明限制，返回完整 PlantUML 代码块。
2. 新稿默认写入 `answer.md`，已有定稿沿用原路径。用户要求不写入项目或刚退出只读计划模式时，用 `mktemp -d "${TMPDIR:-/tmp}/answer-with-uml.XXXXXX"` 创建本次专用目录，将草稿和 HTML 都放在其中。`--root` 始终指向证据所在的项目根目录。
3. 依次执行以下命令，按实际路径替换输入和输出。未指定输出时，`render answer.md` 默认生成 `.output/answer.html`。

```bash
node "<skill-dir>/scripts/uml.mjs" check answer.md --root . &&
node "<skill-dir>/scripts/uml.mjs" render answer.md --root . --output .output/answer.html
```

检查失败时按图 ID 和行号修正具体问题，重新检查通过后再渲染。`render` 默认启动系统浏览器。仅在无图形环境、自动化测试或用户要求不打开时追加 `--no-open`。自动打开失败时保留成品并如实说明。

核对成功结果中的输出路径、图 ID 和顺序，分享前检查嵌入的代码与日志，避免泄露秘密。回复给出简短结论、图意、未验证项和 HTML 绝对路径，不重复整页内容。
