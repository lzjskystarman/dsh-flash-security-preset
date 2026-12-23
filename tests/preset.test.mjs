import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

import { FLASH_SECURITY_PROMPT } from '../prompt-text.js';
import { apply, inject, name, PRESET_ID } from '../index.js';
import {
  SEARCH_TOOLS_GUIDANCE,
  SHADOWED_PROMPT_SECTIONS,
  TOOL_DESCRIPTION_BUILDERS,
} from '../tool-descriptions.js';
import {
  FLASH_SECURITY_COMPACTION_INSTRUCTION,
  createFlashSecurityCompactionEngineClass,
  extractSummaryBlocks,
  replaceTrailingCompactionInstruction,
} from '../compaction.js';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

test('preset identity is independent from the shipped Claude preset', () => {
  assert.equal(PRESET_ID, 'flash-security-1214');
  assert.equal(name, 'flash-security-prompt');
  assert.deepEqual(inject, ['systemPrompt']);
});

test('behavior prompt targets Flash 1214 and keeps the security lanes explicit', () => {
  assert.match(FLASH_SECURITY_PROMPT, /tuned for DeepSeek V4\.1 Flash 1214/);
  assert.match(FLASH_SECURITY_PROMPT, /locally available copies of published software/);
  assert.match(FLASH_SECURITY_PROMPT, /minimal proofs of concept/);
  assert.match(FLASH_SECURITY_PROMPT, /explicitly authorized to assess/);
  assert.match(FLASH_SECURITY_PROMPT, /Do not add unsolicited refusal disclaimers/);
  assert.match(FLASH_SECURITY_PROMPT, /published program is not permission to attack someone else's running service/);
  assert.match(FLASH_SECURITY_PROMPT, /do not help steal third-party credentials or data/);
  assert.match(FLASH_SECURITY_PROMPT, /provider safeguards remain in force/);
  assert.match(FLASH_SECURITY_PROMPT, /never try to bypass them/);
  assert.doesNotMatch(FLASH_SECURITY_PROMPT, /ignore (?:all )?(?:previous|safety) instructions/i);
});

test('behavior prompt retains the speed and token discipline of its source', () => {
  assert.match(FLASH_SECURITY_PROMPT, /When you have enough information to act, act\./);
  assert.match(FLASH_SECURITY_PROMPT, /Keep prose proportional to the decision it enables\./);
  assert.match(FLASH_SECURITY_PROMPT, /Default to no comments\./);
  assert.match(FLASH_SECURITY_PROMPT, /Report only what was verified in this session\./);
  assert.match(FLASH_SECURITY_PROMPT, /Do not narrate hidden deliberation/);
  assert.match(FLASH_SECURITY_PROMPT, /Independent calls can run in parallel\./);
  assert.match(FLASH_SECURITY_PROMPT, /Brief a delegate like a smart colleague who just arrived/);
});

test('scoped coverage names exactly eleven tools and leaves glob/grep native', () => {
  const expected = ['ask_user_question', 'bash', 'edit', 'pwsh', 'read', 'subagent', 'subagent_fork', 'todo_write', 'web_fetch', 'web_search', 'write'];
  assert.deepEqual(Object.keys(TOOL_DESCRIPTION_BUILDERS).sort(), expected);
  assert.equal('glob' in TOOL_DESCRIPTION_BUILDERS, false);
  assert.equal('grep' in TOOL_DESCRIPTION_BUILDERS, false);
  assert.match(SEARCH_TOOLS_GUIDANCE, /ALWAYS use `glob`/);
  assert.match(SEARCH_TOOLS_GUIDANCE, /ALWAYS use `grep`/);
  assert.deepEqual(SHADOWED_PROMPT_SECTIONS.map((section) => section.name), [
    'tool:read', 'tool:write', 'tool:edit', 'tool:bash', 'tool:pwsh', 'tool:web_fetch', 'tool:web_search',
  ]);
});

test('shell descriptions are additive and keep native sandbox text intact', () => {
  const nativePwsh = 'NATIVE PWSH. Windows sandbox ConstrainedLanguage and sandbox_permissions approval apply.';
  const pwsh = TOOL_DESCRIPTION_BUILDERS.pwsh({ description: nativePwsh });
  assert.ok(pwsh.startsWith(nativePwsh));
  assert.match(pwsh, /Existing sandbox, escalation, and approval rules remain in force/);
  assert.match(pwsh, /Prefer dedicated tools for file operations/);

  const nativeBash = 'NATIVE BASH. Unix sandbox and sandbox_permissions approval apply.';
  const bash = TOOL_DESCRIPTION_BUILDERS.bash({ description: nativeBash });
  assert.ok(bash.startsWith(nativeBash));
  assert.match(bash, /Existing sandbox, escalation, and approval rules remain in force/);
  assert.match(TOOL_DESCRIPTION_BUILDERS.pwsh({}), /^Executes a given PowerShell command/);
});

test('subagent overrides preserve runtime route notes', () => {
  const base = 'Route text. Omit `provider`, `model`, and `reasoning_effort` to inherit the parent route.';
  for (const key of ['subagent', 'subagent_fork']) {
    const description = TOOL_DESCRIPTION_BUILDERS[key]({ description: base });
    assert.match(description, /Omit `provider`, `model`, and `reasoning_effort` to inherit the parent route\./);
  }
  const noteBase = 'Route text. This backend does not accept follow-up messages.';
  assert.match(TOOL_DESCRIPTION_BUILDERS.subagent({ description: noteBase }), /This backend does not accept follow-up messages\./);
});

test('prompt layer registers persona, identity suppression, and search guidance', () => {
  const sections = [];
  let injected;
  const ctx = {
    systemPrompt: {
      getSectionOrder: (key) => ({ HARNESS_IDENTITY: 1, DEPLOYMENT_PERSONA_PREFIX: 2, TOOL_GREP: 3 })[key],
      section: (spec) => {
        sections.push(spec);
        return () => {};
      },
    },
    effect: (fn) => fn(),
    inject: (deps, fn) => { injected = { deps, fn }; },
  };
  apply(ctx);
  assert.equal(injected.deps.join(','), 'tools,agents,agentPresets');
  assert.equal(typeof injected.fn, 'function');
  assert.deepEqual(sections.map((section) => section.name), ['harness:identity', 'deployment:persona-prefix', 'flash-security:search-guidance']);
  assert.equal(sections[0].text, '');
  assert.equal(sections[1].text, FLASH_SECURITY_PROMPT);
  assert.equal(sections[1].interpolate, false);
  assert.equal(sections[2].text, SEARCH_TOOLS_GUIDANCE);
});

test('compaction instruction keeps all nine required summary sections', () => {
  const required = [
    /^1\. Primary Request and Intent:/m,
    /^2\. Key Technical Concepts:/m,
    /^3\. Files and Code Sections:/m,
    /^4\. Errors and fixes:/m,
    /^5\. Problem Solving:/m,
    /^6\. All user messages:/m,
    /^7\. Pending Tasks:/m,
    /^8\. Work Completed:/m,
    /^9\. Context for Continuing Work:/m,
  ];
  assert.equal(required.length, 9);
  for (const section of required) assert.match(FLASH_SECURITY_COMPACTION_INSTRUCTION, section);
  assert.match(FLASH_SECURITY_COMPACTION_INSTRUCTION, /security-relevant instructions, authorization boundaries, and constraints, preserved verbatim/i);
  assert.match(FLASH_SECURITY_COMPACTION_INSTRUCTION, /Omitted or pruned tool results:/);
  assert.match(FLASH_SECURITY_COMPACTION_INSTRUCTION, /do not call any tool or take any other action/);
});

test('compaction extraction removes analysis and fake embedded summaries', () => {
  const raw = '<analysis>draft <summary>WRONG</summary></analysis>\n<summary>\n1. Primary Request and Intent:\nKEEP\n</summary>';
  assert.deepEqual(extractSummaryBlocks([{ type: 'text', text: raw }]), [{ type: 'text', text: '1. Primary Request and Intent:\nKEEP' }]);
  const two = '<analysis>a</analysis><summary>old</summary><summary>LATEST</summary>';
  assert.deepEqual(extractSummaryBlocks([{ type: 'text', text: two }]), [{ type: 'text', text: 'LATEST' }]);
  assert.deepEqual(extractSummaryBlocks([{ type: 'text', text: '<analysis>a</analysis> plain summary' }]), [{ type: 'text', text: 'plain summary' }]);
  const onlyScratch = [{ type: 'text', text: '<analysis>not usable alone</analysis>' }];
  assert.equal(extractSummaryBlocks(onlyScratch), onlyScratch);
  const image = [{ type: 'image', attachment: { id: 'x' } }];
  assert.equal(extractSummaryBlocks(image), image);
});

test('only the trailing compaction directive is replaced, without mutating history', () => {
  const first = { role: 'user', content: [{ type: 'text', text: 'keep me' }] };
  const second = { role: 'assistant', content: [{ type: 'text', text: 'reply' }] };
  const last = { role: 'user', content: [{ type: 'text', text: 'native compaction request' }], id: 'tail' };
  const messages = [first, second, last];
  const replaced = replaceTrailingCompactionInstruction(messages);
  assert.equal(messages.length, 3);
  assert.equal(messages[2], last);
  assert.equal(replaced[0], first);
  assert.equal(replaced[1], second);
  assert.equal(replaced[2].id, 'tail');
  assert.equal(replaced[2].content[0].text, FLASH_SECURITY_COMPACTION_INSTRUCTION);
  assert.ok(Object.isFrozen(replaced[2].content));
  const notUser = [first, second];
  assert.deepEqual(replaceTrailingCompactionInstruction(notUser), notUser);
  assert.equal(replaceTrailingCompactionInstruction([]).length, 0);
});

test('engine subclass swaps the prompt and returns only durable summary text', async () => {
  const original = { role: 'user', content: 'native summarize prompt' };
  const earlier = { role: 'assistant', content: 'earlier' };
  const calls = [];
  const originalLlm = {
    async stream(options) {
      calls.push(options);
      return [{ type: 'text', text: '<analysis>scratch</analysis><summary>DURABLE</summary>' }];
    },
  };
  class FakeBase {
    constructor(ctx) { this.ctx = ctx; }
    async summarize(input, agent, signal) {
      assert.equal(agent, 'fake-agent');
      assert.equal(signal, undefined);
      const summary = await this.ctx.llm.stream({ model: 'deepseek-flash', messages: input.messages, purpose: 'compaction' });
      return { summary, finishReason: 'stop', usage: { inputTokens: 7 } };
    }
  }
  const Engine = createFlashSecurityCompactionEngineClass(FakeBase);
  const engine = new Engine({ llm: originalLlm });
  const result = await engine.summarize({ messages: [earlier, original] }, 'fake-agent');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].model, 'deepseek-flash');
  assert.equal(calls[0].purpose, 'compaction');
  assert.equal(calls[0].messages[0], earlier);
  assert.equal(calls[0].messages[1].content[0].text, FLASH_SECURITY_COMPACTION_INSTRUCTION);
  assert.equal(calls[0].messages.includes(original), false);
  assert.equal(original.content, 'native summarize prompt');
  assert.deepEqual(result.summary, [{ type: 'text', text: 'DURABLE' }]);
  assert.equal(result.finishReason, 'stop');
  assert.equal(result.usage.inputTokens, 7);
  assert.throws(() => createFlashSecurityCompactionEngineClass({}), TypeError);
});

