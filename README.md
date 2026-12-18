# SparkFi Projects

**[项目申请到正式入库图解](docs/project-registration.md)** · 流程图、角色分工、补件与合并检查清单

[提交公开项目申请](https://github.com/sparkfi-xyz/sparkfi-projects/issues/new?template=project.yml) · [申请列表](https://github.com/sparkfi-xyz/sparkfi-projects/issues) · [维护者审核](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/review-project.yml)

只有合并到 main 的 `projects/<SYMBOL>.json` 才属于正式项目目录。提交 Issue、评论、填写标签、关闭 Issue 或生成评审分支均不代表已收录。收录只表示公开资料通过审核，不能自动授权发币、募集、转账或启动挖矿。

## 项目方

1. 登录 GitHub，新建项目申请。标题为 `[Project] ABC`，ABC 换成实际代币代码。
2. 直接填写 GitHub 表单，选择项目分类，按需提供 HTTPS Logo 和白皮书链接（各不超过 200 字符），并确认资料真实、同意公开。Studio 的旧版 JSON 草稿仍支持以下五个字段。申请内容、讨论和编辑历史公开，请勿提交密钥、私人联系方式、钱包地址或审核内部资料。
3. 在原 Issue 查看反馈，按意见修订申请正文。已提交的评审快照不会随 Issue 自动更新。

| 字段 | 说明 |
| --- | --- |
| name | 项目名称，1–80 字符 |
| symbol | 2–10 位大写英文字母或数字，首位为字母 |
| description | 公开介绍，1–500 字符 |
| website | HTTPS 官网或空字符串，最长 200 字符 |
| risk | 公开风险披露，1–500 字符 |

## 维护者

1. 通过官方渠道核实申请人身份和资料归属，检查内容是否适合公开，核对是否有重复的 Issue 或 PR。需补充资料时在原 Issue 反馈，拒绝时关闭并说明原因。
2. 初审通过后由具有写权限的维护者添加 `approved` 标签，或在 Actions 中选择 **Review SparkFi project**，从 main 运行，输入 Issue 编号。工作流读取开放的 Issue，校验字段并固定正文 SHA-256。只推送独立评审分支，不写入 main。
3. 合并前从 main 手动运行 **Verify application snapshot** 并传入 PR 编号，确认仍是同一份公开申请。自动创建 PR 时初审工作流会立即核对快照。更新提交、重新打开或转为待审时会再次检查，手工新建 PR 时需手动触发独立复核。检查 PR 只新增预期项目文件，核对来源编号、正文版本和所有字段。若 Issue 已关闭或内容发生变化，请关闭旧 PR 并重新审核。若同一申请有多个分支，只合并最终认可的版本。
4. 合并 PR 后项目正式入库。PR 说明中的 `Closes #编号` 会关联并关闭申请。再次修改 Issue 不会变更 main。首版只支持新增，修订已收录项目须单独评审变更 PR。

### 仓库设置

需要启用 Issues、GitHub Actions，允许工作流写入评审分支和创建 PR。若组织限制自动创建 PR，可使用运行摘要中的比较链接手动发起，正文附上 `Closes #编号`。建议对 main 配置必须经过 PR 和审核的分支保护，并在新提交后撤销旧批准。仓库文件本身无法强制管理员开启分支保护。

### 本地验证

使用 Node.js 22 或以上运行 `node --test scripts/registry.test.mjs`。读取真实申请时可在独立评审分支运行以下命令，检查生成的文件，手动走同样的 PR 审核流程。

```sh
gh api repos/sparkfi-xyz/sparkfi-projects/issues/编号 | node scripts/registry.mjs
```

## [SparkFi Project Registry](https://github.com/orgs/sparkfi-xyz/projects/1)（仅团队可见）

组织私有看板使用 GitHub Projects。管理员在仓库根目录用已授权 project 权限的 GitHub CLI 执行 `node scripts/board.mjs setup`。脚本只操作本组织的 1 号私有项目，会核对名称和可见性。重复执行保留已有字段。看板内置 Assignees 用于指派审核人。Issue 正文、标签、指派和评论公开，内部风险分级只放在私有字段。

- 在看板 Workflows → Auto-add to project 选择 sparkfi-xyz/sparkfi-projects，过滤 `is:issue is:open`。已有申请可以手动同步。
- 仓库 Actions Secret `REGISTRY_PROJECT_TOKEN` 使用专用细粒度令牌，仅授予 sparkfi-xyz 组织 Projects 读写和公开仓库只读访问。到期前生成同权限替代令牌，更新 Secret，执行全量核对后撤销旧令牌。不要在仓库、Issue 或日志中粘贴令牌。缺失凭证会导致同步失败。
- 新申请 Submitted，指派审核人后 Reviewing，需补充资料时添加 changes-requested。资料补齐后移除该标签。初审通过时添加 approved，拒绝时加 rejected 标签后关闭原申请。普通关闭对应 Closed，不能据此推断是否入库。已入库记录按来源 Issue 识别为 Registered，编辑原申请不能替换正式记录。
- 看板状态仅用于协调。拖动卡片不会写入仓库。Issue 修改后需移除 approved，关闭旧 PR 并重新初审。合并 PR 才正式收录。合并之后通过 Issue 关闭事件同步，也可运行 Application intake 手动刷新。
- 若 GitHub 拒绝自动创建 PR，先检查组织策略，再在仓库 Settings → Actions → General 启用 Allow GitHub Actions to create and approve pull requests。工作流本身不会批准或合并 PR。

### 看板自动同步

新建、编辑、指派、添加或移除标签、关闭和重开申请都会触发同步。`main` 的项目文件变更会触发全量核对，每天 UTC 02:21 另有一次定时核对。工作流逐项读回检查。失败时在 [Application intake](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/intake.yml) 从 main 运行，输入申请编号或 `all`。无须重开申请。看板卡片被手动拖动后，下一次同步会依据申请和正式记录重新计算状态。

| 字段 | 取值规则 |
| --- | --- |
| Symbol、Category | 读取申请资料，旧版 Studio 未提供分类时填 Other |
| Version | 申请正文 SHA-256 前 12 位，用于识别资料版本 |
| Apply Date、Review Date | 申请创建日期和当前审核决定标签的日期，按 UTC 计算 |
| Network、Launch Date | 原生表单可选目标网络与计划日期，日期使用 YYYY-MM-DD |
| Priority | 空白时初始化为 Normal，保留审核人调整 |
| Risk Level | 由审核人在私有看板评定，申请人的公开风险披露不会决定等级 |

编辑已通过的正文后，原批准失效，资料有效时回到 Reviewing，校验失败时回到 Changes Requested。需要维护者重新审核并重新添加 approved。已正式入库的记录优先使用 main 上的快照，后续修改 Issue 不更改登记内容。

## 公开索引

[registry.json](https://raw.githubusercontent.com/sparkfi-xyz/sparkfi-projects/registry/registry.json) 由 [Publish public registry](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/publish-index.yml) 自动生成。只在 main 维护正式文件，不要手动编辑 registry 分支。

- `projects` 仅包含 main 中通过结构校验的正式资料。名称、代码、来源编号或链接异常会阻止发布，保留上一份索引。
- `applications` 只从公开 Issue、标签、指派情况和评审 PR 推导进度，公开编号、合法代币代码、状态及可用的评审 PR 编号。未入库申请正文、内部风险等级及审核意见不进入索引。生成流程不使用私有看板令牌。
- `revision` 对应 main 的提交。Issue 变更、审核任务完成、main 更新后重新生成，每六小时核对一次。GitHub 缓存可能导致几分钟延迟。正式收录只表示资料通过审核，不能据此交易或判定链上发行状态。
