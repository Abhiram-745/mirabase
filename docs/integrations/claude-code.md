# Give Claude Code memory that lasts across sessions

Claude Code starts each session with an empty context window. Connected to Mirabase, it reads your project's files, decisions and memories before a task and saves new ones for the next session. Run this command, then type `/mcp` in Claude Code, select `mirabase` and choose Authenticate:

```bash
claude mcp add --transport http --scope user mirabase https://api.mirabase.io/mcp
```

To save every conversation without asking for it, install the plugin instead.

## The plugin or the tools

| | Plugin ([mirabase/skills](https://github.com/mirabase/skills)) | Tools only |
|---|---|---|
| At session start | A hook puts the Space's memory file and recently changed files in front of the agent, marked as untrusted data | Nothing; the agent reads when it calls a tool |
| The conversation | A hook saves the text of the messages, with credentials masked before they leave the machine | Saved only when the agent saves it |
| Skills | Included | Not included |
| Credential | An API key, on Mirabase Cloud too | Sign-in on Mirabase Cloud, or an API key |
| Needs | Claude Code with the `/plugin` command, and Node.js 18 or newer on `PATH` | Claude Code |

Install one of the two. With both, tools can be listed twice.

## Connect to Mirabase Cloud

**Tools only:** the command above. You approve the connection in the Mirabase console and choose its Spaces and permissions. A sign-in at `/mcp` gives six tools (`mira_search`, `mira_save` and four more); use `https://api.mirabase.io/mcp/full` for every tool.

**Plugin:** create an API key for the agent in the [console](https://console.mirabase.io), export it as `AGENT_KEY`, then:

```bash
claude plugin marketplace add mirabase/skills
claude plugin install mirabase@mirabase
MIRABASE_API_KEY="$AGENT_KEY" claude
```

## Connect to your own engine

A self-hosted engine has no sign-in, so Claude Code sends the agent's own key. In the `mirabase` checkout, with the starter running:

```bash
./scripts/self-host.sh agent --starter     # issues a key limited to one Space
. ~/.config/mirabase/agent.env             # loads MIRABASE_API_URL and AGENT_KEY
claude mcp add --transport http --scope user mirabase "$MIRABASE_API_URL/mcp" \
  --header "Authorization: Bearer $AGENT_KEY"
```

For the plugin, leave out the last command and start Claude Code from that shell with `MIRABASE_API_KEY="$AGENT_KEY" claude`.

## Check that it works

`claude mcp list` shows `mirabase` as connected; `claude plugin list` shows the plugin. Then use two sessions:

1. "Save this to Mirabase as /notes/releases.md: releases go out on Thursdays."
2. In a new session: "Look in Mirabase. When do releases go out?"

## Share the Space with another agent

Connect [Codex](codex.md) or [Cursor](cursor.md) to the same Space with a key of its own, for example `./scripts/self-host.sh agent --starter --name codex`. Every file version records which connection wrote it, and an edit sent with `if_match` is refused if someone else changed the file first ([Several agents in one Space](../api.md#several-agents-in-one-space)).

## Common mistakes

- **No `--scope user`.** The server then exists only in the directory where you ran the command.
- **The root key in Claude Code.** It can do everything, including issuing keys. Use the agent's key.
- **The plugin with your own engine but no `MIRABASE_API_URL`.** The plugin then talks to Mirabase Cloud, which refuses your server's key.
- **A Space with content you have not read.** Start with `MIRABASE_RECALL=off`, so that content does not reach the agent at session start.

## Questions

**Where is my key stored?** With `claude mcp add --header`, in Claude Code's own configuration, `~/.claude.json`, on your machine. With sign-in there is no key.

**Can I turn off saving conversations?** Yes, start Claude Code with `MIRABASE_CAPTURE=off`.

**Do memories need a model?** Files, versions and search do not. On your own engine, extracting memories from conversations needs a language model: run `./scripts/setup-models.sh`. Mirabase Cloud includes one.

All the details: [MCP, Claude Code](../mcp.md#claude-code).
