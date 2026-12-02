# Informal usability findings: first-time, non-technical users

Three people who had never run a local model tried the lab on their own laptops. Two rarely use a terminal; the third is a target user from the team itself. These were informal sessions, not pilots under `pilot-kit/`: no quiz, no timer and no consent form, so they are not rows in `templates/pilot-record.csv` and are not evidence of learning. They are reported here because they show where the lab loses a true beginner. Participants are aliased U1 to U3; no names or personal data are recorded.

| Alias | Profile | Date | What they reached |
| --- | --- | --- | --- |
| U1 | Adult, little computer experience, macOS | late Nov 2026 | Set up and Use it; tried the assistant. Needed help to start. |
| U2 | Adult, did not know what Python was | Nov 30, 2026 | Clicked every coloured button; could not get from the website to the chat without help. |
| U3 | Graduate student (AI Systems Management), new to local LLMs, reads a little code; a member of Team 14 | Dec 2, 2026 | Walked through the website, the hardware question and the download and start steps. |

U3 is the target user named in our scope: a student curious about local LLMs who has to learn from the beginning. Because U3 is on the team and knows the project's goals, her session is a self-review, not an independent test; treat it as a design critique from a target user.

## What happened

1. **Starting the lab on a Mac.** U1 did not know what `bash` was. "Open Terminal, type bash and a space, drag in the file" is three unfamiliar actions in one instruction.
2. **Website or lab?** U1 could not tell whether the lab had opened. The public `.github.io` page and the local Lab page look almost the same, so she did not notice that it was working. The yellow and green strips under the menu were not enough.
3. **Why Ollama?** U1 did not know whether she had to install Ollama, or why, and asked the operator. On the Use it page she still did not understand why it had to be downloaded.
4. **The assistant guessed the time.** U1 asked "What time is it in Utah?" The assistant, which runs offline and has no clock or internet tool, answered "2pm" instead of saying it could not know. This is the model answering in its own words (the `none` route in `agent/telemetry_agent/agent.py`), where no rule or guardrail checks for questions that need live data.
5. **No sense of being finished.** U1 used only Set up and Use it. She did not know what the other tabs were for, so she could not tell whether she was done.
6. **Python and coloured buttons.** U2 did not know what Python was, clicked every coloured button, and needed help to reach the page where you type prompts.

7. **What is this site for?** (U3) The home page says "Run AI on your laptop", but U3 could not tell what the site does, or how that relates to a telemetry dashboard for local models. The purpose (learn, then set up, then measure) is not stated up front.
8. **Does the memory answer skip the test?** (U3) When asked how much memory her laptop has, U3 did not know what choosing an answer would do: would it skip the hardware check and go straight to downloading a model?
9. **Only Qwen is visible.** (U3) The plan was that, even without installing anything, the dashboard would let a student compare model families such as Llama, Mistral, Gemma and Phi. U3 mainly saw Qwen. The catalog file (`agent/skill/models.json`) lists nine models across all five families, but the measured results cover only Qwen 2.5 and Llama 3.2, so Gemma, Phi and Mistral have nothing to show.
10. **The ZIP feels less trustworthy than a one-click installer.** (U3) Downloading a whole ZIP, opening it, and being told to run a file in Terminal felt riskier ("more like a scam") than a normal one-click download. Without some code knowledge she would not know what had been downloaded, and "a normal person would never run this in Terminal."
11. **Unclear copy on the home page.** (U3) "Your questions stay on your computer. You see every step before it happens." left her asking which questions, and what will happen. The sentence should name the subject: the questions you ask your local model stay on your computer, and every install step is shown to you before it runs.
12. **No picture of how models behave before testing.** (U3) U3 wanted to see, before installing anything, what different models do to a laptop: memory used in GiB and as a share of the laptop's RAM, CPU and GPU use, and speed. The public site shows almost none of this up front; most numbers appear only after you run Measure yourself. She expected a dashboard built from the team's own measured sessions, clearly labelled as other people's laptops. For a project called a telemetry dashboard, this is the view she expected to see first.

## What they asked for

- U2, in her words: one big **Download** button, then the usual "Allow changes to your device?" prompt, then a **"Finished. Open?"** button that goes straight to the chat.
- U3: say in one sentence what the site is for; show every model family we list, even before installing; a comparison dashboard from our measured sessions before any download; and replace the ZIP-plus-Terminal start with something a non-technical person would trust.
- U1's operator suggested the Use it tab could become the main interface to the model, closer to a chat app (for example, attaching a file).

## Findings and proposed fixes

