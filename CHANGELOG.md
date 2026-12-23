# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions use [Semantic Versioning](https://semver.org/). / 本文件记录重要变更，格式参考 Keep a Changelog，版本遵循语义化版本。

## [Unreleased]

### Planned / 计划

- Broader DSH compatibility testing once additional runtimes are available.
- Live-model evaluation for Flash 1214 with reproducible prompts and resource measurements. No speedup or token-savings result is claimed yet.

## [0.1.0] - 2026-12-23

### Added / 新增

- Independent DSH preset `flash-security-1214`, displayed as Flash Security 1214, for DSH `0.3.0-rc.2`.
- Flash 1214-calibrated behavioral prompt with explicit authorized defense, reverse-engineering, interoperability, and vulnerability-research lanes plus hard abuse boundaries.
- Scoped overrides for 11 tool descriptions: additive native `pwsh`/`bash` guidance, subagent route-note retention, and native `glob`/`grep` preservation.
- Structured Plan Mode guidance with security scope and bounded verification requirements.
- Nine-section compaction through an isolated subclass of DSH `BasicCompactionEngine`, analysis stripping, durable summary extraction, non-mutating trailing instruction replacement, and native tool-result pruning configuration.
- Localized plugin metadata, an original shield icon, MIT licensing with upstream attribution, bilingual public documentation, contribution and security policies, issue forms, and dependency-free CI.

### Verification / 验证

- 13 unit/contract tests passing under DSH `0.3.0-rc.2`'s Electron Node runtime.
- Compaction subclass confirmed against the actual installed `BasicCompactionEngine`.
- Preset activation and selection checked in the desktop harness. No live target-model completion or real compaction request was performed for this release.

[Unreleased]: https://github.com/lzjskystarman/dsh-flash-security-preset/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/lzjskystarman/dsh-flash-security-preset/releases/tag/v0.1.0
