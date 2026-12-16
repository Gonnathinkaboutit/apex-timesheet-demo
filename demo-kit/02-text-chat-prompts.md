# Mode 2: Text Chat & External Computer-Use Agent Prompts

Use the **Master Agent Prompt** whenever you kick off your external computer-use tool (Claude Computer Use, Claude in Chrome, ChatGPT Agent, etc.) against the Apex Timesheet URL (`https://gonnathinkaboutit.github.io/apex-timesheet-demo/`).

---

## 1. Master Agent Prompt (Copy/Paste to Start Any Run)

> You are my timesheet assistant. Look at the Apex browser timesheet currently open on screen (`Period: 12/14/2026 – 12/20/2026`).
>
> **Your rules:**
> 1. Match any casual project nicknames from my notes, chat, or voice input to the exact **Project**, **Phase**, and **Activity** available in Apex's dropdowns.
> 2. Enter hours into the correct Mon–Fri day columns (decimal format like `3.50`) across both **Project Time** and **Overhead Time**.
> 3. Whenever a phase requires billing notes (or Apex opens the **Notes Required** dialog), rewrite my rough/blunt comments into **concise, professional, client-billable descriptions** (never copy complaints about coworkers, contractors, or software crashes verbatim!).
> 4. If Apex blocks a phase because it is **Work Hold** or **Closed**, do NOT guess or force it—dismiss the alert, finish the rest of the entries, and clearly flag that item to me at the end.
> 5. When finished, click **Save**, summarize what you entered (including total hours vs. 40.00 target and any edge cases/gaps), and **STOP before clicking Submit** so I can review and certify it myself.

---

## 2. Mode 1 Trigger (Loosely Structured Notes File)

Attach or paste `demo-kit/01a-full-week-notes.txt` (or `01b-mon-wed-notes.txt` if chaining all 3 modes) with:

> Here are my rough notes from this week. Please enter my time into Apex following the rules above. Clean up any blunt notes so they're invoice-ready, watch out for any phases on Work Hold, click Save when done, and stop before submitting.

---

## 3. Mode 2 Trigger (Live Text Chat — Chained Thursday Entry)

Use this after Mode 1 has populated Mon–Wed, or run standalone on a blank week:

> Let's add my Thursday (12/17) time to Apex:
> - 3 hours on Crestview Public Works Yard permitting and stormwater submittal (wrote the stormwater narrative)
> - 3.5 hours on Harborview Pedestrian Bridge CA — drove out in pouring rain, waited half an hour for the GC to unlock the gate, inspected north abutment rebar and anchor bolts before the concrete pour
> - 1.5 hours of General & Administrative — billing review with Scott and invoice prep
>
> Please enter Thursday, clean up the Harborview field note so it's professional for the Port's invoice, click Save, and tell me my running total for the week.

---

## 4. Alternate Mode 2 Prompt (Standalone Architecture Persona — Maya Chen, AIA)

*(Optional: Click top-right user menu → Switch Employee Session → **Maya Chen, AIA**, and Clear Current Week Entries)*

> Help me knock out my Monday and Tuesday in Apex:
> - Monday: 5 hours on Cascade Elementary Schematic Design (classroom wing floor plan options & code occupancy check), 2.5 hours on Oakridge Medical Clinic CDs (exterior elevation details & curtain wall callouts), and 0.5 hr general admin for Monday staff meeting.
> - Tuesday: 4 hours on Cascade Elementary Architectural BIM & Code Review (Revit model cleanup — honestly spent way too long fixing broken wall joins from last week), 3 hours on Oakridge Clinic DD... wait, actually put that on Oakridge CDs if DD is closed—door hardware schedule coordination—and 1 hour on the Westside Fire Station RFP graphics.
>
> Save when done and stop before Submit.
