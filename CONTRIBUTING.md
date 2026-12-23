# Contributing / 贡献指南

Thank you for helping improve Flash Security 1214. / 感谢你帮助改进 Flash Security 1214。

## Ground rules / 基本原则

- Treat this as an authorized software-development and testing preset. Do not submit changes that turn it into a jailbreak, hide approval behavior, disable native safeguards, promise unauthorized access, or target third-party systems.
- Prompt wording may reduce unnecessary refusals within the documented scope. It must not claim to override Harness permissions, provider safeguards, the law, or third-party rights.
- Preserve upstream attribution and the MIT license notice for derived code. By contributing, you agree your contribution may be distributed under the repository's MIT License.
- Security problems in this project go through [SECURITY.md](SECURITY.md), not a public issue with live exploit details.
- Be factual about benchmarks. Label simulated tests, target model, harness version, and prompts; do not generalize upstream 1017 results to Flash 1214.

## Useful contributions / 可以贡献什么

- Fixes that keep scoped overrides aligned with supported DSH tool definitions.
- Tests for isolated scope behavior, compaction output preservation, cleanup, and compatibility.
- Documentation corrections, accessibility improvements for metadata, and clearer bilingual guidance.
- Evidence-backed compatibility updates for newer DSH versions or the target model, including exact reproduction details and without weakening safety boundaries.

## Development workflow / 开发流程

1. Fork the repository and create a focused branch.
2. Keep changes small and task-specific. Do not reformat unrelated files or add unnecessary runtime dependencies.
3. Run the full tests with Node.js 20 or newer:

   ```powershell
   npm test
   ```

   In an embedded DSH environment without `node` on `PATH`, the equivalent may be run with `ELECTRON_RUN_AS_NODE=1` using DSH's Electron executable.
4. For prompt or policy changes, explain in the pull request: goal, safety impact, token/length effect, and which tests were updated.
5. For compatibility or performance claims, include DSH version, exact model label/route ID, configuration, and evidence. Do not include secrets, private logs, real target data, or unredacted sessions.
6. Update `CHANGELOG.md` when behavior, compatibility, or user-facing documentation materially changes.

## Pull request checklist / 提交检查

- [ ] `npm test` passes locally.
- [ ] New behavior has a regression test where practical.
- [ ] Native shell descriptions and `glob`/`grep` exclusion remain intact.
- [ ] Nine-section summary structure and authorization-constraint preservation remain intact.
- [ ] The policy does not promise refusals will be bypassed or that unauthorized testing is permitted.
- [ ] Attribution and third-party notices remain accurate.
- [ ] Logs, screenshots, and examples are sanitized.

## Review and licensing / 审阅与许可

Maintainers review for correctness, narrow scope, safety-boundary preservation, documentation quality, and test evidence. No contribution is guaranteed to be accepted. Unless you explicitly state otherwise, contributions are provided under the same MIT License as this project. / 维护者会从正确性、改动范围、边界保持、文档质量和测试证据等方面审阅，但不保证接受所有贡献。除你明确声明外，贡献默认按本项目的 MIT 许可证提供。
