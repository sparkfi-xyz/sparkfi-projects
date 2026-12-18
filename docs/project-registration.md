# SparkFi 项目申请与入库指南

[提交项目申请](https://github.com/sparkfi-xyz/sparkfi-projects/issues/new?template=project.yml) · [查询申请](https://github.com/sparkfi-xyz/sparkfi-projects/issues) · [查看评审 PR](https://github.com/sparkfi-xyz/sparkfi-projects/pulls) · [团队私有看板](https://github.com/orgs/sparkfi-xyz/projects/1)

**怎样确认项目已经收录？** 打开[仓库的 main 分支](https://github.com/sparkfi-xyz/sparkfi-projects/tree/main)，找到 `projects/<SYMBOL>.json`，核对其中的 `source.issue` 与申请编号一致。只有维护者将审核通过的文件合并到 `main`，项目才正式入库。

申请期间，一个项目沿用一个主 Issue。项目方在这里更新资料，审核人员在这里反馈。每个评审 PR 对应一份固定的申请正文，供维护者决定是否合并。

## 1 · 从提交到入库

蓝色表示项目方操作，紫色表示自动化，黄色表示人工审核，绿色表示已入库。

```mermaid
flowchart TD
    A["项目方提交公开 Issue"] --> B["自动加入私有看板"]
    A --> C["Actions 校验申请字段"]
    B --> D{"审核人员核对资料"}
    C -->|通过| D
    C -->|格式错误| E["项目方修改原 Issue 正文"]
    D -->|需要补充| E
    E --> C
    D -->|拒绝| F["添加 rejected 并关闭 Issue"]
    D -->|初审通过| G["维护者添加 approved 标签"]
    G --> H["Actions 生成 JSON 和评审 PR"]
    H --> I{"维护者复核快照和变更"}
    I -->|资料已变更| J["撤销 approved 并关闭旧 PR"]
    J --> D
    I -->|通过| K["维护者人工合并到 main"]
    K --> L["正式入库"]
    L --> M["核对来源编号、Issue 关闭状态和看板"]
    classDef applicant fill:#e0f2fe,stroke:#0284c7,color:#0c4a6e
    classDef auto fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
    classDef review fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef done fill:#dcfce7,stroke:#16a34a,color:#14532d
    class A,E applicant
    class B,C,H auto
    class D,G,I,J,K,M review
    class L done
```

> **看板和校验并行运行。** 看板收录开放的 Issue，格式有误的申请也可能出现在看板上。审核人员要单独检查校验结果。拖动卡片到 Approved 不会触发建 PR。

## 2 · 谁来做什么

```mermaid
sequenceDiagram
    actor P as 项目方
    participant I as 申请 Issue
    participant A as GitHub Actions
    actor R as 审核人员
    actor M as 仓库维护者
    participant G as 正式目录 main
    P->>I: 提交公开资料
    I->>A: 新建或编辑正文
    A-->>R: 提供字段校验结果
    opt 需要补件
        R->>I: 说明缺失内容，标记 changes-requested
        P->>I: 编辑原正文并回复
        I->>A: 重新校验
        R->>I: 确认补齐后移除补件标签
    end
    R->>M: 确认项目归属和公开资料
    M->>I: 添加 approved
    I->>A: 读取当前正文并生成快照
    A-->>M: 提交评审 PR 和首次复核结果
    M->>A: 使用 PR 编号再次复核
    A-->>M: 返回最新快照比对结果
    M->>G: 复核通过后人工合并 PR
    G-->>I: 通过 PR 中的 Closes 关联关闭申请
```

### 项目方提交与补件

1. 在 SparkFi Studio 预览公开资料，打开 GitHub 草稿并确认提交。也可直接填写[原生申请表](https://github.com/sparkfi-xyz/sparkfi-projects/issues/new?template=project.yml)。只保存草稿或模拟提交不会创建正式申请。
2. 标题按 `[Project] ABC` 填写，替换为实际代币代码。原生表单要求填写项目名、代码、分类、介绍和风险披露，确认资料真实并同意公开。官网、Logo、白皮书链接、目标网络和计划上线日期可选。详见[字段规则](../README.md#项目方)。
3. 需要补件时，直接编辑原 Issue 正文，保留字段标题，再留言说明改动。只在评论里补充内容，生成的 JSON 不会包含这些补充。

> Issue 正文、评论和编辑历史公开。请勿提交密钥、助记词、私人联系方式、收款资料或内部审核意见。

### 审核人员处理申请

| 看板状态 | 何时使用 | 下一步 |
|---|---|---|
| Submitted · 已提交 | 收到新申请 | 检查 [Application intake](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/intake.yml) 结果，指派审核人 |
| Reviewing · 审核中 | 已指派审核人 | 核实项目归属、公开链接、风险披露及重复申请 |
| Changes Requested · 待补充 | 校验失败或资料不足 | 在原 Issue 说明问题，加 `changes-requested`，确认补齐后移除 |
| Approved · 初审通过 | 有写权限的维护者添加 `approved` | 查看评审 PR，等待人工复核 |
| Registered · 已入库 | `main` 已有对应来源的正式文件 | 核对文件与申请编号 |
| Rejected · 已拒绝 | 明确拒绝申请 | 说明原因，加 `rejected` 并关闭 Issue |
| Closed · 已关闭 | 未收录且未明确拒绝，例如撤回或重复申请 | 记录原因，重复申请注明主 Issue 编号 |

GitHub 自动将申请加入看板，Application intake 负责同步字段并读回核对。若看板状态未同步，先核对 `main`，再按[看板同步说明](../README.md)刷新。请勿为刷新状态重复提交申请。

## 3 · 维护者合并检查清单

**发起评审**　给开放的申请添加 `approved`，或在 [Review SparkFi project](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/review-project.yml) 选择 `main`，输入 **Issue 编号**。工作流生成独立分支、创建或复用评审 PR，并立即比对快照。

**合并前逐项确认**

- [ ] 申请仍开放，项目归属已核实，补件问题已解决，没有相同代码或同一申请的其他待合并版本。
- [ ] PR 目标为 `main`，在 **Files changed** 中只新增预期的 `projects/<SYMBOL>.json`。逐项核对公开资料、`source.issue` 和正文摘要 `source.sha256`。
- [ ] PR 描述包含 `Closes #申请编号`。从 `main` 运行 [Verify application snapshot](https://github.com/sparkfi-xyz/sparkfi-projects/actions/workflows/verify.yml)，输入 **PR 编号**，确认最新一次复核通过。
- [ ] 确认复核后申请正文和 PR 都未变化，再由维护者点击 **Merge pull request** 并确认合并。

**合并后**　打开 `main` 核对文件和来源编号，确认原 Issue 已关闭，检查团队看板是否为 Registered。若需修改已收录资料，另开变更 PR。编辑旧 Issue 不会改写正式记录。

## 4 · 用 ZZCHECK 看懂两个编号

下表取自两轮独立测试。它们使用相同的项目资料，分别验证流程。正式申请需要补件时应保留原编号。

| 测试申请 | 初审工作流输入 | 关联评审 | 合并前复核输入 | 最终结果 |
|---|---|---|---|---|
| [Issue #3](https://github.com/sparkfi-xyz/sparkfi-projects/issues/3) | `3` | [PR #4](https://github.com/sparkfi-xyz/sparkfi-projects/pull/4) | `4` | 已关闭，未合并 |
| [Issue #5](https://github.com/sparkfi-xyz/sparkfi-projects/issues/5) | `5` | [PR #6](https://github.com/sparkfi-xyz/sparkfi-projects/pull/6) | `6` | 已关闭，未合并 |

以第二轮为例，若它是正式获批申请，PR #6 的说明应包含 `Closes #5`，文件路径应为 `projects/ZZCHECK.json`，其中 `source.issue` 应为 `5`。两轮测试均未将 ZZCHECK 收录到正式目录。

### 出现异常时

| 现象 | 处理 |
|---|---|
| 已有评审分支，未创建 PR | 打开审核工作流摘要中的比较链接，核对分支后手动创建 PR，补上关闭申请的关联语句，再运行快照复核。 |
| 初审后项目方修改了正文 | 移除 `approved`，关闭旧 PR，重新审核当前正文。再次通过后生成新快照。 |
| 复核失败或原申请已经关闭 | 暂停合并，核实最新资料与申请意愿。撤回或拒绝的申请应关闭关联 PR。 |

**收录范围**　入库只确认公开项目资料。Token 发行、拍卖、挖矿和资金操作仍需独立的链上授权与执行。
