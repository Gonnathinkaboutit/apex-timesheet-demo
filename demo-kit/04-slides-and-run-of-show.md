# Lunch & Learn: 3-Slide Outline & Live Demo Run-of-Show

**Theme:** *Killing Friday Timesheet Dread with AI & Computer Use*
**Audience:** Architecture, Engineering & Land Surveying staff + Principals / Accounting (Scott)
**Format:** 3 tight slides (~5 min) + 15 min live demo + 10 min open Q&A

---

## The 3-Slide Deck Outline

### Slide 1: Why Timesheets Are Actually Late (It's Not Typing Numbers)
- **Visual:** Left side: messy real life (field notes, calendar invites, Revit/Civil 3D tabs, site visits). Right side: rigid Ajera grid (Project → Phase → Activity → Notes Required → Certify).
- **3 Bullet Talking Points:**
  1. **Memory tax:** Reconstructing Tuesday afternoon at 4:45 PM on Friday.
  2. **Translation tax:** Mapping *"the clinic job"* or *"Riverfront topo"* to exact WBS codes and active phases.
  3. **Billing-note tax:** Turning raw field/engineering notes into clean, client-invoiceable descriptions.
- **Punchline:** *"People don't hate accounting—they hate doing 15 minutes of detective work at the end of a 45-hour week."*

### Slide 2: What Changed — AI Can Now Operate the Tools You Already Have
- **Visual:** Clean 3-tier progression diagram:
  1. **AI Assistant (Chat / Voice / Notes):** Turns messy human context into structured, invoice-ready time entries.
  2. **Legacy-Friendly Integration:** No modern ERP API? No problem—either export an **Ajera Time Import CSV** *or* let a **Computer-Use Agent** operate the browser UI directly.
  3. **Human-in-the-Loop Gate:** AI drafts, checks totals, flags `Work Hold` phases, and **always stops before "Click to Certify."**
- **Transition line:** *"Instead of talking about it for 20 more slides, let's watch it fill out a week in Deltek Ajera live."*

### Slide 3: Real-World Path (Show After the Live Demo!)
- **Two Practical Paths for an A&E + Surveying Firm:**
  - **Path 1 — Pilot Next Week (Zero ERP Risk):** Staff dump rough notes, voice memos, or calendar summaries into an approved AI tool → outputs a verified draft + **Ajera Time Import CSV** (or quick-entry checklist).
  - **Path 2 — Next Horizon (Browser / Computer-Use Automation):** AI agent fills Ajera directly and pauses for human review & certification.
- **Bonus Cultural Shift:** Replace *"Your timesheet is overdue!"* nagging emails with **assisted Friday 2 PM nudges** that pre-draft the week from calendar/notes and ask *"Does this look right?"*

---

## Live Demo Run-of-Show (~15 Minutes)

### Pre-Flight Checklist (5 Minutes Before People Walk In)
1. Start the local Ajera server:
   ```bash
   cd ajera-demo
   ./start-demo.sh 8080
   # (Or on Windows: python -m http.server 8080)
   ```
2. Open Chrome to `http://localhost:8080` at **100% zoom** (fits cleanly with zero horizontal scrolling on 1280px–1440px projectors!).
3. Verify current week (`Ending 12/20/2026`) is clean (`0.00 hrs`, `In Progress`). If not, click **Jordan Ellis, PE** (top-right) → **Clear Current Week Entries**.
4. Have your external computer-use tool ready in an adjacent window/tab, with the **Master Agent Prompt** from `demo-kit/02-text-chat-prompts.md` copied and ready.

---

### Live Beat 1: Loosely Structured Notes File (~5 min)
- **Setup:** Show `demo-kit/01b-mon-wed-notes.txt` briefly on screen. Point out the realistic chaos: casual nicknames (*"Oakridge clinic"*, *"Crestview yard"*), blunt remarks (*"fought with Civil 3D corridors and fixed Marcus's messy contour labels"*), and a question about Riverfront construction staking.
- **Action:** Feed the notes file to your external computer-use agent with the Master Agent Prompt.
- **Call out live while the audience watches:**
  - Watch it pick the exact Project / Phase / Activity in Ajera's dropdowns.
  - **Moment #1 (The Laugh):** Ajera pops the **`Notes Required`** modal—watch the AI rewrite the blunt Civil 3D / Marcus complaint into a clean client-ready billing note!
  - **Moment #2 (The Trust Moment):** When it tries Riverfront `04 - Construction Staking`, Ajera blocks it with **`Phase Status: Work Hold`**—and the AI doesn't hallucinate or force it; it flags it for you to follow up with Travis.

### Live Beat 2: Text Chat (~3 min)
- **Setup:** *"What if you don't keep a notes file—you just message an assistant at the end of Thursday?"*
- **Action:** Paste or type the Thursday prompt from `demo-kit/02-text-chat-prompts.md` (Crestview permitting + Harborview bridge CA in the pouring rain waiting for the GC + Admin billing review with Scott).
- **Call out live:** Notice Crestview `03 - Stormwater & Permitting` doesn't require notes (smooth fast entry), while Harborview CA does—and the AI cleans up *"waited half an hour for the GC to unlock the gate"* into professional field observation language!

### Live Beat 3: Voice Chat (~4 min)
- **Setup:** *"Now imagine a survey crew chief or project engineer heading back from a site visit on Friday."*
- **Action:** Use Voice input with **Script A** (Chained Friday wrap-up) from `demo-kit/03-voice-chat-scripts.md`—OR switch to **Travis Kowalski, PLS** (top-right menu) and run **Script B** (Land Surveying ramble with Boundary, ALTA, Topo, Construction Staking, and RTK rover calibration!).
- **Final Human-in-the-Loop Beat:**
  - The AI hits **Save**, reports total hours vs. 40.00 target, reminds you about the 1.5 hr `Work Hold` phase, and **stops before Submit**.
  - **You** review the grid, click **Submit**, check Ajera's **Click to Certify** box, and click **Accept & Submit**.
  - *(Optional finale for Scott!)* Click the top-left `≡` menu → **Reports > Timesheet Status Inquiry** to show Jordan Ellis flipped live from `In Progress` to `Submitted`!

---

## Q&A Cheat Sheet (For IT, Accounting & Principals)

| Likely Question | Crisp, Credible Answer |
| :--- | :--- |
| **"Are we giving an AI our Ajera password?"** | No—for a real rollout, you either run locally inside the employee's already-authenticated browser session (human-in-the-loop) OR use **Path 1**, where AI outputs an **Ajera Time Import CSV** (show top-right menu → *Export Ajera Time Import (.csv)*!) with zero direct login. |
| **"What about client confidentiality / data privacy?"** | Use enterprise/commercial AI plans with zero-data-retention agreements (no training on firm data), and keep project names/billing notes scoped to authorized staff—same policy as email or cloud docs. |
| **"What if the AI makes up hours?"** | The AI only translates *your* inputs (notes, calendar, voice) and flags gaps—it never certifies. That's why we enforce the **Review & Click to Certify** gate. |
| **"What does this cost to pilot?"** | Practically nothing to test Path 1 with 3–5 volunteers (1 architect, 1 engineer, 1 surveyor) for two weeks and measure Friday on-time submission rates. |
