# Memory you can trust

Waffle remembers decisions, owners, dates and budgets that people state in
chat, but only after the project manager says yes. Everything it keeps has
a source, anyone can ask what it knows, and the PM can correct or forget
any fact in one command. A test suite measures all of this on every change.

## How a fact gets into memory

1. Someone says it in a channel or DM Waffle can see: "Priya owns the
   launch deck", "we decided to ship without SSO", "go-live moved to Dec
   12", "budget is capped at $40k".
2. Waffle sends the PM a card in their DM. The card shows what it noticed,
   the quote, who said it, where, and a link to the message. If the
   statement changes something Waffle already remembers, the card says
   what it replaces.
3. The PM taps **Save to memory** or **Skip**. A saved fact keeps the quote
   and link, so answers that use it can cite it (receipts).

Waffle never saves its own words as facts. Questions, hedges ("maybe", "I
think"), proposals and promises are skipped. Promises go to the promise
keeper instead. Repeating a fact Waffle already has adds to its evidence
and doesn't raise a new card.

Detection uses fixed rules, with no model call, so it adds no cost per
message. It is deliberately narrow: it would rather miss a fact than file
a guess. `waffle memory eval` lists the phrasings it misses today.

## Commands

| Command | Who | What it does |
| --- | --- | --- |
| `@waffle what do you know about <topic>?` | anyone | Lists the facts this channel may see, each with its id, source and date |
| `/waffle memory [topic]` | anyone | Same list, plus suggestions still waiting for the PM |
| `/waffle save <id>` / `/waffle skip <id>` | PM | Answers a suggestion without the card |
| `/waffle correct <id> <what's true now>` | PM | Replaces a fact; the correction is recorded as its source |
| `/waffle forget <id>` | PM | Stops Waffle using a fact; it stays on file for the audit trail |
| `waffle memory reindex` | admin | Rebuilds the search index from the memory files |

The list follows each channel's project boundary. A project channel sees
its own project, plus facts about shared resources. A DM sees everything.

## Settings

In `config/memory.yaml`:

```yaml
capture:
  mode: propose          # propose (default) | auto | off
  agent: project_manager # whose memory store captured facts join
projects:                # binds channels to projects (also used by recall)
  alpha:
    channels: [C0ALPHA]
```

`auto` saves without asking but still records the source. A channel bound
to no project files its facts under `projects/unassigned`, which only DMs
and the CLI see.

### Search

```yaml
search:
  backend: auto     # auto (default) | fts5 | simple
```

Search uses a SQLite FTS5 index ranked with BM25, for both notes and saved
facts. It matches other forms of a word ("migrating" finds "migration",
"owner" finds "owns") and ranks titles, headings and subjects above passing
mentions. The index is only a cache of the Markdown notes and the saved-fact
stores (`retention/*.jsonl`): it
lives in `tmp/index/knowledge.sqlite` (or `runtime.paths.index`), outside
the memory folder, so Obsidian, git and cloud sync never copy it. That file
holds full note titles, headings and bodies, and the full record of every
live saved fact. Waffle makes the index directory
owner-only (mode 0700, and on Windows an ACL for the current user). Treat it
like the vault: agent scopes and project boundaries apply to search, not to
someone who can open the SQLite file, and a backup of `tmp/index/` is a
backup of the notes and saved facts. At start-up
Waffle re-reads only the files that changed. `waffle memory reindex`
rebuilds it from the files, and `waffle doctor` checks it matches them. If
this Python's SQLite has no FTS5, or the index cannot be opened or built
(for example, a locked database or a full disk), Waffle logs a warning and
uses the simple word index (`simple`), which you can also choose outright.
`waffle doctor` reports the fallback, at start-up or later. If one note's
index row cannot be refreshed, search leaves that note out until a retry
succeeds rather than answer from its old text. To switch back, run
`waffle memory reindex`, then restart Waffle and any running `waffle mcp`
server.

## Grounded outward messages

Any message Waffle proposes to send outside the team is checked against
what it was given: project memory, the request and this request's
findings. A number, date or name that appears in none of them is flagged
on the draft and on the approval card. This used to apply only to the
status-update draft. Set `draft_grounding_enforcement: block` in
`config/skills.yaml` to fail such drafts instead of flagging them.

## Measuring it

`waffle memory eval` runs a fixed set of cases with no model and no
network, and CI fails if any number drops below its floor. See
[docs/marketing/bench/MEMORY-RESULTS.md](marketing/bench/MEMORY-RESULTS.md)
for the current numbers.
