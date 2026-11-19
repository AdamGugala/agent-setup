---
name: retrieve-it-knowledge
description: Retrieve curated technical experience and educational synthesis from Obsidian when the question needs that knowledge. Use as a bounded preflight for a concrete historical uncertainty not resolved by available context or enabled project Keep. Do not use as mandatory continuity retrieval, for exact session lookup better served by a native reader or recall, for note editing, or for symptoms already explained by current evidence.
---

# Retrieve IT knowledge

Recover relevant decisions and experience directly from local Markdown files. Keep history distinct from present behavior; this is read-only retrieval, not note maintenance. Obsidian need not be running. Do not use Obsidian CLI, check application processes, or open windows for retrieval.

## 1. Decide whether project history can change the answer

**When:** answering a history question or considering a technical preflight.

1. Start from available context and sourced findings in an enabled project Keep. Use the vault when curated prior experience or educational synthesis can resolve a remaining concrete uncertainty, or when the human explicitly asks for Obsidian knowledge. For exact past words or actions, prefer original conversations: `rook-loop` recall for Claude/Codex and the native reader for OpenCode. Do not require a vault search for ordinary continuity or a narrow runtime symptom already explained by local evidence.
2. Write search queries in **Polish**, because the notes are in Polish. Keep proper names, including project, product, package and API names, unchanged. Use short Polish concepts and synonyms, not the whole request or a proposed solution.
3. Treat notes as evidence of earlier work, not a substitute for current code or research. For broader technical questions, continue with current primary sources after the preflight unless the user explicitly requests history only or restricts sources.

| Setting | Value |
| --- | --- |
| Vault | `IT knowledge` |
| Location | `/Users/adamgugala/GIT/_Edu/Obsidian/IT knowledge` |
| Note timezone | `Europe/Warsaw` |
| Project map | `Projects/*.md`; `project` identifies the slug |

**Done:** retrieval addresses a concrete historical uncertainty, or is skipped; Polish query terms preserve proper names.

## 2. Use local files or prepared historical context

**When:** prior knowledge is needed and available context is insufficient.

1. Use native Markdown under `/Users/adamgugala/GIT/_Edu/Obsidian/IT knowledge/`, either through the harness's file tools or adequate prepared excerpts. Skip `.obsidian/`. File access, not application state, determines availability.
2. Reuse sufficient prepared historical excerpts instead of rereading the same notes. Excerpts must retain source path, heading, note date, status and relevant text. A prepared context bundle may supply topic hits and project history; inspect those sections and request only missing context, not a second full retrieval.
3. For manual discovery, use file search or the existing read-only helper from `/Users/adamgugala/GIT/_Edu/Obsidian`:

```text
python3 .agents/skills/search-obsidian-vault/scripts/search_vault.py "krótki temat" --project "project-name-or-slug" --vault "IT knowledge" --pretty
```

   Omit `--project` if no project is established. Native file reads and searches are sufficient; the helper is optional.

4. If the files or needed excerpts are unavailable or access is denied, disclose the concrete gap. For an explicit vault request, ask for the missing path or readable excerpts only when needed to continue; for an automatic preflight, continue the main task with current sources. Do not bypass a permission denial, change access settings, install plugins, or ask the human to start Obsidian.

**Done:** readable local source sections or adequate prepared excerpts are available, or the file-access gap is disclosed without an application dependency.

## 3. Search the topic and project history independently

**When:** relevant prior knowledge is needed and local files or prepared context are available.

1. Prefer the user's project name, then an unambiguous current workspace, then an exact title or `project` frontmatter match in `Projects/*.md`. Discover hubs with file glob/search when needed. Do not infer a project from a feature or technology alone.
2. For a known project, start **both routes in the initial round**, independently:
   - **Topic:** two to four short Polish queries covering the mechanism, error, decision, and synonyms. Use bounded file-search snippets or `search_vault.py` results to discover paths.
   - **Project history:** read `Projects/<Project>.md`. Follow its work log, continuity, and open commitments, including the literal headings `Dziennik pracy` and `Ciągłość wiedzy`. Choose candidates by descriptions even without a matching query word.
3. Without a clear project, search the topic without a hub; do not ask for the project unless necessary. If search establishes the project, add its hub in the next round.
4. A first empty query does not end retrieval. Try the other short queries, then broaden once with Polish synonyms and relevant proper names. No hit is not proof of no knowledge.

**Done:** bounded topic queries and, for a known project, its independent history route have both been checked; an empty first query has not ended the search.

## 4. Read source notes rather than relying on snippets

**When:** topic hits or the project hub identify relevant candidates.

1. Treat the hub as a router, not sufficient proof. Read relevant linked daily sections and compare them with topic hits; a history-only candidate is equally valid.
2. For preflight, read at most **three source notes**, excluding the hub. Read relevant complete Markdown sections or equivalent prepared excerpts; snippets are discovery hints, not enough evidence for the answer.
3. Read frontmatter in the source file or its prepared metadata; retain date, project, status, source, and `source_threads` where present.
4. Follow outgoing wikilinks or backlinks found by file search/the helper at most one hop, only for continuation, cause, a changed decision, or an earlier source. A link alone is not a semantic relationship.
5. For current-state questions, start from recent relevant hub entries and open commitments, then verify daily notes. Do not automatically favor recency for historical questions.

**Done:** conclusions can point to source sections and metadata, within the preflight and link-depth limits.

## 5. Classify conclusions and resolve conflicting notes

**When:** synthesizing what the retrieved history actually supports.

1. Classify material conclusions: current decision, historical hypothesis, rejected direction, open commitment, unverified user report, AI inference, or unresolved conflict.
2. Resolve conflicting notes through chronology and evidence of change, not an arbitrary choice. Do not transplant an old solution into a new implementation automatically.
3. If bounded search and project history still give insufficient evidence, say so. Distinguish tool-confirmed facts, reported actions, and inference.

**Done:** the answer separates established history, reported actions, inference and unresolved evidence gaps.

## 6. Answer the history question or continue the main task

**When:** retrieval has produced enough evidence or reached its stated limits.

1. For a **standalone history question**, lead with the conclusion. Support important claims with note title/section, date/project/status, a short quote or faithful paraphrase, an absolute clickable path, and the conclusion's classification.
2. For a **technical preflight**, return at most three relevant experiences: where, what happened, why, and what was verified. Then continue the main research or implementation. Separate history, current evidence, and the recommendation for now.

**Done:** historical claims are sourced; a broader task continues with current evidence rather than ending at the notes.

## 7. Keep every retrieval operation read-only

**When:** choosing file tools or a search helper.

1. Use only read-only operations: list/glob, text search, Markdown/metadata/section reads, and the existing read-only `search_vault.py` helper. Reading prepared excerpts is also read-only retrieval, not permission to modify their source.
2. Never create, append, overwrite, move, rename or delete notes, change properties, build an index, install plugins or alter credentials, permissions or access setup. Note maintenance requires a separate explicit task and the appropriate writing workflow.

**Done:** only file-based reads or prepared excerpts were used; neither the vault nor its access setup was modified.
