# Deltek Ajera Browser Timesheet — Interactive Training & AI Demo Sandbox

A self-contained, client-side mockup of the Deltek Ajera browser timesheet interface tailored for an **Architecture, Engineering & Land Surveying** firm (*Summit Design & Survey Group*). Designed to be operated by external computer-use and browser AI agents (**Claude**, **Gemini**, **ChatGPT**) with zero backend dependencies.

> **Note:** All company, employee, client, and project data in this repository is 100% fictional. All edits are stored locally in your browser's `localStorage`.

---

## Live Persona & Instant Reset URLs (GitHub Pages)

Once GitHub Pages is enabled, append these query parameters to your Pages URL to jump directly to a persona with a clean `0.00 hr` current week (the `reset=1` parameter is automatically removed from the address bar after loading so refreshing won't wipe your work):

| Persona | Role / Discipline | Clean Reset URL Suffix |
| :--- | :--- | :--- |
| **Jordan Ellis, PE** | Senior Project Engineer (Civil / Structural / Multi-Discipline) | `?user=jordan&reset=1` |
| **Maya Chen, AIA** | Project Architect (Architecture) | `?user=maya&reset=1` |
| **Travis Kowalski, PLS** | Survey Manager (Geomatics & Land Surveying) | `?user=travis&reset=1` |
| **All Personas** | Factory reset all three personas | `?reset=all` |

You can also switch personas or reset the current persona's week anytime via the top-right user menu inside the app.

---

## Included Demo Kit (`/demo-kit`)

- [`01a-full-week-notes.txt`](demo-kit/01a-full-week-notes.txt) — Full-week rough Friday notes file (Mode 1: Notes File → Ajera)
- [`01b-mon-wed-notes.txt`](demo-kit/01b-mon-wed-notes.txt) — Mon–Wed rough notes (if chaining all 3 modes onto one 40-hour week)
- [`02-text-chat-prompts.md`](demo-kit/02-text-chat-prompts.md) — Master Agent Prompt + Text Chat demo prompts (Mode 2)
- [`03-voice-chat-scripts.md`](demo-kit/03-voice-chat-scripts.md) — Spoken scripts for Friday wrap-up & Land Surveying field ramble (Mode 3)
- [`04-slides-and-run-of-show.md`](demo-kit/04-slides-and-run-of-show.md) — 3-slide outline, 15-minute live run-of-show, and IT/Accounting Q&A cheat sheet

---

## Local Usage (Optional)

```bash
./start-demo.sh 8080
# or on Windows:
python -m http.server 8080
```
