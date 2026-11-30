/**
 * four-modes Host half.
 *
 * Adds a `/mode` slash command that switches this session's agent preset
 * (standard / ptc / minimal / cordis) between turns without reopening the
 * session. The official `agentPresets.select` refuses once a conversation has
 * started (`agent-preset/locked`); this command calls `agentPresets.recompose`
 * directly, which rebinds the agent's scope and re-emits the tool catalog, then
 * records the selection in the session log exactly as `select` does.
 */

const ALIASES = Object.freeze({
  standard: 'standard',
  ptc: 'ptc', code: 'ptc', programmatic: 'ptc',
  minimal: 'minimal',
  cordis: 'cordis', creator: 'cordis', creative: 'cordis',
});

export const inject = ['commands', 'agentPresets', 'agents'];

export function apply(ctx) {
  ctx.effect(() => ctx.commands.register({
    name: 'mode',
    description: 'Switch this session\'s agent mode: standard, ptc, minimal, cordis.',
    input: { hint: 'standard | ptc | minimal | cordis' },
    handler: async ({ agent, rawInput }) => {
      const wanted = rawInput.trim().toLowerCase();
      const presetId = ALIASES[wanted];
      if (presetId === undefined) {
        return { kind: 'error', text: `Unknown mode "${wanted}". Use standard, ptc (code), minimal, cordis (creator).` };
      }
      const boundary = ctx.agents.turnBoundaryOf(agent.session);
      if (boundary.openTurnStartSeq !== null) {
        return { kind: 'error', text: 'Cannot switch mode while a turn is running.' };
      }
      try {
        const preset = await ctx.agentPresets.recompose(agent.ctx, presetId);
        agent.session.append('agent-preset/selected', { agentPreset: preset.id });
        return { kind: 'success', text: `Switched to ${preset.id} mode.` };
      } catch (error) {
        const message = error && error.message ? error.message : String(error);
        return { kind: 'error', text: `Cannot switch mode: ${message}` };
      }
    },
  }), 'four-modes: /mode command');
}
