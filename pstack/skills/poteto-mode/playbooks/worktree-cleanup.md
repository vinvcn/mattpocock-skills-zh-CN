### 清理工作树和模拟器

1. 记录快照并审计。先记录 `df -h /`，再运行 `scripts/worktree-audit.sh [-b <pr-base-ref>] [repo-path]`（principle-build-the-lever）。不加 `-b` 时，脚本会检查 `MERGED`，基准为 `origin/HEAD`。因此，如果 PR 面向其他分支，就传入 `-b origin/<branch>`。脚本从 `git worktree list` 读取路径，绝不手写，因为手写的 `myrepo-worktrees/x` 会漏掉实际位于 `.cursor/worktrees/myrepo/x` 的工作树（principle-encode-lessons-in-structure）。脚本按大小、存续时间、合并状态、未提交的工作、PR 状态和最近使用它的对话给每个工作树分类，再给出建议类别。扫描对话记录较慢，要放到后台运行。
2. 分类结果仅供参考，不能当作授权。应核实的真实对象是已置顶和仍活跃的对话（principle-prove-it-works）。从用户或侧边栏获取这组对话，逐个交叉核查候选工作树。工具曾把用户置顶对话使用的工作树标为 `safe`，因此以置顶列表为准。
3. 删除前核实使用情况。对每行 `verify-recent-chat` 以及任何有疑问的条目，并行派发子智能体读取对话记录，报告对话是否置顶、是否仍在进行，以及涉及哪些工作树（principle-guard-the-context-window，对话记录数据量很大）。置顶对话可能通过后台子智能体在相邻工作树中生成用于 arena 和问题复现的工作树。即使它们的名字从未出现在侧边栏，这些工作树也仍在使用。每个子智能体都要在全新的上下文窗口中启动，并按「子智能体」一节根据任务选择推理级别。
4. 可能造成不可逆损失时暂停。`wip:N` 表示有 N 项已跟踪但未提交的改动。先展示 diff，请人作出决定。删除干净的工作树后可以从分支恢复，未提交的工作却会丢失。`scratch:N` 表示未跟踪、可丢弃的临时内容，可以安全删除，但要列出文件名。按「自主执行」规则，干净、已合并且无人使用的工作树可以继续清理。标有 `wip` 或正在使用的要暂停。
5. 清理已确认的工作树。对每个路径运行 `git worktree remove --force <path>`。若因被忽略的构建产物而残留目录，用 `rm -rf` 删除该目录，再运行 `git worktree prune`。分支引用会保留，因此不会丢失提交。用 `df -h /` 确认，并重新列出工作树。
6. 清理模拟器和其他占用空间的内容。模拟器通常是接下来最能释放空间的地方。运行 `xcrun simctl --set testing delete all`（XCTestDevices 克隆）、`xcrun simctl delete unavailable`，再用 `xcrun simctl runtime list` 列出运行时，用 `runtime delete <id>` 删除旧运行时。若还需要更多空间，可检查 Xcode 的 `DerivedData` 和 `iOS DeviceSupport`、`~/Library/Application Support/Cursor`（`state.vscdb.backup`，以及 `snapshots/roots/<root>`，其中 `<root>` 以你作为工作区打开的文件夹命名，可能变得很大），还有包缓存（pnpm、uv、brew、yarn）。只清理用户没有要求保留的缓存。

这是唯一一份会删除用户状态、又没有代码评审来拦截失误的操作手册，因此上述准入检查就是评审。

**回复**　给出清理前后的 `df -h /` 和回收的空间，列出已清理的工作树，并逐一用一行说明保留原因（哪个对话正在使用，或存在未提交的工作）。
