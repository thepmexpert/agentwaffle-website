# Trackers: Waffle reads the PM tools your team already uses

Waffle can read your team's tracker, so a status draft or a health check
answers from the same work items the team sees. It only reads. Creating or
changing a ticket still goes through the approval card.

## Spreadsheet trackers

Put the tracker in the Waffle folder (for example `trackers/roadmap.csv`,
or an `.xlsx` export) and list it in `config/trackers.yaml`:

```yaml
trackers:
  - name: roadmap
    type: spreadsheet
    path: trackers/roadmap.csv
    project: alpha      # optional: the project every row belongs to
```

Columns are found by header name, ignoring case and spaces:

| Field | Headers Waffle recognises |
|---|---|
| id | ID, Key, Issue key, Ticket, Ref |
| title | Title, Summary, Task, Name, Item, Subject |
| status | Status, State, Stage |
| owner | Owner, Assignee, Assigned to, Responsible, Lead |
| due | Due, Due date, Deadline, Target date, End date, Finish |
| project | Project, Project name, Workstream |
| link | Link, URL, Issue URL |

A `Project` column overrides `project:` row by row. A row with neither a
title nor an id is skipped. Waffle reads the first sheet of an XLSX file,
at most 5,000 rows and 10 MB per tracker. The path must stay inside the
Waffle folder; an entry that points outside it, or a type Waffle doesn't
support yet, turns trackers off and logs a warning until it is fixed.

## Microsoft Project plans

Waffle reads a Microsoft Project plan from its XML export (in Project:
File > Save As > XML). The binary `.mpp` format is closed, so Waffle asks
for the XML file instead of guessing at it.

```yaml
trackers:
  - name: launch-plan
    type: msproject
    path: trackers/launch.xml
    project: alpha
```

Every task that is not a summary row becomes an item: its ID, name,
assigned resources as the owner, finish date as the due date, and a status
from percent complete (Not started, In progress, Done).

## Jira Cloud

Waffle reads Jira through a local copy: a sync pulls the configured
projects into `trackers/.snapshots/<name>.json`, and searches read that
file. Waffle keeps answering when Jira is slow or offline, and every result
links to the ticket.

```yaml
trackers:
  - name: jira
    type: jira
    site: https://yourteam.atlassian.net
    projects: [ALP, BET]              # Jira project keys, or `jql:` instead
    project_map: {ALP: alpha, BET: beta}   # Jira key -> Waffle project
    # project: alpha                  # or one Waffle project for every issue

sync:
  every_minutes: 30                   # 0 turns the schedule off
  office_hours: "08:00-18:00"
  days: [mon, tue, wed, thu, fri]
  # timezone: Europe/London           # default: the machine's local time
```

With a `project_map`, every listed Jira project needs an entry unless
`project:` names a default for the rest. An issue from an unmapped project
(one a `jql:` pulls in) belongs to that default project; with no default, it
is hidden from every project's search. A tracker
with neither `project_map` nor `project` is visible to the whole
organisation.

Sign in with a Jira API token for an account that can read those projects
(Atlassian account settings > Security > API tokens). Put it in
`.env.local`, never in config:

```
JIRA_EMAIL=you@yourteam.com
JIRA_API_TOKEN=...
```

`email_env` and `token_env` name other variables, for a second site.

- **When it syncs.** The service syncs every 30 minutes during office hours,
  Monday to Friday, by default. `waffle trackers sync` syncs now, and
  `waffle trackers list` shows each tracker's item count and last sync.
  In the tray app, **Settings > Trackers** sets the interval, office hours,
  days and time zone, shows when each tracker last synced, and has a
  **Sync now** button. Saving there rewrites only the `sync:` block of
  `config/trackers.yaml`, so your trackers and comments stay as they are.
- **What it sends.** Only a search request (`/rest/api/3/search/jql`), only
  to the `https://` site, and never after a redirect. Waffle doesn't write
  to Jira.
- **When it fails.** The last good copy stays in place, and the reason
  (a wrong token, no access, a bad query) is logged and shown by
  `waffle trackers sync`. A failed sync waits for the next interval instead
  of retrying every minute.

## How skills use it

`tracker_search` is a read-only platform tool. A skill that lists it in
`tools_required` or `lookup_tools` can call it in a lookup round without an
approval. It takes `query`, and optionally `status`, `owner` and `limit`.

- **Scopes.** Tracker rows are project data: the skill needs the
  `projects` read scope. Without it the search returns nothing.
- **Project boundary.** In a channel bound to a project, Waffle returns
  only that project's rows and org-wide rows (no project), the same rule as
  memory recall.
- **Receipts.** Each result names its file and row
  (`trackers/roadmap.csv#row=4`), so the answer's receipt points at it.
- **Fresh reads.** The file is read on each search, so an edited
  spreadsheet is seen at once.

The project manager agent's status drafts and health reviews list
`tracker_search` as a lookup tool. A draft can cite a ticket by its key and
link, and because the lookup result is part of what the draft was grounded
on, the grounding check doesn't hold the draft for those citations.

## When the tracker and memory disagree

After each sync that refreshed something, Waffle compares the owners and
key dates it remembers (`projects/<project>.owner.*` and
`projects/<project>.date.*`) with the tracker items about the same thing.
When they disagree, the project manager gets a suggestion with two
buttons: **Update memory** and **Keep what I have**. A tracker never
changes memory by itself.

Spreadsheets and Project plans are compared on the same schedule. **Sync
now** in Settings and `waffle trackers sync` refresh the copies and then
ask the running Waffle to compare on its next tick, because that is the
process connected to Slack and Teams. Only a Waffle connected to Slack or
Teams compares, so a card is never raised where nobody can see it. If a tracker can't be read, the
comparison waits until every tracker can, so a ticket never looks like the
only match only because another tracker was unreadable.

- **Slack.** A Block Kit card in the PM's DM: "I remember" next to "The
  tracker says", the ticket, and an **Open ticket** button.
- **Teams.** An Adaptive Card in the approval conversation with the same
  facts, when a `teams:` identity holds the `project_manager_human` role.
  Only that person's answer counts.
- **Anywhere else.** The same suggestion as plain text, answered with
  `/waffle save <id>` or `/waffle skip <id>`.

The match is narrow on purpose. Every word of the remembered topic must be
in the ticket's title, the ticket must be in the same project (or in no
project), and exactly one ticket may match. "Sam" and "Sam Lee" count as
the same person. A Slack mention can't be compared with a tracker's display
name, so it is left alone, and dates are compared only when the tracker
gives an ISO date. A change you skipped isn't asked about again unless the
tracker changes once more. Decisions aren't compared, because tickets carry
owners, dates and status, not decisions.

Later: Composio as an optional connector, for more apps and for approved
writes. It would be its own PR.
