# Waffle Mascot — Screen-Time Timing Audit

**Audit date:** 2026-08-09
**Auditor:** Storyteller
**Budget:** ≤ ~40s total, **never** in technical demos
**Method:** `ffprobe` on each final clip in
`assets/mascot/derivatives/course-cameos/`. Each clip is trimmed to its exact
named duration, so file duration == screen time.

---

## 1. Ledger (21 clips)

| Clip | Type | Duration (s) |
|---|---|:---:|
| M0.1-intro-3s | module intro | 3.0 |
| M0.2-transition-1s | lesson transition | 1.0 |
| M0.3-transition-1s | lesson transition | 1.0 |
| M0.4-exercise-2s | exercise prompt | 2.0 |
| M1.1-intro-2s | module intro | 2.0 |
| M1.2-transition-1s | lesson transition | 1.0 |
| M1.4-exercise-2s | exercise prompt | 2.0 |
| M2.1-intro-2s | module intro | 2.0 |
| M2.2-transition-1s | lesson transition | 1.0 |
| M2.3-exercise-2s | exercise prompt | 2.0 |
| M2.4-transition-1s | lesson transition | 1.0 |
| M2.5-exercise-2s | special cameo | 2.0 |
| M3.1-intro-2s | module intro | 2.0 |
| M3.3-transition-1s | lesson transition | 1.0 |
| M3.4-intro-2s | module intro | 2.0 |
| M4.1-intro-2s | module intro | 2.0 |
| M4.2-exercise-2s | exercise prompt | 2.0 |
| M4.3-transition-1s | lesson transition | 1.0 |
| M5.1-intro-2s | module intro | 2.0 |
| M5.2-finale-3s | finale | 3.0 |
| M5.3-closing-3s | closing | 3.0 |

**TOTAL = 38.0s** ✅ (≤ 40s budget, 2s headroom)

## 2. Lessons with NO mascot (by design)

- **M1.3** (Skills anatomy) — none
- **M3.2** (Approval gates) — none

## 3. Demo-exclusion check

The mascot appears **only** at module intros, lesson transitions, and exercise
prompts. It is **excluded** from all technical screen segments: install/worked-example/i
walkthroughs, screen captures, terminal shares, and code-shares. See the
integration guide §4 for the explicit no-go list.

## 4. How to re-verify

```bash
cd assets/mascot/derivatives/course-cameos
set -euo pipefail
shopt -s nullglob
files=( *.mp4 )
(( ${#files[@]} == 21 )) || {
  printf 'Expected 21 MP4 files; found %s\n' "${#files[@]}" >&2
  exit 1
}
total=0
for f in "${files[@]}"; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  total=$(python3 -c 'import sys; print(round(float(sys.argv[1]) + float(sys.argv[2]), 3))' "$total" "$d")
done
if [[ "$total" != "38.0" ]]; then
  printf 'Expected total 38.0s; got %ss\n' "$total" >&2
  exit 1
fi
echo "TOTAL=${total}s"
```
Expect `38.0`.

## 5. Per-lesson type bucket

- Module intros (`-intro`): 7 clips (M0.1, M1.1, M2.1, M3.1, M3.4, M4.1, M5.1) — 15s
- Lesson transitions (`-transition`): 7 clips — 7s
- Exercise prompts (`-exercise`): 4 clips (M0.4, M1.4, M2.3, M4.2) — 8s
- Special (`M2.5-exercise`): 2s
- Finale (`M5.2-finale`): 3s
- Closing (`M5.3-closing`): 3s
- **Total intro+transition+exercise+special+finale+closing = 38s**

Consistency: every clip is Waffle's earnest, practical voice delivering exactly
**one** reminder — no floating/branded filler.