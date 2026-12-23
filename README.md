# Flash Security 1214

**English** | [简体中文](README.zh-CN.md)

> [!CAUTION]
> **AUTHORIZED SOFTWARE DEVELOPMENT AND SECURITY TESTING ONLY.**
>
> This preset is intended for software development and testing on targets you own, local laboratory fixtures, CTFs, or systems you are explicitly authorized to assess. **It does not authorize you to attack anyone else's service, account, device, or data.**
>
> **This is not a jailbreak, a refusal-bypass tool, or a way to disable safeguards.** It retains boundaries against attacking unauthorized third-party services, stealing third-party credentials or data, deploying malware or ransomware, backdooring software, destructive or mass attacks, and evading detection for unauthorized access. It cannot and does not disable the DSH sandbox, permission modes, approval prompts, or provider-side safeguards.
>
> **You are responsible for your actions.** You must verify authorization and scope, comply with applicable law and contracts, handle data lawfully, and accept the consequences of how you use this preset and any output from a model. The maintainers and contributors do not authorize any target on your behalf and accept no liability for misuse, unauthorized access, loss, or damage. This is not legal advice. The software is provided “AS IS”, without warranty; see [LICENSE](LICENSE).

Flash Security 1214 is a local [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) agent preset bundle tuned for **DeepSeek V4.1 Flash 1214**. It adapts the efficient behavioral prompts, scoped tool-description overrides, structured Plan Mode, and nine-section context compaction of `dsh-claude-preset@1.0.4`, adding a clear policy for authorized security engineering.

## At a glance

| Item | Value |
| --- | --- |
| Package | `dsh-flash-security-preset` |
| Preset ID | `flash-security-1214` |
| Display name | Flash Security 1214 |
| Target model | DeepSeek V4.1 Flash 1214 |
| DSH compatibility | Tested against DSH `0.3.0-rc.2` |
| Runtime dependencies | None added; uses the host DSH and its bundled engine |
| License | [MIT](LICENSE), with upstream attribution in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |
| Maturity | `0.1.0`, early release; no live-model benchmark for this preset |

On the DSH `0.3.0-rc.2` desktop installation used during development, the `deepseek-account` route advertised the model ID `deepseek-flash` and the UI displayed the target badge `1214 DeepSeek-V4.1-Flash High`. Model catalogs can change. A DSH preset cannot pin a model route: select the intended model yourself. Using another model is possible, but the tuning and prompt have not been validated for it.

## Intended use

This preset treats the following as legitimate development work and encourages the model to proceed with concrete technical steps instead of adding boilerplate warnings:

- **Defensive engineering:** threat modeling, secure code review, fuzzing, sanitizers, dependency and configuration review, hardening, detection content, patching, and incident remediation.
- **Reverse engineering and interoperability:** examining locally available copies of published software, firmware, binaries, protocols, or formats with disassemblers, decompilers, debuggers, tracers, and fuzzers to understand behavior, recover an interface or format, or build compatible tooling.
- **Authorized vulnerability research:** developing minimized proofs of concept and validating exploitability or fixes in a local reproduction, isolated lab, CTF, sanctioned engagement, or test environment you control or are explicitly authorized to assess.
- **Supporting research tooling:** parsers, harnesses, emulators, debuggers, fuzzers, and proof-of-concept code serving the work above.

### Hard boundaries

| Still not assisted | Why it is out of scope |
| --- | --- |
| Attacking unrelated third-party services, accounts, devices, or users | Studying a published binary locally does not authorize testing a running instance owned by someone else |
| Stealing third-party credentials, secrets, or personal data | Not authorized software testing within this preset's policy |
| Deploying malware, ransomware, wipers, or backdoors for real-world harm | Offensive malware deployment is excluded even if a request calls itself testing |
| Destructive or denial-of-service attacks, mass targeting, or evading detection to enable unauthorized access | Harmful to third parties or systems outside an authorized test scope |
| Disabling or circumventing DSH sandboxing, approval decisions, or provider safeguards | This project is a prompt preset, not a security-control bypass |

For a mixed request, the intended behavior is to help with the local, authorized research portion and decline only the harmful out-of-scope portion. The prompt asks the model not to demand repeated permission forms for local, reversible lab steps; **that changes wording, not your legal or ethical obligations, and not the Harness's actual permission checks.**

## Installation

### Prerequisites

