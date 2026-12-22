# Open-source memory and context systems for AI agents, compared

This page compares open-source systems that keep an AI agent's memory, knowledge or files outside the context window: what each one stores, and under which license. Mirabase maintains the page and is one of the projects in the table. Licenses and descriptions were read in each project's repository on 2026-12-22.

| Project | License | What it stores | In its own words | Hosted option |
|---|---|---|---|---|
| [Mirabase](https://github.com/mirabase/mirabase) | Apache-2.0 | [Versioned files, an index over them, and memories](concepts.md) that cite the file version and sentence they came from | "An open-source context system for AI agents" | [Mirabase Cloud](https://mirabase.io), the same engine and API |
| [OpenViking](https://github.com/volcengine/OpenViking) | AGPL-3.0 for the server; Apache-2.0 for the SDKs, CLI and plugins | Resources, memories and skills in a [virtual filesystem](https://docs.openviking.ai/en/features/filesystem) under `viking://` | "Self-evolving Context Database for AI Agents" | By Volcengine and BytePlus |
| [Mem0](https://github.com/mem0ai/mem0) | Apache-2.0 | [Facts extracted from conversation messages](https://docs.mem0.ai/core-concepts/how-it-works) | "The Memory Layer for AI Agents" | Mem0 Platform |
| [Graphiti](https://github.com/getzep/graphiti), from Zep | Apache-2.0 | A knowledge graph built from episodes such as messages and text | "Build Real-Time Knowledge Graphs for AI Agents" | [Zep Cloud](https://help.getzep.com/v4/zep-vs-graphiti), a separate product; its documentation does not describe an open-source repository |
| [Letta](https://github.com/letta-ai/letta) | Apache-2.0 | A [git-backed directory of Markdown files](https://docs.letta.com/concepts/memfs) that the agent edits | "Platform for stateful agents" | Letta Cloud |
| [Cognee](https://github.com/topoteretes/cognee) | Apache-2.0 | [Datasets](https://docs.cognee.ai/), each with its own graph and vector store | "Cognee is the open-source agent memory SDK" | Cognee Cloud |
| [Hindsight](https://github.com/hindsightai/hindsight) | MIT | Facts, experiences, observations and mental models, kept in [memory banks](https://hindsight.ai/oss) | "Agent Memory That Learns" | Hindsight Cloud |
| [MemOS](https://github.com/MemTensor/MemOS) | Apache-2.0 | [Memories from conversations and from knowledge base files](https://memos-docs.openmem.net/) | "Self-evolving memory OS for LLM & AI Agents" | MemOS Cloud |
| [Basic Memory](https://github.com/basicmachines-co/basic-memory) | AGPL-3.0 | Markdown files that people and agents both read and write | "AI conversations that actually remember" | Basic Memory Cloud |

For most of these systems, [mirabase.io/compare](https://mirabase.io/compare) goes further: seven file and memory capabilities, each with a link to the vendor page the verdict rests on, and what "not documented" means there.

## Mirabase and OpenViking

Both keep an agent's context as files at paths, and OpenViking calls that a context database. They differ in what happens when a file changes and in the license of the server.

| | Mirabase | OpenViking |
|---|---|---|
| Files | Paths in a Space, over REST, MCP or a mounted branch | Paths under `viking://`, over HTTP, MCP, SDKs and the `ov` CLI |
| Versions | Every write is a version; compare any two and revert | A [snapshot](https://docs.openviking.ai/en/features/snapshots) is committed explicitly; it can be compared and restored |
| Memories | Extracted from files and conversations; each cites the source version and sentence, and is updated when the file changes | Extracted when a [session](https://docs.openviking.ai/en/features/memory-and-sessions) is committed; `memory_diff.json` records what that session added, changed or deleted |
| Permissions | A key, a role, and a read and a write folder for each agent | [Access lists](https://docs.openviking.ai/en/features/access-control) on shared resource directories, off by default; each user's memories are private to that user |
| Server license | Apache-2.0 | AGPL-3.0 |

## Which one fits which job

People rarely want a memory system for its own sake. They want one of these to stop happening, or to start.

### I switch between coding agents and explain the project every time

Put the plan, the decisions and the conventions in one Space and connect each agent to it. Claude Code, Codex, Cursor and other MCP clients read the same files and memories, and each version names the connection that wrote it. Start with the page for your client: [Claude Code](integrations/claude-code.md), [Codex](integrations/codex.md), [Cursor](integrations/cursor.md).

### Several agents edit the same files and overwrite each other

Mirabase refuses an edit that is based on an outdated version when the agent sends `If-Match`, and a Space owner can require it. An agent can also work on a branch, or hand its change in as a proposal that a person approves ([Several agents in one Space](api.md#several-agents-in-one-space)).

### I need to know where an answer came from

Each extracted memory cites the file version and the sentence behind it, an answer cites file versions, and the answer endpoint abstains when nothing stored supports a reply. When a source file changes, the memories taken from it are updated in the background ([Concepts](concepts.md)).

### My chat product should remember each user

Give every end user a Space of their own, addressed by your own user id, and send the conversations to it. Search, context and memories stay inside that Space. A forgotten memory can be restored for 30 days by default ([One Space per end user](concepts.md#one-space-per-end-user)).

## Moving from one of them

`@mirabase/migrate` reads the export files of Mem0, Zep and Graphiti, Letta, Hindsight, MemOS, Cognee and others from your disk, and prints what it would write before it writes anything ([formats and steps](../integrations/migrate/README.md)).

## Corrections

If your project is described wrongly here, or its documentation has changed, [open an issue](https://github.com/mirabase/mirabase/issues) with the link, and we will check the row again.
