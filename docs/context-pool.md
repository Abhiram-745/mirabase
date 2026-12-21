# Give an agent a handoff from several Spaces

A release lead has fourteen regional reports. They all give the launch date. A separate operations Space
holds the approval owner and the alert threshold. The owner changed after the first handoff. Can a new
session get all three decisions, with their current sources, in 500 tokens?

Mirabase uses the Spaces you select as a **context pool**. Each request compiles a pack for one task from
the material the caller can read. The same project can supply different evidence to a release coordinator
and an operations agent. You can keep documents in their original Spaces.

## Run the handoff

Use a local checkout with Node.js 24, pnpm and the [starter prerequisites](self-hosting.md#what-you-need).
The example uses the source build because the 0.11.8 image predates the changes to multi-part retrieval.
Use sample data on loopback. No chat model or provider key is required.

```bash
pnpm install --frozen-lockfile
pnpm --filter @mirabase/sdk build
MIRABASE_IMAGE=mirabase-engine:local docker compose -f compose.quickstart.yml up -d --build --wait
eval "$(docker compose -f compose.quickstart.yml exec -T engine node dist/starter/main.js env)"
node examples/context-pool.mjs
```

The [script](../examples/context-pool.mjs) creates two new sample Spaces per run, leaves the files there
for inspection and prints both IDs. It changes the approval owner from Dana to Rina with an `If-Match`
precondition, waits for indexing, then opens a new SDK client with the same local credentials.

| Evidence to check | Where to verify it |
| --- | --- |
| Monday | A report under `/regions/` in the release Space |
| Rina | `/oncall.md` in operations, at the version returned by the update |
| 840 errors per hour | `/paging.md` in operations, at the version returned by the write |

The script checks all three facts against the rendered prompt, citation IDs and version IDs. It then asks
the same question with only the release Space in scope. The date remains, while the approval owner and
threshold are absent. Treat those two as unknown for that request.

The starter `env` command loads a root key. Use it only in the setup shell. Give each real agent a
[dedicated scoped key](mcp.md#give-the-agent-its-own-key). Selecting Spaces narrows one request.
A key's permissions bound what the agent can request at all.

## Use it in an application

```ts
const pack = await mb.context(
  "What is the Quokka regional deployment launch date? Who owns rollback approval? What is the paging threshold?",
  { spaces: [release.id, ops.id], tier: "fast", render: "compact", budget_tokens: 500 },
);
```

1. Send `pack.rendered.text` as reference material. Budget separately for instructions, the user question and tools.
2. Resolve a citation like `[c2]` against `pack.items` in **this response**. Keep its `space_id`, `entry_id` and
   `version_id` alongside the answer. Citation numbers can change between requests.
3. For an edit that matters, compare `version_id` with the write receipt. A `pending_index` passage comes
   from the fresh text buffer. Indexing and memory extraction can finish at different times.
   [Check the processing state](api.md).
4. An absent passage can reflect scope, ranking or budget. If a decision depends on it, request that
   question separately or read the specific source. Avoid filling a missing fact from an older conversation.

The [compiler](architecture.md#the-context-compiler) can try a second pack with evidence for
other parts of the task when several passages cover the same question. Short budgets can still omit evidence. With the
optional planner on `deep`, `explain.plan.coverage` reports gaps after the first pack and how many
acquired supporting material in the delivered items. It estimates topical support. It cannot judge whether
a passage entails a proposed answer.

## Reproduce the checks

The [integration test](../apps/mirabase-engine/src/developer-api/context-pool.test.ts) uses PostgreSQL,
the HTTP routes, a restricted key, a test vector index and a deterministic reranker. It exercises all
three tiers, a saturated lexical search, narrower scope and three Chinese notes before indexing.
Run it from the repository root with Docker and the workspace dependencies installed.

```bash
pnpm test:stack:up
pnpm --filter @mirabase/engine test src/developer-api/context-pool.test.ts
pnpm test:stack:down
```

For a separate retrieval experiment, the [evaluation script](../scripts/quality/context-pool-eval.mjs)
contains eight English and Chinese tasks with three expected facts each. Run it with the local SDK and
starter from above. Seeding creates eight additional sample Spaces. Run the second command again on the
same database to compare compatible builds without changing file versions.

```bash
node scripts/quality/context-pool-eval.mjs seed > /tmp/mirabase-sample.json
node scripts/quality/context-pool-eval.mjs run /tmp/mirabase-sample.json > /tmp/mirabase-packs.jsonl
```

Each line records a `fast` request at 500 or 1,000 tokens, the complete rendered text, cited versions,
token count and elapsed SDK time. A fact must appear in the prompt and in an item tied to an expected
source version, with the item's citation in the prompt. The sample tests one failure mode, many reports
about one part of a task crowding out the others. It uses literal matches on synthetic data, calls no
answering model and measures no answer accuracy. For a broader evaluation, use the
[measurement protocol](measuring.md).

Stop the starter with `docker compose -f compose.quickstart.yml down`. This retains the sample files.