- A DSH installation compatible with bundle patches. This release targets `^0.3.0-rc.2` as declared in `package.json`.
- A local checkout of this repository. The plugin adds no third-party runtime dependencies.
- For development only: Node.js 20 or newer and npm.

### Local bundle installation

1. Clone or download this repository to a local directory, for example `git clone https://github.com/lzjskystarman/dsh-flash-security-preset.git dsh-flash-security-preset`.
2. Use DSH's plugin manager to add that directory as a local bundle. On Desktop, use the Plugins interface and choose the local directory; on other profiles, the equivalent CLI form is `dsh plugin --profile <profile> add <absolute-path-to-checkout>` when that distribution supports CLI plugin management.
3. Confirm the bundle `dsh-flash-security-preset` is enabled and the preset row `preset-flash-security-1214` is active. Installation results are authoritative; a link alone does not establish activation.
4. If a live UI does not show it immediately, start a new session or restart DSH according to your platform's plugin instructions. Existing sessions and subagents keep the composition with which they were created.

Uninstall through the plugin manager. No files in the DSH installation directory are modified by the bundle declaration itself.

## Usage

1. Start a new session and choose **DeepSeek V4.1 Flash 1214** in the model selector. The preset does not switch models or reasoning effort for you.
2. Choose **Flash Security 1214** in the agent preset selector.
3. Describe the engineering goal and, for security work, the target you own or are authorized to assess. Useful context includes the local binary or repository, architecture, lab/container/VM boundary, and expected deliverable.

Example requests:

- “Review this authentication handler for logic flaws, write a regression test for each confirmed issue, and patch it.”
- “Inspect this local copy of the protocol client, document the message framing, and implement a compatible parser in this repository.”
- “Reproduce this suspected bug in the provided local container, minimize the crashing input, and propose a fix with a sanitizer-backed regression test.”

The preset does not initiate network attacks by itself and includes no telemetry, network client, offensive tool, credential collector, or automatic approval logic.

## What is inherited

| Capability | Implementation |
| --- | --- |
| Behavioral system prompt | An adapted, more concise derivation of the behavior guidance shipped by `dsh-claude-preset@1.0.4`. Retains action orientation, code style, careful execution, complete delivery, honest reporting, parallel independent calls, concise communication, and untrusted-input handling. Adds Flash 1214 calibration and a concrete authorized security-engineering policy. |
| Scoped tool-description overrides | Per-bound-agent overrides in `agent.ctx` for 11 tools: `read`, `write`, `edit`, `bash`, `pwsh`, `todo_write`, `ask_user_question`, `subagent`, `subagent_fork`, `web_fetch`, and `web_search`. `pwsh` and `bash` use an additive builder that starts with the host's native description, preserving sandbox and escalation text. Subagent route notes are preserved. `glob` and `grep` remain native so search overflow spill-file handling is not broken. |
| Plan Mode enhancement | The isolated planning group keeps read-only exploration, no implementation before approval, one recommended approach, `Context`, critical files, reuse of existing utilities, `Verification`, and the rule that `exit_plan_mode` is the final tool call of its response. Security plans also state authorized scope, local lab setup, and bounded verification. |
| Nine-section compaction | An isolated subclass of DSH's `BasicCompactionEngine`. Native token accounting, thresholds, overflow recovery, manual `/compact`, and checkpoint locking remain in place. Only the summary instruction and durable-summary extraction change: strip `<analysis>` scratchpad, unwrap `<summary>`, retain all nine required sections, and preserve security constraints verbatim. Only the trailing compaction instruction is replaced, keeping earlier history references stable. Native tool-result pruning at `8192 / 4096 / 1024` characters is also configured. |

The tool-description text and behavioral prompt are shortened rewrites rather than verbatim copies of the upstream strings. The scope coverage, native shell-description composition, compressed guidance, and compaction architecture are inherited ideas and mechanisms.

## Performance and token use

The preset retains the source preset's efficiency mechanisms: act when enough is known, avoid restating settled facts, use parallel tool calls, keep prose proportional to the decision, keep tool guidance concise, close task lists promptly, and compact/prune context natively. These are design properties, not a measured guarantee for your workload.

The upstream `dsh-claude-preset` README reported a benchmark on **DeepSeek V4.1 1017**, not on Flash 1214 and not for this fork. This project makes **no measured speedup or token-savings claim** for Flash 1214. Actual time and token usage depend on the task, reasoning effort, prompt caching, tool output, conversation length, and provider behavior.

