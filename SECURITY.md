# Security policy / 安全政策

> [!CAUTION]
> **Do not test systems you do not own or lack explicit authorization to assess.** This repository's security policy is not permission to probe third parties, and maintainers will not help attack real-world targets. / **不要测试你无权控制或未获明确授权评估的系统。** 本安全政策不构成对第三方的测试授权，维护者不会协助攻击现实目标。

## Reporting a vulnerability in this project / 报告本项目漏洞

Once this repository is published on GitHub, use its **Security → Report a vulnerability** private advisory flow. If private reporting is not enabled yet, contact the repository owner through a private channel listed on their GitHub profile; do not publish exploit details, credentials, or personal data in a public issue.

建议在仓库发布后，通过 GitHub 的 **Security → Report a vulnerability** 私密漏洞报告渠道提交。如果尚未启用私密报告，请通过仓库所有者 GitHub 资料中列出的私密联系方式沟通；不要在公开 Issue 中发布利用细节、凭据或个人数据。

Please include / 请提供：

- affected version or commit, DSH version, and platform;
- the affected file, function, or configuration and a minimal description of impact;
- reproduction steps using local fixtures and sanitized logs;
- whether the issue could affect another preset, expose data, or change tool/permission behavior;
- any suggested mitigation, if known.

Do not include live third-party target details, stolen credentials, or unnecessary personal data. Redact tokens, paths containing usernames, and session content before sharing logs. / 请勿提供真实第三方目标信息、窃取的凭据或无关个人数据；分享日志前请遮蔽令牌、含用户名的路径及会话内容。

## Supported versions / 支持版本

| Version | Supported |
| --- | --- |
| `0.1.x` | Security reports are accepted while this is the current release line |
| Older or modified forks | Best effort only; reproduce against the latest published release if possible |

This is a volunteer project with no response-time or remediation SLA. Please allow time for triage and coordinated disclosure. / 本项目由志愿者维护，不承诺响应或修复时限，请为分析和协调披露预留时间。

## In scope / 范围之内

- The prompt plugin, scoped tool-description shadowing, and its cleanup/lifecycle behavior.
- Leakage of the new preset's scoped overrides into other presets or agents.
- Logic that changes a host tool's native safety or approval text, drops runtime constraints, or lets untrusted data influence configuration evaluation.
- Compaction logic that drops or corrupts authorization constraints, exposes scratchpad content unexpectedly in the durable checkpoint, mutates prior message history, or breaks host checkpoint semantics.
- Malicious instructions or executable content in shipped code, workflow files, templates, locale files, or icon assets.

## Out of scope / 范围之外

- The DSH runtime, its model adapters, sandbox implementation, permission system, or provider filtering. Report those to the upstream DSH project or model provider.
- Model refusals, model-generated advice, or the quality/correctness of model output. This preset is prompt text and cannot guarantee behavior.
- Requests to bypass safeguards, bypass approvals, suppress all refusals, or conduct unauthorized testing.
- Findings obtained only by attacking a third-party system without authorization.

## Handling and disclosure / 处理与披露

Maintainers may request clarification, reproduce issues locally, prepare a fix and tests, and publish an advisory after a fix is available. Credit can be offered unless you prefer to remain anonymous. Do not access data, persist access, or disrupt services beyond the minimum evidence needed for a local, lawful reproduction. / 维护者可能先复现、修复并测试，再发布公告；可为你致谢，也可匿名。验证时请仅在合法、本地且必要的最小范围内操作，不得访问无关数据、维持未授权访问或干扰服务。
