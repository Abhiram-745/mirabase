# Give Windsurf persistent memory over MCP

Windsurf's Cascade can keep what it learns about a project in Mirabase and read it back in a later session, or let another agent read it. For Mirabase Cloud, run the installer, then select Authenticate next to `mirabase` in Cascade's list of MCP servers:

```bash
npx @mirabase/mcp install --auth oauth --hosts windsurf --yes
```

## What you need

- Windsurf with Cascade, and Node.js 22 or newer for `npx`.
- A Mirabase Cloud account, or your own engine ([Quickstart](../quickstart.md)).

## Connect to Mirabase Cloud by hand

In Cascade, choose "Open MCP config file". It opens `~/.codeium/windsurf/mcp_config.json`, or `~/.config/devin/mcp_config.json` in current builds. Merge this entry and refresh the server list:

```json
{
  "mcpServers": {
    "mirabase": { "serverUrl": "https://api.mirabase.io/mcp" }
  }
}
```

Windsurf reads the address from `serverUrl`. An entry copied from Cursor has `url` instead and must be changed. When you authenticate, the Mirabase console asks which Spaces and permissions Windsurf gets.

## Connect to your own engine

A self-hosted engine has no sign-in, so Windsurf sends the agent's key. The entry names a variable, and Windsurf fills it in from its own environment:

```bash
./scripts/self-host.sh agent --starter --name windsurf    # in the mirabase checkout
. ~/.config/mirabase/agent-windsurf.env                   # loads AGENT_KEY; start Windsurf from this shell
```

```json
{
  "mcpServers": {
    "mirabase": {
      "serverUrl": "http://127.0.0.1:4010/mcp",
      "headers": { "Authorization": "Bearer ${env:AGENT_KEY}" }
    }
  }
}
```

## Check that it works

Cascade lists `mirabase` with its tools after a refresh. Then use two conversations:

1. "Save this to Mirabase as /notes/deploy.md: staging deploys from the release branch."
2. In a new conversation: "Look in Mirabase. Which branch does staging deploy from?"

## Share the Space with another agent

Connect [Claude Code](claude-code.md), [Codex](codex.md) or [Cursor](cursor.md) to the same Space, each with its own key or sign-in. A note Cascade saves is a file with a version history, so the next agent sees the current text, can compare it with the previous version, and sees which connection wrote it.

## Common mistakes

- **Windsurf started from the Dock or the Start menu.** It does not see the variables your shell exports, so the header is empty and the server answers `401`. Start it from the shell where you loaded the key.
- **`url` instead of `serverUrl`.** The entry then has no address Windsurf reads.
- **No refresh.** Cascade shows a new server after you refresh its list.
- **Expecting automatic saving.** No Mirabase hook runs in Windsurf; Cascade saves when you ask it to.

## Questions

**Which tools does Cascade get?** After a sign-in at `/mcp`, six: search, read, save, forget, list Spaces and history. `/mcp/full` gives every tool. With an API key, `/mcp` already lists every tool the key may call.

**Can I keep Windsurf to one project's files?** Yes. Select only that Space when you approve the sign-in, or issue the key with `--space ext:<repository>`.

**How do I disconnect it?** Revoke its connection or its key in the console. Its next request is refused with `401`, and the other agents keep working.

All the details: [MCP, connect a client](../mcp.md#connect-a-client).