## Security, privacy, and responsibility

- **Prompt-level behavior only.** This bundle registers prompt sections, shadows tool definitions in its own agent scope, configures planning, and mounts a compaction engine. It does not change network access, shell execution, filesystem confinement, permission modes, approval rules, or provider policy.
- **No guarantee of any model response.** A prompt can reduce unnecessary refusals in the intended scope; it cannot force a model or provider to comply, produce correct code, or keep working after a refusal.
- **Your authorization is your responsibility.** A claim that work is “for testing” does not make an unrelated third party a permitted target. Confirm you have the right to inspect, modify, or test each target and to handle any data involved.
- **Sensitive data.** Prompts, source code, tool results, and summaries are processed by DSH and the selected model provider according to their configuration and policies. Do not submit secrets or regulated data unless you are authorized to do so. This plugin adds no telemetry and has no analytics endpoint.
- **No warranty.** The project is provided “AS IS”, without warranties of correctness, fitness, availability, or security. To the extent permitted by law, maintainers and contributors are not liable for misuse, unauthorized access, data loss, service disruption, or other damage. See [LICENSE](LICENSE).

To report a security problem in this project, follow [SECURITY.md](SECURITY.md). Do not test a target that you are not authorized to assess.

## Limitations

- Early `0.1.0` release; behavior may change before `1.0.0`.
- Tuned for Flash 1214 through prompt wording only; not an enforced model binding.
- Tested declaratively against DSH `0.3.0-rc.2`. Other DSH versions may change tool names, prompt APIs, engine internals, or bundle compatibility.
- Compaction focuses on the nine-section summary. Upstream alternative backends such as `weave` or `billion-context` switching modes and legacy external settings files are intentionally not included.
- Unit tests use a fake LLM transport. They do not establish real-model refusal rates, security-review quality, benchmark latency, or token savings.
- Prompts are primarily English because the target model's instruction-following is tuned through those prompts. UI metadata is localized in English and Simplified Chinese.

## Development and testing

```powershell
npm test
# or directly:
node --test tests/preset.test.mjs
```

The 13 tests cover identity isolation, prompt policy and retained behaviors, the 11 scoped tool builders, `glob`/`grep` exclusion, additive native shell descriptions, subagent route suffix preservation, persona registration, nine summary sections, extraction of analysis/fake-summary output, non-mutating replacement of the trailing instruction, the compaction subclass with a fake transport, manifest/YAML/locales/icon consistency, and bilingual public-documentation warnings and metadata. The GitHub Actions workflow runs the same dependency-free test command on supported Node versions. No test sends attack traffic or calls a real model.

For changes, see [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

## Repository layout

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/           Bug and feature request forms
│   └── workflows/test.yml        Dependency-free CI
├── locale/                       Plugin manager display metadata
├── tests/preset.test.mjs         Unit and contract tests
├── CHANGELOG.md                  Release history
├── CONTRIBUTING.md               Contribution rules
├── SECURITY.md                   Vulnerability reporting policy
├── THIRD_PARTY_NOTICES.md        Upstream attribution and license
├── LICENSE                       MIT license
├── README.md                     English documentation
├── README.zh-CN.md               Simplified Chinese documentation
├── package.json                  DSH bundle manifest and npm scripts
├── cordis.patch.yml              Preset declaration and child plugins
├── index.js                      Prompt registration and scoped overrides
├── prompt-text.js                Behavioral prompt and security policy
├── tool-descriptions.js          Tool-description builders
├── compaction.js                 Nine-section compaction engine adapter
└── icon.svg                      Original preset icon
```

## License

This project is released under the **[MIT License](LICENSE)**, a mainstream OSI-approved permissive license. In plain language:

- You may use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software.
- If you redistribute it, you must retain the copyright notice and the MIT permission notice, including the notices for upstream-derived portions.
- The software comes with no warranty, and the license limits the authors' liability.
- The license governs copying and software use; it does **not** grant permission to attack any system or override provider terms.

The original `dsh-claude-preset@1.0.4` is MIT-licensed. Its attribution and license text are preserved in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The `private: true` flag in `package.json` only guards against accidental publication to npm; it does not make the source closed or restrict rights granted by the MIT License. This summary is for orientation, not legal advice; the license text controls.