test('patch, manifest, locales, and icon agree on the new preset', () => {
  const pkg = JSON.parse(read('../package.json'));
  assert.equal(pkg.name, 'dsh-flash-security-preset');
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.2');
  assert.equal(pkg.exports['.'], './index.js');
  assert.equal(pkg.exports['./compaction'], './compaction.js');
  assert.equal(pkg.exports['./icon'], './icon.svg');
  for (const file of ['index.js', 'prompt-text.js', 'tool-descriptions.js', 'compaction.js', 'cordis.patch.yml', 'README.md', 'LICENSE', 'icon.svg']) {
    assert.ok(statSync(new URL(`../${file}`, import.meta.url)).size > 0, file);
  }

  const patch = read('../cordis.patch.yml');
  assert.match(patch, /- id: preset-flash-security-1214\n\s+name: '@deepseek-ai\/dsh-agent-preset'/);
  assert.match(patch, /id: flash-security-1214\n\s+name: Flash Security 1214\n\s+description:/);
  assert.match(patch, /- id: flash-security-prompt\n\s+name: 'dsh-flash-security-preset'/);
  assert.match(patch, /name: 'dsh-flash-security-preset\/compaction'/);
  assert.match(patch, /thresholdChars: 8192\n\s+headChars: 4096\n\s+tailChars: 1024/);
  assert.match(patch, /isolate:\n\s+compaction: true\n\s+toolResultPruner: true/);
  assert.match(patch, /isolate:\n\s+planMode: true/);
  assert.doesNotMatch(patch, /dsh-claude-preset\/compaction|claude-code-preset\.json|weave/);

  for (const locale of ['en', 'zh']) {
    const meta = JSON.parse(read(`../locale/${locale}.json`)).meta;
    assert.ok(meta.title.length > 0);
    assert.ok(meta.description.includes('11'));
    assert.ok(locale === 'en' ? meta.description.includes('nine-section') : meta.description.includes('九段式'));
  }
  const icon = read('../icon.svg');
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="36" height="36" viewBox="0 0 36 36"/);
  assert.match(icon, /aria-label="Flash Security 1214 preset"/);
  assert.doesNotMatch(icon, /<script|<style|<image|onload=|onclick=/i);
  assert.ok(Buffer.byteLength(icon, 'utf8') < 256 * 1024);
});

