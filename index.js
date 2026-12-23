/**
 * Flash Security preset: installs the model-calibrated behavioral prompt and
 * shadows core tool descriptions on each bound agent's child scope.
 *
 * Adapted from dsh-claude-preset@1.0.4 (MIT). Registration happens on
 * `agent.ctx` because every plugin in a preset shares one scope layer; the
 * child scope shadows the preset layer without affecting other presets.
 * `glob`/`grep` keep their native definition objects for spill-file support,
 * and native `pwsh`/`bash` descriptions are extended rather than replaced so
 * sandbox and approval rules remain model-visible.
 * @module dsh-flash-security-preset
 */

import { FLASH_SECURITY_PROMPT } from './prompt-text.js';
import {
  SEARCH_TOOLS_GUIDANCE,
  SHADOWED_PROMPT_SECTIONS,
  TOOL_DESCRIPTION_BUILDERS,
} from './tool-descriptions.js';

export const name = 'flash-security-prompt';

export const inject = ['systemPrompt'];

export const PRESET_ID = 'flash-security-1214';
const WEB_TOOL_NAMES = new Set(['web_fetch', 'web_search']);
const SHADOWED_SECTION_NAMES = new Set(SHADOWED_PROMPT_SECTIONS.map((s) => s.name));

function safeGet(ctx, key) {
  if (!ctx || typeof ctx.get !== 'function') return undefined;
  try {
    return ctx.get(key);
  } catch {
    return undefined;
  }
}

function safeDispose(dispose) {
  if (typeof dispose !== 'function') return;
  try {
    dispose();
  } catch {
    // Scope may already be disposed during agent teardown or plugin reload.
  }
}

