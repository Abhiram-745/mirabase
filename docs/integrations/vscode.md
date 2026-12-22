# Give VS Code's agent mode memory across chats

VS Code's agent mode can use Mirabase as its memory: an MCP server that keeps files with their versions, searches them, and stores memories with their source. For Mirabase Cloud, [install the server in VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=mirabase&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.mirabase.io%2Fmcp%22%7D) with one click. VS Code asks you to sign in when the server starts.

## What you need

- A VS Code version with MCP servers in agent mode.
- A Mirabase Cloud account, or your own engine ([Quickstart](../quickstart.md)).

## Connect to Mirabase Cloud for one repository

Commit this as `.vscode/mcp.json`, and everyone who opens the repository can connect with their own sign-in:

```json
{
  "servers": {
    "mirabase": { "type": "http", "url": "https://api.mirabase.io/mcp" }
  }
}
```

VS Code uses `servers`, not `mcpServers`, and the entry needs `"type": "http"`. For all your projects, put the same entry in the file that the command "MCP: Open User Configuration" opens.

## Connect to your own engine

A self-hosted engine accepts API keys only. VS Code can ask for the key once and keep it as a secret, so the file stays free of keys:

```json
{
  "inputs": [
    { "type": "promptString", "id": "mirabase-api-key", "description": "Mirabase API key", "password": true }
  ],
  "servers": {
    "mirabase": {
      "type": "http",
      "url": "http://127.0.0.1:4010/mcp",
      "headers": { "Authorization": "Bearer ${input:mirabase-api-key}" }
    }
  }
}
```

Issue the key in the `mirabase` checkout with `./scripts/self-host.sh agent --starter --name vscode`. It is written to `~/.config/mirabase/agent-vscode.env`, readable only by you; paste the value of `AGENT_KEY` when VS Code asks.

## Check that it works

Start the server. VS Code asks you to sign in, or for the key, at that point. Then, in agent mode:

1. "Save this to Mirabase as /notes/testing.md: integration tests need the local database running."
2. In a new chat: "Look in Mirabase. What do our integration tests need?"

## Share the Space with another agent

Teammates on [Cursor](cursor.md), [Claude Code](claude-code.md) or [Codex](codex.md) connect to the same Space. Give each agent its own key or sign-in: you can then see who wrote each version and revoke one without stopping the others ([See and change what an agent reaches](../mcp.md#see-and-change-what-an-agent-reaches)).

## Common mistakes

- **Copying an `mcpServers` block from another client.** VS Code's file uses `servers`.
- **`${env:NAME}` in a header added by link.** VS Code's documentation does not say that it is expanded there. The input above is the documented way.
- **The short tool list with instructions for the full one.** After a sign-in, `/mcp` gives six tools (`mira_search`, `mira_save` and others). Use `/mcp/full` for the `mira.*` tools.

## Questions

**Is the key saved in the repository?** No. The file holds the input's name; VS Code stores what you type as a secret.

**Can I add the server from a terminal?** Yes, with the `code` command: `code --add-mcp '{"name":"mirabase","type":"http","url":"https://api.mirabase.io/mcp"}'`.

**Does it work without an account?** Yes, with your own engine. It is open source under Apache-2.0 and runs in Docker.

All the details: [MCP, all clients on this machine](../mcp.md#all-clients-on-this-machine).
