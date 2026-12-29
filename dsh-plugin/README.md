# Matt Pocock Skills 中文本地化 dsh 插件

## 这是什么

本插件包把 `mattpocock-skills-zh-CN` 仓库的 39 个可用技能，打包为 DeepSeek Harness（dsh）插件。

技能以 `zh-<name>` 命名，并以 `/zh-<name>` 调用，例如 `/zh-grilling`。

## 30 秒安装

前提：机器上已能运行 dsh（`dsh --version` 有输出）。尚未安装时，先用 `npx @deepseek-ai/dsh web` 启动一次。

1. 把插件装进 web profile：

   ```sh
   dsh plugin --profile web add @vinvcn/dsh-mattpocock-skills-zh
   ```

   测试尚未发布的版本时，可以从仓库根目录打包并安装本地文件。

   ```sh
   (cd dsh-plugin && npm pack)
   version=$(node -p "require('./dsh-plugin/package.json').version")
   dsh plugin --profile web add "$PWD/dsh-plugin/vinvcn-dsh-mattpocock-skills-zh-${version}.tgz"
   ```

2. 启动 dsh：

   ```sh
   dsh web
   ```

3. 在会话中输入 `/zh-grilling`（或任意 `/zh-<name>`）即可调用。

确认插件已挂载：

```sh
dsh --profile web --dump-config | grep 'id: mattpocock-skills-zh'
```

## npm 版本说明（2026-11）

npm 上的 1.3.2 发布于 2026-11-10，早于 PR #49 的 `/clear` 映射修复，而 npm
不允许覆盖已发布的版本号，所以 npm 源的 1.3.2 始终是修复前的内容。需要该修复时，
安装 1.3.3 或更高版本，直接使用上面的包名安装命令即可。

## 构建期改写

构建期会重写 skill 正文里的内部引用：`/grilling` 会变成 `/zh-grilling`。

dsh 会拒绝未知斜杠命令，而不会把它当作提示词。因此 Claude Code 专有的
`/clear` 会在构建期映射为 dsh 的「新建会话」动作；`/compact` 在 dsh 中可用，
保持原样。

非 `.md` 资源文件与 `argument-hint` frontmatter 原样复制，dsh 不消费它们。

仓库根目录内容不会被改动。

## 维护者发布

dsh 的 npm 包与 Claude Code 插件、Marketplace 插件条目共用本仓库的发行版本。即使只修复 dsh，也要统一升级。按[版本管理规则](https://github.com/vinvcn/mattpocock-skills-zh-CN/blob/main/SYNC.md#版本管理)选择升级方式。在仓库根目录发布补丁时，先预览，再写入并校验。

```sh
node scripts/bump-version.mjs patch --dry-run
node scripts/bump-version.mjs patch
npm --prefix dsh-plugin run version:check
claude plugin validate . --strict
```

将三个清单和 npm 锁文件一起提交，按 `v<发行版本>` 发布 GitHub Release。GitHub Actions 会自动检查并发布到 npm。首次发布前需要配置 Trusted Publishing 或 `NPM_TOKEN`，详见 `.github/workflows/publish-dsh-plugin.yml` 文件开头的说明。

手动发布作为兜底：先登录 npm（账号需有权发布 `@vinvcn` scope，且开了 2FA 时
`npm publish` 会要求 OTP）：

```sh
npm login
npm whoami
```

然后构建并发布：

```sh
(cd dsh-plugin && npm run build)
(cd dsh-plugin && npm publish)
```

`private:false` 与 `publishConfig.access: public` 使该包可以公开发布。

发布成功后无需 tarball，直接安装：

```sh
dsh plugin --profile web add @vinvcn/dsh-mattpocock-skills-zh
```

## 局限

正文中裸写的技能名不会被重写。

当前只映射 `/clear`；其他 Claude Code 专有命令不做改写。

`in-progress` 技能仍为 beta。

当前共 39 个技能。
