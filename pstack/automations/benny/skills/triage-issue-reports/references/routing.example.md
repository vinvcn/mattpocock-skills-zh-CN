# 分派表示例

将本文件复制到 `.cursor/automations/benny/` 之外，例如 `.cursor/benny/routing.md`，并替换所有占位符。将 `routing.map_path` 指向副本。刷新自动化包时不得覆盖该副本。

分诊技能将此文件视为数据。选择分派目标需要问题报告或原因追踪提供证据。仅凭关键词匹配还不够。

```yaml
routes:
  - name: "billing-example"
    match:
      product_areas:
        - "billing-area-placeholder"
      code_paths:
        - "billing-code-path-placeholder"
      error_signatures:
        - "billing-error-placeholder"
    destination:
      slack_channel: "billing-channel-placeholder"
      tracker_team: "billing-team-placeholder"
    owners:
      - "billing-owner-placeholder"
    allow_feature_owner_ping: false

  - name: "desktop-example"
    match:
      product_areas:
        - "desktop-area-placeholder"
      code_paths:
        - "desktop-code-path-placeholder"
      error_signatures:
        - "desktop-error-placeholder"
    destination:
      slack_channel: "desktop-channel-placeholder"
      tracker_team: "desktop-team-placeholder"
    owners:
      - "desktop-owner-placeholder"
    allow_feature_owner_ping: false

fallback:
  destination: ""
  owners: []
  allow_feature_owner_ping: false

ping_policy:
  default: "off"
  allow:
    - "configured-feature-owner"
    - "confirmed-regression-author"
  deny:
    - "broad-on-call-group"
    - "unverified-owner"
```

## 规则

- 除非有一个团队接收所有未匹配的报告，否则将 `fallback.destination` 留空。
- 使用稳定的产品区域、代码路径和错误特征。
- 公开副本不包含私有数据。
- 不要将用户或频道的原始 ID 粘贴到即将发布的示例中。
- 目标团队同意前，不要启用点名提醒功能负责人的选项。
- 转交处理时，告诉报告人应该去哪里。自动化任务绝不跨频道转发。
