# 功能地图示例

为 Benny 可能需要复现问题的每项用户功能编写地图。操作应用前阅读相关章节。地图始终从用户视角描述。内部实现和当前代码路径留到运行时查找，避免在这里写死。

把本文件复制到 `.cursor/automations/benny/` 之外，例如 `.cursor/benny/feature-map.md`，再将 `control.feature_map_path` 指向副本。刷新自动化包时不得覆盖它。

## 单项功能模板

### `<feature name>`

`<one-line user-visible purpose>`

#### 用户如何进入

- 点击路径：`<screen> -> <menu, tab, or panel> -> <control>`
- 快捷键：`<shortcut or none>`

#### 控制适配器如何操作

- 执行 `<adapter action>`，输入 `<inputs>`，应看到 `<visible result>`。
- 重置：`<how the adapter returns to a fresh state>`。

#### 稳定的选择器

- `<role and accessible name>`
- `<ARIA relationship>`
- `<data-component or purpose-named data attribute>`

绝不能使用自动生成的 CSS 或 StyleX 类、动态哈希值、子元素索引或不稳定的 DOM 位置。

#### 需要验证的状态

- 默认、悬停、焦点可见、激活、禁用
- 加载中、空白、错误
- 已选中、已打开、已展开
- `<relevant feature-specific variants>`

标出不适用的状态。

#### 前置条件与准备工作

- 身份验证：`<account state>`
- 数据：`<fixture>`
- 权限：`<role>`
- 功能开关：`<flag or none>`
- 服务：`<required availability>`

#### 证据与交叉核对

- 截图：`<app identity, feature, and discriminating state>`
- 视频：`<entry path, interaction, and final state>`
- 交叉核对：`<read-only state or value that confirms the UI>`

#### 注意事项

- `<known dead end or wrong surface>`
- `<safe environment translation>`

## 虚构示例

以下功能来自一个虚构的任务应用，仅作举例。Benny 并不要求目标应用具备这些功能。

### 登录

让用户进入任务应用。

#### 用户如何进入

- 打开应用并选择 `Sign in`。没有快捷键。

#### 控制适配器如何操作

- 执行 `open_app`、`click Sign in`、`fill credentials` 和 `click Continue` 后应打开条目列表。
- 退出登录并清除一次性会话来重置。

#### 稳定的选择器

- `Sign in` 按钮、`Email` 和 `Password` 文本框、`data-component="sign-in-form"`

#### 需要验证的状态

- 默认、焦点可见、提交中、禁用、加载中、错误

#### 前置条件与准备工作

- 一次性账号和可用的身份验证服务

#### 证据与交叉核对

- 录制从着陆页到条目列表的全过程。以只读方式检查会话状态。

#### 注意事项

- 不要误入营销页面。缺少身份验证服务会阻碍复现。

### 条目列表与详情

让用户浏览条目并打开其中一条。

#### 用户如何进入

- 打开 `Items` 标签页，选择一行。

#### 控制适配器如何操作

- 执行 `select_tab Items` 和 `click <fixture item>` 后应打开相应条目的详情。
- 关闭详情并清除选择来重置。

#### 稳定的选择器

- 名为 `Items` 的标签页和列表、以测试数据命名的行、`data-component="item-detail"`

#### 需要验证的状态

- 加载中、空白、错误、已选中、已打开、已展开

#### 前置条件与准备工作

- 有名称的测试条目、读取权限、可用的条目服务

#### 证据与交叉核对

- 展示选中的条目及与之匹配的详情标题。检查所选条目的 ID。

#### 注意事项

- 搜索结果的外观可能相似，但走的是另一条路径。

### 条目编辑器

让用户创建或编辑条目。

#### 用户如何进入

- 在详情中选择 `Edit`，或在列表中选择 `New item`。

#### 控制适配器如何操作

- 执行 `click Edit`、`fill <field>` 和 `click Save` 后应更新详情。
- 恢复测试数据来重置。

#### 稳定的选择器

- `Edit`、`New item`、`Save` 按钮、`Item editor` 表单、与标签关联的字段

#### 需要验证的状态

- 默认、焦点可见、已修改未保存、校验中、禁用、保存中、错误、成功

#### 前置条件与准备工作

- 可编辑的测试数据、写入权限、可用的保存服务

#### 证据与交叉核对

- 展示从字段变更到详情更新的全过程。以只读方式检查存储的条目值。

#### 注意事项

- 不得注入表单状态。注意区分详情中的只读字段与编辑器。

### 设置

让用户修改个人偏好。

#### 用户如何进入

- 打开个人资料菜单，选择 `Settings`。

#### 控制适配器如何操作

- 执行 `open_menu Profile`、`click Settings` 和 `toggle <preference>` 后应更新控件。
- 恢复初始偏好设置来重置。

#### 稳定的选择器

- `Profile` 按钮、`Settings` 菜单项、`Settings` 区域、按用途命名的偏好属性

#### 需要验证的状态

- 已关闭、已打开、已选中、焦点可见、禁用、加载中、错误

#### 前置条件与准备工作

- 已登录的测试账号、已知的偏好设置、可用的偏好设置服务

#### 证据与交叉核对

- 展示菜单路径和控件的最终状态。以只读方式检查偏好设置值。

#### 注意事项

- 操作系统设置属于另一个界面。

## 完整性检查清单

- 每个可以复现问题的用户功能都单独成节。
- 每节都写明用户路径、适配器动作和重置方法。
- 选择器使用角色、名称、ARIA、稳定的组件标识或按用途命名的属性。
- 没有选择器使用自动生成的类或 DOM 位置。
- 已覆盖相关交互状态，以及加载中、空白、错误、已选中和已展开状态。
- 明确写出身份验证、测试数据、权限、功能开关和服务要求。
- 明确写出截图、视频和底层状态交叉核对的要求。
- 已列出容易误入的界面、走不通的路径和安全的替代环境验证方法。
- 实现细节留到运行时查找。
