# pstack 中文版 dsh 插件

将 pstack 的 60 个技能注册到 DeepSeek Harness（dsh）。用 `/zh-pstack-poteto-mode` 开始任务，用 `/zh-pstack-poteto-help` 选择技能。比如 `/zh-pstack-tdd` 和 Matt 中文版的 `/zh-tdd` 可以同时存在。

## 30 秒安装

在已安装 Node.js、npm 和 dsh 的环境中，从中文版仓库根目录执行以下命令。使用本地包，无需先向 npm 发布。

```sh
cd pstack/dsh-plugin
npm ci
npm pack
dsh plugin --profile web add "$PWD/vinvcn-dsh-pstack-zh-$(node -p "require('./package.json').version").tgz"
dsh --profile web --dump-config | grep 'id: pstack-zh'
dsh web
```

在新会话里输入以下命令。

```text
/zh-pstack-how 这个项目从哪里读取用户设置？
```

要从 web 配置移除插件，请运行 `dsh plugin --profile web remove @vinvcn/dsh-pstack-zh`。

## 关于这个包

`npm test` 会重新构建并核对公开命令、调用权限和资源。`npm pack` 会在打包前自动执行这些检查。构建脚本只更新本目录的 `dist/`，不修改上游布局的中文源文件。修改技能后重新打包安装即可。

- `name` 和内部斜杠命令在构建时加上 `zh-pstack-` 前缀。技能目录保留原名，方便读取操作手册、参考文档和脚本。
- 保留 59 个 User-invoked 技能的显式调用限制。`/zh-pstack-setup-pstack` 同时允许模型按任务调用。Benny 自动化包不注册为 dsh 命令。
- 使用 dsh 本身提供的工具与模型。插件附带角色说明，不会自动安装 Cursor 的专有服务。模型设置、脚本依赖与功能边界见[适配说明](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/pstack/docs/harness/dsh.md)。安装包内也可离线阅读 `dist/docs/harness/dsh.md`。
- 中文版来源为 [vinvcn/mattpocock-skills-zh-CN 的 pstack 目录](https://github.com/vinvcn/mattpocock-skills-zh-CN/tree/main/pstack)。本包独立于 Matt 插件，采用 [MIT 许可](./LICENSE)。