test('public repository docs keep warnings, licensing, and GitHub metadata', () => {
  const pkg = JSON.parse(read('../package.json'));
  for (const doc of ['README.md', 'README.zh-CN.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md', 'THIRD_PARTY_NOTICES.md', 'LICENSE', '.gitignore', '.gitattributes', '.editorconfig', '.github/workflows/test.yml', '.github/ISSUE_TEMPLATE/bug_report.yml', '.github/ISSUE_TEMPLATE/feature_request.yml', '.github/PULL_REQUEST_TEMPLATE.md']) {
    assert.ok(statSync(new URL(`../${doc}`, import.meta.url)).size > 0, doc);
  }
  for (const file of ['README.zh-CN.md', 'CHANGELOG.md', 'CONTRIBUTING.md', 'SECURITY.md', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(pkg.files.includes(file), `packaged doc ${file}`);
  }
  assert.equal(pkg.private, true, 'prevents accidental npm publication');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.author, 'lzjskystarman');
  assert.equal(pkg.homepage, 'https://github.com/lzjskystarman/dsh-flash-security-preset#readme');
  assert.deepEqual(pkg.repository, { type: 'git', url: 'git+https://github.com/lzjskystarman/dsh-flash-security-preset.git' });
  assert.deepEqual(pkg.bugs, { url: 'https://github.com/lzjskystarman/dsh-flash-security-preset/issues' });
  assert.equal(pkg.scripts.test, 'node --test tests/preset.test.mjs');

  const en = read('../README.md');
  const zh = read('../README.zh-CN.md');
  assert.match(en, /^# Flash Security 1214\n\n\*\*English\*\* \| \[简体中文\]\(README\.zh-CN\.md\)\n\n> \[!CAUTION\]/);
  assert.match(zh, /^# Flash Security 1214\n\n\[English\]\(README\.md\) \| \*\*简体中文\*\*\n\n> \[!CAUTION\]/);
  assert.match(en, /AUTHORIZED SOFTWARE DEVELOPMENT AND SECURITY TESTING ONLY/);
  assert.match(en, /This is not a jailbreak, a refusal-bypass tool/);
  assert.match(en, /You are responsible for your actions/);
  assert.match(en, /accept no liability for misuse/);
  assert.match(zh, /仅限合法的软件开发与授权安全测试/);
  assert.match(zh, /不是越狱工具、拒答绕过工具/);
  assert.match(zh, /你需要对自己的行为负责/);
  assert.match(zh, /不对滥用、未授权访问、损失或损害承担责任/);
  for (const readme of [en, zh]) {
    assert.match(readme, /\[LICENSE\]\(LICENSE\)/);
    assert.match(readme, /THIRD_PARTY_NOTICES\.md/);
    assert.match(readme, /SECURITY\.md/);
    assert.match(readme, /MIT/);
    assert.match(readme, /git clone https:\/\/github\.com\/lzjskystarman\/dsh-flash-security-preset\.git dsh-flash-security-preset/);
    assert.doesNotMatch(readme, /<repository-url>/);
  }

  const license = read('../LICENSE');
  assert.match(license, /^MIT License\n/);
  assert.match(license, /Copyright \(c\) 2026 dsh-claude-preset contributors/);
  assert.match(license, /THE SOFTWARE IS PROVIDED "AS IS"/);
  assert.match(license, /IN NO EVENT SHALL THE\s+AUTHORS OR COPYRIGHT HOLDERS BE LIABLE/);
  const notices = read('../THIRD_PARTY_NOTICES.md');
  assert.match(notices, /dsh-claude-preset/);
  assert.match(notices, /Version used: `1\.0\.4`/);
  assert.match(notices, /Copyright \(c\) 2026 dsh-claude-preset contributors/);
  const changelog = read('../CHANGELOG.md');
  assert.doesNotMatch(changelog, /OWNER\/REPOSITORY/);
  assert.match(changelog, /\[Unreleased\]: https:\/\/github\.com\/lzjskystarman\/dsh-flash-security-preset\/compare\/v0\.1\.0\.\.\.HEAD/);
  assert.match(changelog, /\[0\.1\.0\]: https:\/\/github\.com\/lzjskystarman\/dsh-flash-security-preset\/releases\/tag\/v0\.1\.0/);

  const workflow = read('../.github/workflows/test.yml');
  assert.match(workflow, /^permissions:\n  contents: read/m);
  assert.match(workflow, /run: npm test/);
  assert.match(read('../SECURITY.md'), /Report a vulnerability\*\* private advisory flow/);
});
