# dsh-four-switch-modes

Switch a DeepSeek Harness session's agent mode **mid-conversation**, without starting a new session.

DeepSeek Harness's built-in agent preset picker only works before the first turn; once the conversation starts, the official `select` refuses with `agent-preset/locked`. This plugin exposes the four built-in presets from a **composer chip** and a **`/mode` slash command**, switching between turns by calling `agentPresets.recompose` directly and recording an `agent-preset/selected` event.

## The four modes

| Mode | id | alias | What it is |
|---|---|---|---|
| Standard | `standard` | — | The everyday default: full coding toolset — file editing, shell, web search, planning, goals, subagents, workflows. |
| PTC | `ptc` | `code` | Standard plus programmatic tool calling: write a program to do repetitive batch work in one run. |
| Minimal | `minimal` | — | Only a shell and a file editor; for benchmarking a model's raw capability. |
| Creator | `cordis` | `creator` | Standard plus runtime inspection and plugin authoring — the agent can build and install its own plugins. |

## Usage

- Click the **mode chip** in the composer tool row and pick a mode, or
- type `/mode <name>`, for example `/mode cordis` or `/mode creator`.

The switch applies from the next turn. It writes an `agent-preset/selected` event so the session log stays honest.

## Install

From npm:

```sh
dsh plugin --profile <profile> add dsh-four-switch-modes
```

From GitHub:

```sh
dsh plugin --profile <profile> add github:<your-username>/dsh-four-switch-modes
```

From a local checkout / tarball:

```sh
dsh plugin --profile <profile> add ./dsh-four-switch-modes
dsh plugin --profile <profile> add ./dsh-four-switch-modes-1.1.0.tgz
```

Requires DeepSeek Harness `>= 0.2.0` (verified against `0.2.2-rc.5`).

## Notes

- Switches are applied between turns; switching while a turn is running is rejected (`Cannot switch mode while a turn is running.`).
- Disabling the plugin removes the chip and the `/mode` command.

## License

MIT
