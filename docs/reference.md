# Reference

The details behind the [README](../README.md): how the assistant answers, what each page does, the tools, the measurement rules and the security boundaries.

## How the assistant answers

A small model invents facts, so anything about this laptop is answered by code. A reply comes from one of three places, and it says which:

| Source | When | Who wrote it |
|---|---|---|
| A real check | Is it working, where are my models, which models fit, what did I measure, what changed, how do I reopen it | Code, from this laptop, just now |
| The lab's notes | Course AI rules, privacy, what small models are good for, the glossary, known errors | People, reviewed text |
| The model | Everything else, such as explaining a general idea | The model, and the reply warns it can be wrong |

Fixed patterns catch common wordings instantly. For other wordings about the lab, a model of 3B or more chooses a topic from a fixed list, and code still writes the answer. A student can press **Not what I asked** to send the question straight to the model. See `agent/telemetry_agent/answers.py`.

## Starting the lab on a Mac or Windows

There is one download for both systems: the ZIP holds the whole lab, with a start file for each at the top of the folder. The website's **start guide** (Home, then "Open the start guide") opens on the visitor's system, with a Mac / Windows switch if it guesses wrong. The Mac guide has five steps and the Windows guide six (it adds opening PowerShell to check Python, and installing Python if it's missing). Each step has a drawing of what the student should see and an "I see something else" button with the fixes for that step. Neither guide changes a security setting.

macOS blocks a double-click on the Mac launcher, because the lab isn't signed.

The guide has students type `bash` and a space in Terminal, drag in `Start Lab on Mac.command`, and press Return. Dragging works whatever the folder is called and wherever it is; a paste-in line for the usual Downloads location is offered as a shortcut. That file is five lines at the top of the folder and only opens the real launcher in `agent/`. Both ways start only the file that was already downloaded. On Windows there is one way in: students open PowerShell and paste the guide's line, `python "$HOME\Downloads\local-llm-telemetry-dashboard-main\local-llm-telemetry-dashboard-main\windows_set_up.py"` (Extract All puts the files one folder deeper), and press Enter. If the folder has another name or place, they type `python` and a space and drag `windows_set_up.py` into the window. Running a file with Python changes no security setting, so it works with Windows 11 Smart App Control on; there is no `.bat` launcher and no double-click step. Python 3.11+ from python.org must be installed. Never turn Smart App Control off to run the lab. Checked on a Windows 11 laptop with Smart App Control on (Nov 21, 2026): download, extract, setup, hardware check, first reply and benchmark all worked.

## The pages

The two versions have different menus, and a strip under the header says which one you're in.

| Website version | Lab version |
|---|---|
| **Home**: what your laptop can run, and the download | **Set up**: the guided steps for your first model |
| **Demo**: click through the lab with nothing installed | **Catalog**: the same catalog, with a button that sets things up |
| **Catalog**: every setup, model and app, with each command, cost and undo | **Use it**: talk to a model, and compare two |
| **Learn**: five hands-on tools, a glossary and how the agent works | **Measure**: guess, measure and read the charts on one page |
| **Results**: what real laptops measured | **My lab**: health check, receipt, help report and log |
| | **Learn**: the same tools |

Old links to Models, Apps and Predict & Run still work and open the new pages.

**The catalog** is generated from the action registry and `agent/skill/recipes.json` into `portal/catalog-data.js`, so the public page shows exactly the steps the lab would run. A future setup, such as a cloud database, would be listed the same way.

**Real results** come from anonymous results files that people chose to share, in `evaluation/measurements/`. The script validates each file, recomputes its numbers from the individual runs and writes `portal/measured-data.js`. The Home picker and the Catalog read from it. The lab never uploads anything: a student downloads their file and sends it. See [evaluation/measurements/README.md](../evaluation/measurements/README.md). So far the files are from one kind of laptop.

## How it works, hands-on

The Learn page has five small tools instead of a quiz: a memory slider that shows which models fit, a reply played at real recorded speeds, the five stops a question passes through, a real approval card with every part explained, and a cloud-or-local comparison with a decision helper. Each opens with a guess and then shows the answer. Nothing is scored or saved.

The ten-question quiz is off the site for now. Its questions stay in `evaluation/pilot-kit/quiz-and-key.md` for pilots, and its code stays in `portal/app.js`, hidden by the `quiz-off` class.

## The public demo

The public site has a **Demo** page: a visitor clicks through the lab with nothing installed. It shows the approval cards with their costs, a conversation, a two-model comparison and the "what changed" log with Undo. It's marked as a demo throughout.

- The cards are built by the lab's own registry, so their words, commands and costs can't drift from the product. `scripts/sync_portal_data.py` writes them to `portal/preview-data.js`, and the project check fails if that file is stale.
- Every reply and number was recorded from a real run on one laptop, including the wrong answers. They live in `agent/skill/preview_samples.json`. Re-record them with a running helper, and never edit one by hand.

## Use it, compare, recipes and health

- **Use it** is a real conversation with any model on the laptop, with starter prompts for each goal. It also lists what small models get wrong, reminds students to check their course's AI rules, and says how to come back tomorrow. Nothing typed there is saved.
- **Compare two models** asks both the same question, one at a time, with fixed settings and nothing else in memory. The student judges the answers, because a speed number can't.
- **Risk labels:** every card states its time, space, internet, password, money and undo. A card without all six can't be built, so a future cloud action has to state its cost.
- **Recipes** are reviewed lists of registered steps, ending in one check. They hold no commands, so a TA can write one without touching code. See [docs/recipes.md](recipes.md).
- **Health check** in My lab re-runs every check, changes nothing, and offers a repair card for what it can repair. **Help report** makes one page for a TA, with no typed words, replies, files, name or measurements. The student reads it first, and the lab never sends it.

## Apps, receipts and pilots

- **Apps** (lab mode): the same approval cards install Visual Studio Code or Obsidian through Homebrew on a Mac or winget on Windows. The command on the card is the command that runs, the install is logged in My lab with Undo, and without Homebrew or winget the step becomes a manual one from the app's official page. Only these two apps can be named; the assistant can propose them but never run them.
- **Receipt** (My lab): one Markdown page listing everything the lab added to the laptop, where it is, how much space it takes, and how to remove each item. Download it before deleting the lab folder.
- **Pilot kit**: `evaluation/pilot-kit/` has a 45-minute protocol, an observation sheet, a timing log and the frozen quiz with its key, so any teammate can run a pilot. A website test keeps the key identical to the site's quiz.

## What the assistant can do

| Custom tool | Bounded behavior |
| --- | --- |
| `check_hardware` | Read OS/architecture, CPU, total/available RAM, free disk, and account privilege status. |
| `check_install` | Check Python, runtime, loopback server, approved model inventory, and first response in order. |
| `recommend_model` | Compare an explicit allow-list against available memory, free disk, and the project's model budget. |
| `read_logs` | Match a short pasted, redacted error to causes, safe next steps, and the relevant concept. |
| `run_benchmark` | Run approved local inference with fixed prompts and record measurements and missing values. |

A deterministic router selects an obvious first tool; the local LLM can then choose tools and explain their output. Traces identify `router` versus `llm` choices. A skill folder contains the teaching playbook, model metadata, and error catalog. Tool arguments, runtime URLs, local helper requests, and final advice are validated separately. No LLM-selected shell command is executed.

The runtime endpoint must be literal loopback (or normalized `localhost`), without credentials, proxies, redirects, or arbitrary paths. The helper binds to `127.0.0.1`, validates Host and Origin, and requires a per-launch token for its APIs. Keep its token private. Local inference does not make copied text intrinsically anonymous: review exports and never enter credentials or private documents.

## Measurement and resource boundaries

The baseline is **Ollama**, one model at a time, 2,048 context tokens, temperature 0, at most128 output tokens, one excluded warm-up and three fixed prompt classes repeated three times. The export preserves runtime version, model digest, quantization, acceleration facts where available, timing sources, sampling methods, status, and quality flags.

- **TTFT proxy:** client request start to first nonempty response text, not an independently verified token boundary.
- **Decode TPS:** native output-token count divided by native decode duration. Stream chunks are never counted as tokens.
- **CPU:** attributable runtime process-tree CPU time, normalized by logical core count; GPU utilization is not measured. The Results record shows whether Ollama reported GPU offload for the running model, where available. This is an acceleration status, not a GPU utilization percentage.
- **RAM:** sampled process-tree peak RSS in MiB; shared pages can be double-counted and dedicated GPU memory is excluded.

Missing attribution or runtime timing remains `null`. Failed and partial attempts are retained, and the portal recomputes statistics from available non-error run values. Background work, caching, memory pressure, thermal state, and acceleration limit cross-device comparisons.

The provisional 10 GiB **project** budget covers this lab, its project Python environment, the runtime distribution, and the one selected model. A pre-existing base Python/Anaconda installation and unrelated Ollama models are reported or treated as prerequisites, not charged to this project's allowance. The helper still checks actual free disk (including a 2 GiB reserve), current available RAM, the selected model's runtime-reported size and digest, and complete project/runtime inventory before inference. Unknown/incomplete inventories produce a supported stop rather than a false budget pass. For a portable runtime set `RUNTIME_INSTALL_DIR` to its **whole distribution directory**, and set `OLLAMA_MODELS` to its actual model directory. The helper does not remove existing models or files. The model catalog contains estimates, not pinned release artifacts. llama.cpp remains an unsupported/stretch execution path until a trusted file manifest and native decode timing adapter are validated.

See [architecture](architecture.md), [measurement protocol](measurement-protocol.md), [export schema](schema-v1.json), [portal details](../portal/README.md), and [current verification evidence](validation.md).

## Tests and evaluation

```sh
python3 -m pip install -r agent/requirements.txt
```

From `agent/` run `python3 -m unittest discover -s tests -t . -v`. From the root:

```sh
python3 -m unittest discover -s evaluation/tests -v
python3 scripts/check_project.py
npm test
```

Node20+ is required only for front-end tests, not to use the portal. CI runs Python tests on Linux, macOS, and Windows with Python3.11/3.13, plus the portal's dependency-free data tests. OS CI is not evidence of a physical Windows model deployment.

[Evaluation instructions](../evaluation/README.md) include20 diagnosis candidates,15 adversarial prompts, guarded/unguarded text-only collection, blank independent-review sheets, and pilot/platform record templates. Pending judgments never count as passes. Historical demo scores in `agent/EVAL_RESULTS.md` are development history, not the new acceptance results. Independent human review, real Windows/macOS deployment, and novice learning outcomes remain separate requirements.

## Attribution and project status

The original agent demo and repository history are preserved. No client name, private scope document, participant data, model weights, or local runtime binaries are published here. Dependencies and model licenses remain with their respective authors. This repository does not grant additional model rights.