export function apply(ctx) {
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'harness:identity',
    order: ctx.systemPrompt.getSectionOrder('HARNESS_IDENTITY'),
    text: '',
  }), 'flash-security-prompt.identity()');

  ctx.effect(() => ctx.systemPrompt.section({
    name: 'deployment:persona-prefix',
    order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'),
    text: FLASH_SECURITY_PROMPT,
    interpolate: false,
  }), 'flash-security-prompt.persona()');

  ctx.effect(() => {
    const searchOrder = ctx.systemPrompt.getSectionOrder('TOOL_GREP')
      ?? ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX');
    return ctx.systemPrompt.section({
      name: 'flash-security:search-guidance',
      order: searchOrder,
      text: SEARCH_TOOLS_GUIDANCE,
      interpolate: false,
    });
  }, 'flash-security-prompt.search-guidance()');

  ctx.inject(['tools', 'agents', 'agentPresets'], (shadowCtx) => {
    const tracked = new Map();
    const isScopedToolRegistry = typeof shadowCtx.tools.include === 'function';
    let disposed = false;
    let syncing = 0;
    let changeScheduled = false;
    let queue = Promise.resolve();

    const enqueue = (task) => {
      const run = queue.then(() => {
        if (disposed) return undefined;
        return task();
      });
      queue = run.catch(() => undefined);
      return run;
    };

    const safeComposedPreset = (agent) => {
      try {
        return shadowCtx.agentPresets.composedPreset(agent?.ctx);
      } catch {
        return undefined;
      }
    };

    const readToolDef = (toolName, scope) => {
      try {
        if (typeof shadowCtx.tools.registered === 'function') {
          return shadowCtx.tools.registered(toolName, scope);
        }
        return shadowCtx.tools.get(toolName, scope);
      } catch {
        return undefined;
      }
    };

    const withPresetKey = async (fn) => {
      const lease = await shadowCtx.agentPresets.acquireScope(PRESET_ID);
      try {
        if (disposed) return undefined;
        return await fn(lease.key);
      } finally {
        await lease[Symbol.asyncDispose]();
      }
    };

    const getLegacyWebOptions = (toolName) => {
      if (toolName === 'web_fetch') {
        return {
          when: ({ modelSelection }) => Boolean(safeGet(shadowCtx, 'web')?.fetchReady(modelSelection.provider)),
        };
      }
      if (toolName === 'web_search') {
        return {
          when: ({ modelSelection }) => Boolean(safeGet(shadowCtx, 'web')?.searchReady(modelSelection.provider)),
        };
      }
      return {};
    };

    const buildShadowedDef = (toolName, baseDef, buildDescription) => {
      const guidanceSection = baseDef.guidance?.section ?? `tool:${toolName}`;
      const shouldDropGuidance = baseDef.guidance !== undefined && SHADOWED_SECTION_NAMES.has(guidanceSection);
      if (shouldDropGuidance) {
        const { guidance: _guidance, ...rest } = baseDef;
        return {
          ...rest,
          description: buildDescription(baseDef),
        };
      }
      return {
        ...baseDef,
        description: buildDescription(baseDef),
      };
    };

    const registerShadowedTool = (agent, entry, toolName, baseDef, buildDescription, options) => {
      const shadowedDef = buildShadowedDef(toolName, baseDef, buildDescription);
      try {
        const dispose = options === undefined
          ? agent.ctx.tools.register(shadowedDef)
          : agent.ctx.tools.register(shadowedDef, options);
        entry.tools.set(toolName, { baseDef, dispose });
      } catch (error) {
        shadowCtx.logger.warn(`flash-security-prompt: failed to shadow tool "${toolName}": ${String(error)}`);
      }
    };

    const detachAgent = (agent) => {
      const entry = tracked.get(agent);
      if (entry === undefined) return;
      tracked.delete(agent);
      for (const record of entry.tools.values()) safeDispose(record.dispose);
      entry.tools.clear();
      entry.webBaseDefs.clear();
      for (const disposeSection of entry.sections) safeDispose(disposeSection);
      entry.sections.length = 0;
    };

    const ensureAgentEntry = (agent) => {
      let entry = tracked.get(agent);
      if (entry === undefined) {
        entry = {
          tools: new Map(),
          webBaseDefs: new Map(),
          sections: [],
          cleanupRegistered: false,
        };
        tracked.set(agent, entry);
      }
      if (!entry.cleanupRegistered) {
        entry.cleanupRegistered = true;
        try {
          agent.ctx.effect(() => () => {
            tracked.delete(agent);
          }, 'flash-security-prompt.agent-cleanup');
        } catch {
          detachAgent(agent);
          return undefined;
        }
      }
      return entry;
    };

    const applySections = (agent, entry) => {
      if (entry.sections.length > 0) return;
      for (const { name: sectionName, orderKey } of SHADOWED_PROMPT_SECTIONS) {
        try {
          const order = shadowCtx.systemPrompt.getSectionOrder(orderKey);
          if (order === undefined) {
            shadowCtx.logger.warn(`flash-security-prompt: unknown section order key "${orderKey}" for "${sectionName}"; skipping shadow`);
            continue;
          }
          const dispose = agent.ctx.systemPrompt.section({
            name: sectionName,
            order,
            text: '',
          });
          entry.sections.push(dispose);
        } catch (error) {
          shadowCtx.logger.warn(`flash-security-prompt: failed to shadow section "${sectionName}": ${String(error)}`);
        }
      }
    };

    const isWebToolReady = async (toolName, agent, baseDef) => {
      if (baseDef === undefined) return false;
      const webSvc = safeGet(shadowCtx, 'web');
      if (webSvc === undefined) return true;
      const provider = agent.model?.current?.()?.provider;
      try {
        if (toolName === 'web_fetch' && typeof webSvc.fetchReady === 'function') {
          return Boolean(await webSvc.fetchReady(provider));
        }
        if (toolName === 'web_search' && typeof webSvc.searchReady === 'function') {
          return Boolean(await webSvc.searchReady(provider));
        }
      } catch {
        return false;
      }
      return true;
    };

    const syncAgentWebTools = async (agent) => {
      if (!isScopedToolRegistry || disposed) return;
      if (safeComposedPreset(agent) !== PRESET_ID) return;
      const initialEntry = tracked.get(agent);
      if (initialEntry === undefined) return;

      for (const toolName of WEB_TOOL_NAMES) {
        const buildDescription = TOOL_DESCRIPTION_BUILDERS[toolName];
        if (typeof buildDescription !== 'function') continue;

        const baseDef = initialEntry.tools.has(toolName)
          ? initialEntry.webBaseDefs.get(toolName)
          : readToolDef(toolName, agent);
        if (baseDef !== undefined) {
          initialEntry.webBaseDefs.set(toolName, baseDef);
        }

        const ready = await isWebToolReady(toolName, agent, baseDef);
        if (disposed || tracked.get(agent) !== initialEntry || safeComposedPreset(agent) !== PRESET_ID) {
          return;
        }

        syncing++;
        try {
          const prev = initialEntry.tools.get(toolName);
          if (!ready || baseDef === undefined) {
            if (prev !== undefined) {
              safeDispose(prev.dispose);
              initialEntry.tools.delete(toolName);
            }
            continue;
          }
          if (prev?.baseDef === baseDef) continue;
          if (prev !== undefined) {
            safeDispose(prev.dispose);
            initialEntry.tools.delete(toolName);
          }
          registerShadowedTool(agent, initialEntry, toolName, baseDef, buildDescription);
        } finally {
          syncing--;
        }
      }
    };

    const syncAgentsWithKey = async (agents, presetKey) => {
      if (disposed || presetKey === undefined) return;
      const syncedForWeb = [];
      syncing++;
      try {
        for (const agent of agents) {
          if (disposed) return;
          if (safeComposedPreset(agent) !== PRESET_ID) {
            detachAgent(agent);
            continue;
          }
          const entry = ensureAgentEntry(agent);
          if (entry === undefined) continue;
          applySections(agent, entry);
          for (const [toolName, buildDescription] of Object.entries(TOOL_DESCRIPTION_BUILDERS)) {
            if (isScopedToolRegistry && WEB_TOOL_NAMES.has(toolName)) continue;
            const baseDef = readToolDef(toolName, presetKey);
            const prev = entry.tools.get(toolName);
            if (baseDef === prev?.baseDef) continue;
            if (prev !== undefined) {
              safeDispose(prev.dispose);
              entry.tools.delete(toolName);
            }
            if (baseDef !== undefined) {
              registerShadowedTool(
                agent,
                entry,
                toolName,
                baseDef,
                buildDescription,
                isScopedToolRegistry ? undefined : getLegacyWebOptions(toolName),
              );
            }
          }
          if (isScopedToolRegistry) syncedForWeb.push(agent);
        }
      } finally {
        syncing--;
      }

      for (const agent of syncedForWeb) {
        if (disposed) return;
        await syncAgentWebTools(agent);
      }
    };

    const scheduleWebSyncAll = () => {
      if (!isScopedToolRegistry || disposed || tracked.size === 0) return;
      const targets = [...tracked.keys()].filter((agent) => safeComposedPreset(agent) === PRESET_ID);
      if (targets.length === 0) return;
      void enqueue(async () => {
        for (const agent of targets) {
          await syncAgentWebTools(agent);
        }
      }).catch((error) => {
        shadowCtx.logger.warn(`flash-security-prompt: failed to refresh web shadows: ${String(error)}`);
      });
    };

    shadowCtx.on('agent/created', async ({ agent }) => {
      try {
        await enqueue(() => withPresetKey((key) => syncAgentsWithKey([agent], key)));
      } catch (error) {
        shadowCtx.logger.warn(`flash-security-prompt: failed to sync shadows on agent/created: ${String(error)}`);
      }
    });

    shadowCtx.on('session/event', (session, event) => {
      if (disposed || !event) return;
      if (event.type === 'agent-preset/selected') {
        queueMicrotask(() => {
          if (disposed) return;
          const agent = shadowCtx.agents.get(session.id);
          if (agent === undefined) return;
          if (safeComposedPreset(agent) !== PRESET_ID) {
            syncing++;
            try {
              detachAgent(agent);
            } finally {
              syncing--;
            }
            return;
          }
          void enqueue(() => withPresetKey((key) => syncAgentsWithKey([agent], key))).catch((error) => {
            shadowCtx.logger.warn(`flash-security-prompt: failed to sync shadows on preset select: ${String(error)}`);
          });
        });
        return;
      }

      if (isScopedToolRegistry && (event.type === 'turn/start' || event.type === 'model/selection' || event.type === 'request/header')) {
        const agent = shadowCtx.agents.get(session.id);
        if (agent === undefined || safeComposedPreset(agent) !== PRESET_ID) return;
        void enqueue(() => syncAgentWebTools(agent)).catch((error) => {
          shadowCtx.logger.warn(`flash-security-prompt: failed to sync web shadows on ${event.type}: ${String(error)}`);
        });
      }
    });

    if (isScopedToolRegistry) {
      shadowCtx.on('credentials/reference-updated', scheduleWebSyncAll);
      shadowCtx.on('credentials/record-updated', scheduleWebSyncAll);
      shadowCtx.on('web/providers-changed', scheduleWebSyncAll);
    }

    shadowCtx.on('tools/change', () => {
      if (disposed || syncing > 0 || tracked.size === 0 || changeScheduled) return;
      changeScheduled = true;
      queueMicrotask(() => {
        changeScheduled = false;
        if (disposed || tracked.size === 0) return;
        const remaining = [];
        syncing++;
        try {
          for (const agent of [...tracked.keys()]) {
            if (safeComposedPreset(agent) !== PRESET_ID) {
              detachAgent(agent);
            } else {
              remaining.push(agent);
            }
          }
        } finally {
          syncing--;
        }
        if (remaining.length === 0) return;
        void enqueue(() => withPresetKey((key) => syncAgentsWithKey(remaining, key))).catch((error) => {
          shadowCtx.logger.warn(`flash-security-prompt: failed to sync shadows on tools/change: ${String(error)}`);
        });
      });
    });

    shadowCtx.on('agent/disposed', ({ agent }) => {
      syncing++;
      try {
        detachAgent(agent);
      } finally {
        syncing--;
      }
    });

    shadowCtx.effect(() => () => {
      disposed = true;
      syncing++;
      try {
        for (const agent of [...tracked.keys()]) {
          detachAgent(agent);
        }
      } finally {
        syncing--;
      }
    }, 'flash-security-prompt.shadow-cleanup');

    // Attach to already-live agents after apply() finishes; never acquireScope synchronously in apply().
    queueMicrotask(() => {
      if (disposed) return;
      const live = shadowCtx.agents.list().filter(
        (agent) => safeComposedPreset(agent) === PRESET_ID,
      );
      if (live.length === 0) return;
      void enqueue(() => withPresetKey((key) => syncAgentsWithKey(live, key))).catch((error) => {
        shadowCtx.logger.warn(`flash-security-prompt: failed to attach live agents: ${String(error)}`);
      });
    });
  });
}