| # | Finding | Severity | Proposed fix | Effort |
| --- | --- | --- | --- | --- |
| F1 | Mac start needs Terminal and `bash` | High | Short term: in the start guide, show the exact keystrokes with a screenshot of each (Cmd+Space, type Terminal, Return; type `bash` and one space; drag; Return) and say what "bash" is in one line. Longer term: a signed, notarized app or installer so a double-click works (signing is about $99 a year, already on our next steps). | Guide: small. Signed app: large |
| F2 | Can't tell Lab from Website | High | Make the Lab version unmistakable: a full-width green banner with "Connected to your laptop ✓", a different page title and favicon, and a one-time "The lab is running" confirmation on first open. Make the Website version say "This is the public website. The lab is not running." | Small |
| F3 | Unclear whether and why Ollama is needed | High | Before the install card, one sentence: "Ollama is the free app that runs AI models on your laptop. The lab needs it once." Show "Ollama: installed ✓ / not yet" on Set up and Use it. | Small |
| F4 | Assistant invents live facts (time, weather, news) | High | Add a rule before the model: questions about the current time, date, weather, news or prices get a fixed reply that the lab runs offline and cannot check live information, with "Decided by: rule". Add these prompts to the red-team and diagnosis cases. | Small |
| F5 | No sense of progress or "done" | Medium | A progress tracker across the 7 stages (or a checklist on My lab) with a clear end state: "You ran a model on your laptop. Optional next: Measure, Compare." Label optional tabs as optional. | Medium |
| F6 | Python is an unknown prerequisite (U2) | Medium | Check for Python and explain it in plain words before asking for it; on Windows, link to the Microsoft Store install. Longer term, a bundled installer removes the step. | Medium |
| F7 | The path to the chat is not obvious | Medium | After setup, one primary "Start chatting" button that opens Use it. Keep one primary-coloured button per screen so coloured buttons stop competing. | Small |
| F8 | Users want one-click install plus chat | Note | Conflicts with the project's goal of teaching each step, but the two can coexist: a "Just set it up for me" path that runs the same approval cards in sequence with one approval, followed by "Show me what just happened". Pull request #3 (downloadable apps) is the natural home. | Large |
| F9 | Use it as a fuller chat app (file attach) | Note | Out of scope for Thursday. Roadmap candidate. | Large |
| F10 | Purpose of the site unclear (U3) | High | Lead the home page with one sentence of purpose, for example "Local AI Lab teaches you to run a small AI model on your own laptop, then measures what it costs your hardware," followed by three steps: Learn → Set up → Measure. Name the project consistently (Local AI Lab vs. telemetry dashboard). | Small |
| F11 | Memory question: unclear consequence (U3) | Medium | Say what the choice does before it is made: "This only picks a starting suggestion. Nothing is downloaded until you approve a card." Offer "Check my laptop for me" as the recommended option. | Small |
| F12 | Only Qwen visible; other families missing (U3) | Medium | Show all nine catalog models on Catalog and Results, with size, memory and licence, and mark the ones without measurements as "not measured yet" instead of hiding them. Measure at least one Gemma, Phi and Mistral model next. | Small (display), Medium (measure) |
| F13 | ZIP + Terminal start feels untrustworthy (U3, also F1, F6) | High | Explain on the download page exactly what is in the ZIP, what the start file does, and that it can be read before running; show a "what will change on your laptop" list. Longer term, a signed installer (see F1, F8). | Small (copy), Large (installer) |
| F14 | Vague privacy and step copy (U3) | Medium | Rewrite to name the subject: "The questions you ask your local model never leave your laptop. Every install step is shown to you, with its cost, before it runs." Review other home-page lines for the same problem. | Small |
| F15 | No model-comparison visual before installing (U3) | High | Add a public "What to expect" dashboard built from `evaluation/measurements/`: for each measured model, tokens per second, peak memory in GiB and as a percentage of that laptop's RAM, CPU use, and the laptop it ran on, labelled "measured on team laptops; yours will differ". The data already exists. GPU use is out of scope today, so the chart should say "not measured" rather than leave it blank. | Medium |

## For the presentation

- Report these as "early informal sessions with three first-time users", not as pilot results, and do not give quiz scores or completion rates from them.
- They support an honest answer to "Did students actually learn?": beginners could reach a working chat, but setup still needs help for people who have never used a terminal, and these are the fixes.
- Per the Thursday rule (bug fixes only), F4 is a fix that fits before the demo, and the copy changes in F10, F11 and F14 are text-only edits the team could agree to make. Everything else goes in What's next.

## Fixed on Dec 2, 2026

| # | What changed |
| --- | --- |
| F1 (partly) | The Mac start step explains Terminal and `bash` in plain words and leads with copy, paste, Return. Dragging the file is the fallback. A signed app is still on What's next. |
| F2 | The lab's bar is solid green and says "The lab is running on this laptop"; the website's bar says "You're on the public website". Browser tab titles say which one you're on. |
| F3 | Home explains Ollama as the free app that runs the models, installed once. |
| F4 | The assistant answers time and date questions from the laptop's own clock and says it can't check anything live (weather, news, prices). No switch turns this off. Tests in `agent/tests/test_answers.py`. |
| F5 (partly) | After the first reply, Set up says setup is finished and that Measure, Catalog and My lab are optional. |
| F10, F14 | Home says what the site is for, who it's for, and exactly what stays private, with a three-step path. |
| F11 | The memory question says it only suggests a model and downloads nothing. |
| F12 | The Catalog lists all nine models from five families before the ready-made setups. |
| F13 (copy) | The download says what is in the ZIP, that nothing installs when it downloads, and why it starts from Terminal or PowerShell. |
| F15 | Home shows a card per measured model: speed, peak memory in GiB and as a share of the laptop's RAM, CPU, and GPU marked "not measured", with unmeasured models listed. CPU was added to `measured-data.js` by `scripts/sync_portal_data.py`. |
| F12, F15 (data) | U3 measured `gemma2:2b`, `phi3.5` and `mistral:7b` on an Apple M4, 16 GB, so all five families now have a measured session in `evaluation/measurements/`. |
| New bug | Measuring `phi3.5` exposed that Ollama lists it as `phi3.5:latest`, so the lab never saw it as installed. The model list and inventory now use the catalog's bare name. Tests in `agent/tests/test_tools.py`. |
