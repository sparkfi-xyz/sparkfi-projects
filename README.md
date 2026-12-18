# SparkFi Projects

[提交公开项目申请](https://github.com/sparkfi-xyz/sparkfi-projects/issues/new?template=project.md) · [申请列表](https://github.com/sparkfi-xyz/sparkfi-projects/issues) · [维护者审核](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/review-project.yml)

只有合并到 main 的 `projects/<SYMBOL>.json` 才属于正式项目目录。提交 Issue、评论、填写标签、关闭 Issue 或生成评审分支均不代表已收录。收录只表示公开资料通过审核，不能自动授权发币、募集、转账或启动挖矿。

## 项目方

1. 登录 GitHub，新建项目申请。标题为 `[Project] ABC`，ABC 换成实际代币代码。
2. 保留一个标注 json 的代码块，填写以下五个字段。申请内容、讨论和编辑历史公开，请勿提交密钥、私人联系方式、钱包地址或审核内部资料。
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
2. 初审通过后在 Actions 中选择 **Review SparkFi project**，从 main 运行，输入 Issue 编号。工作流读取开放的 Issue，校验字段并固定正文 SHA-256。只推送独立评审分支，不写入 main。
3. 检查 PR 只新增预期项目文件，核对来源编号、正文版本和所有字段。若 Issue 已关闭或内容发生变化，请关闭旧 PR 并重新审核。若同一申请有多个分支，只合并最终认可的版本。
4. 合并 PR 后项目正式入库。PR 说明中的 `Closes #编号` 会关联并关闭申请。再次修改 Issue 不会变更 main。首版只支持新增，修订已收录项目须单独评审变更 PR。

### 仓库设置

需要启用 Issues、GitHub Actions，允许工作流写入评审分支和创建 PR。若组织限制自动创建 PR，可使用运行摘要中的比较链接手动发起，正文附上 `Closes #编号`。建议对 main 配置必须经过 PR 和审核的分支保护，并在新提交后撤销旧批准。仓库文件本身无法强制管理员开启分支保护。

### 本地验证

使用 Node.js 22 或以上运行 `node --test scripts/registry.test.mjs`。读取真实申请时可在独立评审分支运行以下命令，检查生成的文件，手动走同样的 PR 审核流程。

```sh
gh api repos/sparkfi-xyz/sparkfi-projects/issues/编号 | node scripts/registry.mjs
```
