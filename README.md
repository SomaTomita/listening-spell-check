# IELTS Listening — Spelling Practice

A local web app that drills the one IELTS skill that quietly costs points: **hearing a word and spelling it correctly**. After a short countdown a word is played **once**, you type it, and you are graded instantly. No account, no network — everything runs on your machine.

> _Personal project · work in progress · macOS only._

## Why I built this

- I kept losing easy marks to **spelling mistakes in IELTS Listening** — not to comprehension.
- Similar drills exist on YouTube, but they **move at the video's pace, not mine** — and you end up hand-writing every word you miss. I wanted to repeat on demand, go at my own pace, and let the app remember my mistakes.
- I couldn't find a single tool focused **only on IELTS Listening spelling** — so I built one.

## Key features

- 🎧 **Play once** — a 3‑2‑1 countdown, then the word is spoken a single time via local TTS (macOS `say`). No replays, just like the real test.
- 🧩 **Sentence mode (Section 1 & 4)** — a form‑completion dialogue or a lecture passage plays once; you type the blanked words in context, IELTS‑style.
- ⌨️ **Keyboard‑first** — `Enter` to grade, `⌘ + Enter` for the next word, `⌘ + R` to play.
- ✅ **Forgiving grading** — case, hyphen/space, and UK/US spelling (colour ↔ color) are normalized before matching.
- 🔁 **Targets your mistakes** — missed words are weighted to reappear; stats persist in `SQLite`.
- 📊 **Progress at a glance** — the home screen shows your streak, weekly count, and most-missed words.
- 🗣️ **Pick voice & volume** — switch between US / UK voices; preferences are saved in `localStorage`.
- 🌙 **Easy‑on‑the‑eyes dark UI** (MUI).

## Screenshots

|                                 Home                                  |                                   Practice                                    |
| :-------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
| <img src="assets/screenshots/home.png" alt="Home screen" width="380"> | <img src="assets/screenshots/practice.png" alt="Practice screen" width="380"> |
|               Streak, weekly count & most-missed words                |                     Voice, volume, and input in one view                      |

|                                   Countdown                                    |                                  Result — correct                                  |
| :----------------------------------------------------------------------------: | :--------------------------------------------------------------------------------: |
| <img src="assets/screenshots/countdown.png" alt="3-2-1 countdown" width="380"> | <img src="assets/screenshots/result-correct.png" alt="Correct answer" width="380"> |
|                            Played once after 3‑2‑1                             |                        Verdict + correct spelling, centered                        |

|                                   Result — incorrect                                   |                                         "Play once" guard                                         |
| :------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------: |
| <img src="assets/screenshots/result-incorrect.png" alt="Incorrect answer" width="380"> | <img src="assets/screenshots/guard.png" alt="Replay is blocked after the first play" width="380"> |
|                           Shows the right spelling to review                           |                             Replays are blocked after the first play                              |

|                                       Sentence mode (Section 1 & 4)                                        |                                             Sentence mode — result                                             |
| :---------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------: |
| <img src="assets/screenshots/sentence.png" alt="Sentence practice with inline blanks" width="380"> | <img src="assets/screenshots/sentence-result.png" alt="Sentence practice graded result" width="380"> |
|                       A passage plays once; type each blanked word in context                       |                          Per‑blank verdict with the correct spelling for misses                          |

## Tech stack

- **Frontend:** Vite + React + TypeScript, MUI (dark theme)
- **Backend:** Node.js + Express (local‑only API)
- **Speech:** `say` — macOS system voices
- **Storage:** `localStorage` for settings, `SQLite` (`better-sqlite3`) for stats
- **Data:** word list in `assets/words/words.json`

## Requirements

macOS (uses the `say` command) · Node 22 (pinned via `.nvmrc`).

## Documentation

Full requirements, data model, API reference, grading algorithm, and setup: **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)**.

## Word & sentence lists

The app needs a word list at `assets/words/words.json` to run. The sentence practice mode (IELTS Listening Section 1 & 4 style) reads passages from `assets/sentences/sentences.json`.

Both are **hand-curated, private assets** kept out of the repo: a set of **741 IELTS Listening words** and a set of **Section 1 / Section 4 fill-in-the-blank passages** distilled from a thorough study of real test patterns. Want a copy of either list? Email me: **umasotest27@gmail.com**.

## License

Released under the [MIT License](./LICENSE).

## Trademark notice

This project is not affiliated with IELTS® or its owners. IELTS is a registered trademark of its respective owners. This is an unofficial, open‑source tool intended for personal study.
