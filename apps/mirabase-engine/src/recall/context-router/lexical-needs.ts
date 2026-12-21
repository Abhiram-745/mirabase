import { lexicalQuery } from "@mirabase/lexical"

import { isStrongLexicalMatch, type CandidateRef } from "../recall-candidates.js"
import { MAX_TASK_CLAUSES } from "./task-clauses.js"
import { taskLexicalCoverage } from "./task-coverage.js"

/** All reads use the same authorized FTS branch. The callback records matched lexemes, never document text. */
type Read = (query: string, limit: number, matched: (id: string, terms: readonly string[]) => void) => Promise<readonly CandidateRef[]>

/** A short follow-up can contribute one lead per missing clause. The final candidate limit never increases. */
const LOOKUP_LIMIT = 4

/**
 * Many reports on one subject can take every lexical slot before packing sees a single hit for the other
 * subjects. Only search a missing clause if the first window was full. Never relax an explicit phrase.
 */
export async function lexicalCandidates(
  task: string, clauses: readonly string[], limit: number, read: Read, signal?: AbortSignal,
): Promise<readonly CandidateRef[]> {
  if (clauses.length < 2 || limit < 2 || lexicalQuery(task).phrased) return read(task, limit, () => {})
  const matches = new Map<string, readonly string[]>()
  const first = await read(task, limit, (id, terms) => matches.set(id, terms))
  const head = first[0]
  if (first.length < limit || head === undefined) return first
  signal?.throwIfAborted()

  const leads = await Promise.all(clauses.slice(0, MAX_TASK_CLAUSES).map(async (query) => {
    const { terms } = lexicalQuery(query, undefined, { dropStopwords: true })
    const covers = taskLexicalCoverage(query)
    const useful = (ref: CandidateRef, matched: readonly string[]) => ref.ftsMatch === true && (
      isStrongLexicalMatch({ phrase: false, terms, matched: terms.filter((term) => matched.includes(term)) }) || covers(matched))
    const present = first.find((ref) => useful(ref, matches.get(ref.chunkId) ?? []))
    if (present !== undefined) return present
    const extra = new Map<string, readonly string[]>()
    const refs = await read(query, Math.min(limit, LOOKUP_LIMIT), (id, words) => extra.set(id, words))
    return refs.find((ref) => useful(ref, extra.get(ref.chunkId) ?? []))
  }))
  signal?.throwIfAborted()
  const protectedIds = new Set([head.chunkId])
  // When a profile allows very few candidates, keep existing representatives before adding any new ones.
  const existing = new Set(first.map((ref) => ref.chunkId))
  for (const lead of leads) {
    if (lead !== undefined && existing.has(lead.chunkId)) protectedIds.add(lead.chunkId)
  }
  const additions: CandidateRef[] = []
  for (const lead of leads) {
    if (lead === undefined || protectedIds.has(lead.chunkId) || protectedIds.size >= limit) continue
    protectedIds.add(lead.chunkId)
    additions.push(lead)
  }
  if (additions.length === 0) return first
  // Release only tail positions. Preserve the best existing hit for every clause, even at the bottom.
  let room = limit - protectedIds.size
  const retained = first.filter((ref) => protectedIds.has(ref.chunkId) || room-- > 0)
  return [...retained, ...additions]
}
