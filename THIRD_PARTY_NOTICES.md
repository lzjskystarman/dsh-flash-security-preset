# Third-party notices / 第三方声明

This project is an independent adaptation and is not affiliated with or endorsed by the upstream authors, DeepSeek, Anthropic, or any model provider. / 本项目是独立改编，与上游作者、DeepSeek、Anthropic 或任何模型供应商没有关联，也未获其背书。

## dsh-claude-preset

- Package: `dsh-claude-preset`
- Version used: `1.0.4`
- Upstream project: <https://github.com/killher1/dsh-claude-preset>
- License: MIT
- Copyright notice: Copyright (c) 2026 dsh-claude-preset contributors

The following portions of this repository are adapted from that package:

- `index.js`: preset-scoped prompt registration, per-agent child-scope shadowing, native-description composition, web-tool availability handling, and cleanup lifecycle.
- `tool-descriptions.js`: the scoped-override approach for 11 tools, additive shell-description builder, native search-tool exclusion, section-shadowing list, and subagent route-note preservation. The wording is condensed and revised for this preset.
- `prompt-text.js`: structural and behavioral guidance, adapted in this preset into a shorter prompt with a different security policy and Flash 1214 calibration.
- `compaction.js`: nine-section compaction instruction and extraction design, trailing-directive replacement, and the `BasicCompactionEngine` subclassing approach. This fork removes upstream alternative-backend mode selection and tightens the implementation.
- `cordis.patch.yml`: preset tool composition, isolated Plan Mode grouping, compaction grouping, native guard settings, and host capability detection. Identifiers, prompt text, and planning/compaction configuration were changed for this project.

The upstream package README describes its prompt material as adapted from Claude Code v2.1.329 extracts via `claude-code-system-prompts`. That provenance description is retained here for transparency; this repository does not independently verify the upstream material's complete chain of title. Downstream distributors should review applicable upstream terms and their own jurisdiction before redistribution.

### Upstream MIT license text

```text
MIT License

Copyright (c) 2026 dsh-claude-preset contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## DeepSeek Harness and model providers

DeepSeek Harness, DeepSeek models, and other names or marks referenced in documentation remain the property of their respective owners. This repository does not include the DSH runtime or a model. Use of those services is governed separately by their own licenses and terms. / DSH 运行时与模型不包含在本仓库中，其使用受各自许可证和服务条款约束。
