# Waffle Mascot Integration Guide — Video Editor

**Owner:** Storyteller
**Applies to:** Waffle-OS Paid Course (22 current lesson videos; M2.5 deferred as coming soon)
**Source of truth:** [TPMAAAA-1299 → course-outline](/TPMAAAA/issues/TPMAAAA-1299#document-course-outline)

This guide tells the video editor exactly where, when, and for how long Waffle
(the mascot) appears in the course, and precisely how to use the pre-rendered
cameo clips. It enforces the locked timing rules so the mascot is a light,
personality-driven presence — never a distraction, never inside a screen demo.

---

## 1. The Rules (LOCKED — do not change)

| Rule | Value |
|---|---|
| Module intros | 2–3s cameo |
| Lesson transitions | 1s blink cameo |
| Exercise prompts | 2s nudge |
| In technical demos | **NEVER** (install walkthroughs, worked examples, screen captures) |
| Total mascot screen time | **≤ ~40s** across the entire course |

About the mascot:

- **Name:** Waffle — a tiny, boxy, cheerful grid-patterned AI-deputy.
- **Personality:** earnest, practical, **one good reminder at a time**. Never
  mocking, never floaty.
- **Voice/energy:** `motion2d` — a grounded bob/sway with a talk pulse and
  blink. Keep the accessory/hat usage to its approved role signals only.

---

## 2. Source Files & Where They Live

All cameo clips are pre-rendered and trimmed to their exact target duration.

| Path | Contents |
|---|---|
| `assets/mascot/master/Waffle-os-Mascot.png` | Canonical character (immutable source) |
| `assets/mascot/layers/` | Separated parts (arms, legs, eyes, mouth) for rigs |
| `assets/mascot/hats/` | Role hats (`pm`, `scrum-master`, `dev`, `qa`, `none`) |
| `assets/mascot/derivatives/course-cameos/` | **21 final cameo clips** (one per timing point) |
| `docs/marketing/waffle-mascot-timing-audit.md` | The audited screen-time ledger |

Each clip is named `<module>.<lesson>-<timing>-<Ns>.mp4`, where `<Ns>` is the
exact seconds of screen time. The clips include the character's one-line
"reminder" spoken in its own voice. **Drop the clip in as-is; do not re-time
it.**

---

## 3. The 21 Cameo Placements (exact cut sheet)

"Placement point" tells the editor where in the lesson the clip belongs.
"Duration" is already baked into the file.

| Clip file | Lesson | Placement | Duration |
|---|---|:---|:---:|
| `M0.1-intro-3s.mp4` | M0.1 What Waffle-OS is | Module intro (top of lesson, before roadmap) | 3s |
| `M0.2-transition-1s.mp4` | M0.2 Install in <10 min | Transition into the install step | 1s |
| `M0.3-transition-1s.mp4` | M0.3 Connect your channel | Transition to the exercise/first door | 1s |
| `M0.4-exercise-2s.mp4` | M0.4 First win: charter in 5 min | Exercise prompt ("first plate out of the kitchen") | 2s |
| `M1.1-intro-2s.mp4` | M1.1 Two-tier model | Module intro | 2s |
| `M1.2-transition-1s.mp4` | M1.2 21-skills library | Lesson transition | 1s |
| `M1.4-exercise-2s.mp4` | M1.4 How memory works | Exercise prompt ("Waffle remembers") | 2s |
| `M2.1-intro-2s.mp4` | M2.1 Project Manager pack | Module intro | 2s |
| `M2.2-transition-1s.mp4` | M2.2 Delivery Manager pack | Lesson transition | 1s |
| `M2.3-exercise-2s.mp4` | M2.3 HR Professional pack | Exercise prompt | 2s |
| `M2.4-transition-1s.mp4` | M2.4 Founder Assistant packs | Lesson transition | 1s |
| `M2.5-exercise-2s.mp4` | M2.5 Scrum Master (coming soon) | Special cameo ("sous-chef is training") | 2s |
| `M3.1-intro-2s.mp4` | M3.1 RulesEngine | Module intro | 2s |
| `M3.3-transition-1s.mp4` | M3.3 Watchers & schedulers | Lesson transition | 1s |
| `M3.4-intro-2s.mp4` | M3.4 EventBus audit trails | Module intro ("proof for compliance, automatically") | 2s |
| `M4.1-intro-2s.mp4` | M4.1 Portable Agent Pack | Module intro | 2s |
| `M4.2-exercise-2s.mp4` | M4.2 Write your first custom skill | Exercise prompt ("your skill, your name") | 2s |
| `M4.3-transition-1s.mp4` | M4.3 Integrations | Lesson transition + polish cameo | 1s |
| `M5.1-intro-2s.mp4` | M5.1 Measuring impact | Module intro | 2s |
| `M5.2-finale-3s.mp4` | M5.2 Capstone | Finale cameo ("Showtime") | 3s |
| `M5.3-closing-3s.mp4` | M5.3 Where to go next | Closing cameo ("Your deputy is ready. Onward.") | 3s |

---

## 4. Where Waffle MUST NOT appear

Do **not** place any cameo clip, overlay, or character drawing into these lesson
segments:

- Any **install / wizard walkthrough** (M0.2) screen capture
- Any **worked example** (e.g. M2.1 chartered project run-through) screen capture
- Any **screen-capture / code-share** moment in M3.2 (approval gate), M4.2
  (custom skill), or any live terminal/screen recording
- **M1.3** (Skills anatomy) and **M3.2** (Approval gates) have **no mascot at
  all** — leave them out entirely.

Rationale: the mascot breaks flow during a screen-capture instruction and
distracts from the toolwork. It earns screentime by *linking* to the human
moments (intros, transitions, exercises) — not by talking over the machine.

---

## 5. Commodity & Reproduction Notes

- Cameos render locally via `waffle-say` (motion2d engine, no API key) from
  the [waffle-say](https://github.com/thepmexpert/waffle-say) repo — see
  [docs/waffle-say.md](../waffle-say.md). The `[say]` extra is **not** in
  waffle-os; install only inside a waffle-say checkout:
  ```bash
  git clone https://github.com/thepmexpert/waffle-say.git ../waffle-say
  cd ../waffle-say && pip install -e ".[say]"
  waffle-say --script "Proof for compliance, automatically." \
    --out ../waffle-os/assets/mascot/derivatives/course-cameos/M3.4-intro-2s.mp4
  ```
- Each clip is trimmed to its exact final duration with ffmpeg `-t <N>`.
- Do **not** re-trim, re-time, speed up, or slow down the clips. If a clip is
  missing or corrupt, re-render from the master and re-run the trim command,
  then confirm the total ledger still sums to ≤40s.