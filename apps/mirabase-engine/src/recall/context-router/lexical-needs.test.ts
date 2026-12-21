import { expect, test } from "vitest"

import { lexicalCandidates } from "./lexical-needs.js"

const launch = "regional launch date"
const owner = "rollback approval owner"
const alert = "paging threshold"
const clauses = [launch, owner, alert]
const task = clauses.join("? ")

type Match = readonly [id: string, words: string]

function fixture(first: readonly Match[], extra: Readonly<Record<string, readonly Match[]>> = {}) {
  const reads: [string, number][] = []
  const read: Parameters<typeof lexicalCandidates>[3] = async (query, limit, matched) => {
    reads.push([query, limit])
    const rows = reads.length === 1 ? first : extra[query] ?? []
    return rows.slice(0, limit).map(([chunkId, words]) => {
      matched(chunkId, words.split(" "))
      return { chunkId, entryId: chunkId, ftsMatch: true, score: 0.7 }
    })
  }
  return { read, reads }
}

test("recover a missing clause without evicting another clause's only lead at the tail", async () => {
  const { read, reads } = fixture([["top", launch], ["again", launch], ["last", owner]], { [alert]: [["irrelevant", "paging"], ["page", alert]] })
  const found = await lexicalCandidates(task, clauses, 3, read)
  expect(reads).toEqual([[task, 3], [alert, 3]])
  expect(found.map((ref) => ref.chunkId)).toEqual(["top", "last", "page"])
})

test("a shared supplementary hit enters once and follow-up reads stay small", async () => {
  const first = Array.from({ length: 12 }, (_, i): Match => [String(i), launch])
  const { read, reads } = fixture(first, { [owner]: [["both", owner]], [alert]: [["both", alert]] })
  const found = await lexicalCandidates(task, clauses, first.length, read)
  expect(reads).toEqual([[task, 12], [owner, 4], [alert, 4]])
  expect(found).toHaveLength(12)
  expect(found.filter((ref) => ref.chunkId === "both")).toHaveLength(1)
  expect(found[0]?.score).toBe(0.7)
})

test("no supplementary read for a quoted constraint, a single request, an open window or complete coverage", async () => {
  for (const [query, parts, limit] of [
    ['"regional launch" rollback approval owner?', clauses, 2],
    [task, [launch], 2],
    [task, clauses, 4],
    [task, clauses, 3],
  ] as const) {
    const { read, reads } = fixture([["a", launch], ["b", owner], ["c", alert]])
    await lexicalCandidates(query, parts, limit, read)
    expect(reads).toEqual([[query, limit]])
  }
})

test("cancellation after the whole-task read starts no follow-up lookup", async () => {
  const { read, reads } = fixture([["one", launch], ["two", launch]])
  const controller = new AbortController()
  const result = lexicalCandidates(task, clauses, 2, read, controller.signal)
  controller.abort()
  await expect(result).rejects.toMatchObject({ name: "AbortError" })
  expect(reads).toEqual([[task, 2]])
})

test("a tight candidate cap keeps the only lead for a later clause", async () => {
  const { read } = fixture([["top", launch], ["last", alert]], { [owner]: [["owner", owner]] })
  const found = await lexicalCandidates(task, clauses, 2, read)
  expect(found.map((ref) => ref.chunkId)).toEqual(["top", "last"])
})
