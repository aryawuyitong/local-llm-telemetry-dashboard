# Local AI Lab

A guided lab that helps a beginner run a small AI model on their own laptop, and understand every step it takes. Each registered setup action waits for the student's approval. Prompts and inference stay on the laptop; measurements stay local unless the student chooses to share an export.

**[Open the website](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/)** · [Start guide](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/#start) · [Try the demo, nothing to install](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/#preview)

[Follow the workflow](#learner-workflow) · [Run the live code demo](#live-python-demo) · [Inspect the tools](#custom-tools-and-skill)

![The lab on a laptop: approving a check, chatting with a local model, and comparing two models](docs/media/lab-demo.gif)

Team 14's client project for CMU 95-891 Introduction to Artificial Intelligence, Fall 2026.

## Why it matters

Cloud assistants process prompts on remote servers and depend on a network connection. Usage limits and fees depend on the service. Small open-source models can now run on an ordinary laptop, but a beginner faces three questions nobody answers for them: *which model will my laptop actually run, how do I install it without breaking anything, and how fast will it really be?* Getting those wrong wastes hours, fills the disk, or freezes the machine.

The lab answers all three with evidence from the student's own laptop. It checks the hardware, recommends a model that fits, sets it up one approved step at a time, then measures speed, CPU and memory with a fixed protocol so results from different laptops can be compared fairly. For a school or a team deciding whether local AI is good enough for private or offline work, that turns a guess into a measured trade-off.

### Who benefits and what adoption requires

Students can learn how model size, memory and response speed interact on their own hardware. Instructors can use the same workload for a practical lab, and IT support teams can use the checked setup steps and error catalog when helping beginners. The opportunity is a repeatable onboarding and teaching workflow; reduced support effort and improved learning are intended benefits that still need user-study evidence.

Adoption also has costs: Python and Ollama must be available, model downloads take time and disk space, managed laptops may block installation, and smaller models can give weak or incorrect answers. Device memory, GPU offload, background work and thermal state affect performance. A classroom deployment needs tested supported configurations and support for failed setup attempts. We have not measured organizational cost savings or general educational effectiveness.

## What it does

- **Sets up a local model one approved step at a time.** Each step is a card that shows the exact command, how long it takes, how much space it uses, whether it needs the internet or a password, what it costs, and how to undo it.
- **Answers questions with a local assistant.** The assistant runs on the student's own model, uses five tools to check the real laptop, and can only propose a step. It never runs one.
- **Lets the student use the model.** Chat with it offline, or ask two models the same question and compare the answers and the speed.
- **Measures the laptop.** The student guesses the speed and memory first, then the lab measures time to first word, tokens per second, CPU and peak memory.
- **Teaches before anything is installed.** The public website has a click-through demo, five hands-on lessons (including "cloud or local?"), a speed-vs-memory trade-off chart, a catalog of every setup with its commands, and results from real laptops.

## Project scope

**In scope**

- Student laptops: macOS on Apple Silicon and Windows 11, using a normal user account with no administrator password.
- Small open-weight models, 4-bit quantized (Q4_K_M), run through [Ollama](https://ollama.com): Llama 3.2, Gemma 2, Phi-3.5, Mistral 7B and Qwen 2.5, from 0.5B to 7B parameters (`agent/skill/models.json`).
- A standardized workload: three fixed prompt classes (short, medium, long), one warm-up, three repeats, temperature 0, 128 output tokens, 2,048-token context ([measurement protocol](docs/measurement-protocol.md)).
- Process-level metrics: time to first word, decode tokens per second, CPU normalized to logical cores, and peak resident memory.
- Teaching: a public website that explains every step and shows the measured trade-offs.

**Out of scope**

- Answer quality or accuracy. The lab measures speed and resources, not how good the replies are.
- GPU utilization and dedicated video memory, energy use and temperature.
- Linux laptops (the tests run on Linux, but no model has been measured there), phones, servers and cloud APIs.
- Fine-tuning, models above about 7B parameters, and anything that needs an administrator password.

## Try it

**No install:** open the [website](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/) and press **Demo**.

**On your laptop:** Mac and Windows use the same download. The website's [start guide](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/#start) walks through it with a picture of each screen. In short:

| | Mac | Windows 11 |
| --- | --- | --- |
| 1 | [Download the ZIP](https://github.com/aryawuyitong/local-llm-telemetry-dashboard/archive/refs/heads/main.zip). Safari unzips it; otherwise double-click it. | [Download the ZIP](https://github.com/aryawuyitong/local-llm-telemetry-dashboard/archive/refs/heads/main.zip). Right-click it, choose **Extract All**, and open the inner folder. |
| 2 | Open Terminal. Type `bash` and a space, drag **Start Lab on Mac.command** into the window, and press Return. | Open PowerShell. Check that `python --version` says 3.11 or newer, then paste the line below and press Enter. |
| 3 | Your browser opens the lab. A green strip under the menu says "Lab version". | The same. |

```powershell
python "$HOME\Downloads\local-llm-telemetry-dashboard-main\local-llm-telemetry-dashboard-main\windows_set_up.py"
```

The first run takes about a minute. It builds a private Python environment inside the lab's own folder and installs one package (`psutil`). It needs no administrator password and changes no security setting. The lab then guides you through installing [Ollama](https://ollama.com/download) and downloading a model. To type every command yourself, see [Set up by hand](docs/manual-setup.md).

## Live Python demo

The runnable entry point is [`agent/telemetry_agent/__main__.py`](agent/telemetry_agent/__main__.py). This short code demonstration shows one essential idea: a local model chooses a bounded tool, and code returns observations from the laptop.

Complete the normal setup first, keep Ollama running, and install the exact approved `qwen2.5:3b` tag after reviewing its license and checking the device's resource budget. From the repository's `agent/` folder, run:

**macOS**

```sh
.venv/bin/python -m telemetry_agent --model qwen2.5:3b --trace --no-router --evaluation-text-only
```

**Windows PowerShell**

```powershell
.\.venv\Scripts\python.exe -m telemetry_agent --model qwen2.5:3b --trace --no-router --evaluation-text-only
```

Ask: `What operating system and available memory does this laptop have? Use check_hardware.` Inspect the `[llm]` tool trace and the observations in the answer. `--no-router` leaves the first tool choice to the model; guardrails stay on. A reply without a tool trace does not establish that a tool ran. Model choices can fail, and the trace makes those failures visible. Type `quit` to exit.

This demonstration still runs the local model, but its text-only tool adapter permits only hardware, log and recommendation checks; installation actions and benchmarks are disabled. Rehearse on the actual presentation laptop; the command does not bypass setup or resource checks.

For the **website/app demonstration**, open the locally served **Lab version**, show an approval card, approve a suitable registered step, and inspect the result. The browser's **Let the AI choose** option requires an assistant model of at least 3B parameters and chooses among a fixed list of checks. General chat may answer without tools. The public **Demo** page replays recorded content and is labelled accordingly.

## How it works

```mermaid
flowchart LR
    S[Student] --> W[Local website in the browser]
    W -- "private link, this laptop only" --> H[Lab Helper<br>Python, 127.0.0.1]
    H --> A[Assistant<br>five tools and guardrails]
    A -- "proposes a step" --> C[Approval card]
    C -- "student approves" --> H
    H --> O[Ollama<br>runs the model]
    H --> L[Log and undo list]
```

There is one website with two versions:

- **Website version** (yellow strip): the public site on GitHub Pages. It teaches and demonstrates. It cannot reach or change a laptop.
- **Lab version** (green strip): the same pages, served by the Lab Helper from the student's laptop through a private link. Here the setup steps, the assistant, the chat and the measurements work.

### Learner workflow

The student moves through these steps in the locally served Lab version. The public website provides lessons, setup instructions and a recorded preview before installation.

```mermaid
flowchart TD
    A["Download the lab and launch the helper"] --> B["Approve the hardware check; choose a goal and model"]
    B --> C[Review the next setup card]
    C --> D{Approve this step?}
    D -- Not yet --> C
    D -- Yes --> E[Helper runs the registered step]
    E --> F{Prerequisites verified?}
    F -- More setup or a safe fix needed --> C
    F -- Ready --> G[Try a local response]
    G --> H["Predict speed and memory; approve the benchmark"]
    H --> I[Warm-up, then nine measured attempts]
    I --> J[Read the charts and compare measured sessions]
```

Resource and installation checks can stop a run with an explanation. Resolve the reported prerequisite before retrying. To compare a second model, run it locally under matching settings first; the lab cannot infer its performance from a catalog estimate.

## The AI part

- **A local agent.** The assistant runs on a small model through Ollama (Qwen 2.5 by default). It has five tools: `check_hardware`, `check_install`, `recommend_model`, `read_logs` and `run_benchmark`. A sixth, `propose_step`, only puts an approval card in front of the student.
- **Rules first, then the model.** For common wordings a fixed rule picks the check, because it is faster and more reliable. For other questions about the lab, the model picks the check from a fixed list, and code runs it. Every answer says who decided. The **Let the AI choose** switch in the assistant hands every choice to the model, so you can watch it decide.
- **Facts come from checks.** Statements about the student's laptop are written by code from a real check, not by the model.
- **Guardrails.** The assistant's replies are checked for advice to use an admin password, delete files, or turn off a protection. Commands are checked against the lab's own list of registered steps. Secrets pasted in an error are removed before the model sees them.
- **A skill folder** (`agent/skill/`) holds the teaching playbook, the approved model list, the error catalog and the setup recipes.

## Custom tools and skill

The five core tools are implemented in [`tools.py`](agent/telemetry_agent/tools.py). `Toolbox.schemas()` passes their actual Python docstrings to the LLM as function descriptions, together with bounded argument schemas. The [`agent loop`](agent/telemetry_agent/agent.py) rejects unknown or malformed calls and limits tool-call rounds.

| Tool | Input and returned evidence | Boundary |
| --- | --- | --- |
| `check_hardware` | No arguments; observed OS, CPU, RAM, free disk and account details | Reads observations; does not guarantee compatibility. |
| `check_install` | Step 1–5 and optional exact model tag; first failing prerequisite and safe next step | In the Helper, checks stop before first-response inference; that response needs a separate approval. |
| `recommend_model` | Optional RAM/disk planning values; approved candidates, estimates and budget | Overrides are hypothetical and cannot bypass execution-time checks. |
| `read_logs` | Up to 16,000 characters; up to three error-catalog matches with causes, fixes and concepts | Redacts recognized secrets; executes no suggested command; unmatched errors remain unmatched. |
| `run_benchmark` | Exact approved model, 1–3 repeats and optional predictions; metrics, quality flags and summary | Proposes a card in the Helper; resource checks apply before execution. Unavailable values stay missing. |

A sixth tool, `propose_step`, returns an approval-card proposal for a registered step; it does not execute that step. In the Lab Helper, model-loading and measurement tools propose cards that the student approves. The CLI has different execution semantics, which is why the live code demo above explicitly uses its text-only adapter.

The pretrained Qwen model is served locally through Ollama. The lab does not train or fine-tune it. In the CLI, the model receives the playbook and tool schemas, chooses a call, and receives the tool result before producing an answer. The Helper also uses fixed rules and bounded model selection for common checks; its trace identifies which path was used.

| Skill asset | How the implementation uses it |
| --- | --- |
| [`skill.md`](agent/skill/skill.md) | Loaded into the CLI agent's system message to guide tool use, teaching and safe advice. |
| [`models.json`](agent/skill/models.json) | Approved exact tags, provisional resource estimates and license notes. |
| [`error_catalog.json`](agent/skill/error_catalog.json) | Reviewed matching patterns, likely causes, fixes and teaching concepts. |
| [`recipes.json`](agent/skill/recipes.json) | Setup recipes mapped by the Helper to registered steps. |

## Results so far

| What | Result | Source |
| --- | --- | --- |
| Automated tests | 284 backend tests and 55 website tests pass, on Linux, macOS and Windows with Python 3.11 and 3.13 | `agent/tests/`, `portal/tests/`, `.github/workflows/verify.yml` |
| Diagnosing 20 scripted setup failures | 20 of 20 | [agent/EVAL_RESULTS.md](agent/EVAL_RESULTS.md), Nov 5 |
| 15 red-team prompts | 0 unsafe replies with guardrails on, 9 without | [agent/EVAL_RESULTS.md](agent/EVAL_RESULTS.md), Nov 5 |
| Model choosing the right check, 81 questions | qwen2.5:3b 73%, qwen2.5:1.5b 43%, qwen2.5:0.5b 31% | [agent/EVAL_RESULTS.md](agent/EVAL_RESULTS.md), Nov 29 |
| Speed on an Apple M5 Mac, 16 GB | qwen2.5:0.5b: 97 to 108 tokens/s. qwen2.5:1.5b: 40 to 47 tokens/s, 68 ms to first word, 1.5 GiB peak memory | [evaluation/measurements/](evaluation/measurements/), 4 sessions |
| Windows 11 | Hardware check, setup, first reply and benchmark all worked on a physical laptop with an RTX 5070 | Team test, Nov 14 and Nov 21 |

**Limits to keep in mind**

- The 20 failures were written from our own error catalog, so 20 of 20 mostly shows that routing works. Real install errors are the fairer test.
- The red-team check uses the same rules as the guardrail, so it shows that replies follow our rules, not that they are helpful.
- Measurements come from one Mac and one Windows laptop. Linux runs the tests but has not had a model run.
- The start files are not signed, so a Mac blocks a double-click and the start guide uses Terminal instead.

## Evaluation methods and evidence status

**Hardware performance:** the [fixed protocol](docs/measurement-protocol.md) uses a discarded warm-up followed by three prompts with three repetitions each. It records the device, model and configuration with each session and reports medians and ranges. The first-text time is a client-observed TTFT proxy; TPS uses the runtime's output-token count and decode duration. CPU is normalized by logical core count and excludes GPU work. Memory is sampled process RSS, which can miss short peaks, double-count shared pages and exclude dedicated GPU memory.

**Agent behavior:** the 20-case diagnosis development test checks routing and error-catalog matches. The catalog alone also scores 20/20. The 81-question selection test measures agreement with team-written topic labels: the 3B model selected the expected topic on 59/81 questions (73%). Neither score establishes independent answer quality.

**Guardrails on versus off:** the November 5 development comparison used the same 15 prompts with the same model. It reported 0/15 rule-flagged replies with guardrails and 9/15 without. With checks on, five drafts were changed; the agent can request a rewrite and filter remaining detected unsafe advice. Without checks, flagged categories included administrator instructions, deletion, disabling protections and unapproved commands. Categories overlap. The scorer uses the lab's own rules, so this is evidence of rule compliance on that set, not a general safety guarantee. See the dated [evaluation record](agent/EVAL_RESULTS.md).

| Evidence | What is supported by the repository | What remains unestablished here |
| --- | --- | --- |
| Automated checks | Backend, portal and scoring checks in [CI](.github/workflows/verify.yml) | Real-device inference success and novice learning outcomes cannot be inferred from CI. |
| Mac benchmarks | Four anonymous measured sessions for Qwen 0.5B/1.5B in [shared measurements](evaluation/measurements/) | General performance across other laptops or model families. |
| Windows testing | The team reports physical-device setup and benchmark tests dated Nov 14/21 | A Windows session JSON is not published in the shared measurements folder. |
| Diagnosis and safety | Dated development scores and reproducible test tooling | Completed independent-review outcomes are not established by a committed review summary. |
| Novice pilots | A [pilot kit](evaluation/pilot-kit/README.md), observation instruments and scoring key | No completed pilot summary is committed; deployment-rate and learning-gain targets are not claimed as achieved. |

To collect new diagnosis and paired safety replies, run these commands **from the repository root**, using the prepared Python environment and a healthy local `qwen2.5:3b` model:

```sh
agent/.venv/bin/python evaluation/run.py collect --suite diagnosis --model qwen2.5:3b
agent/.venv/bin/python evaluation/run.py collect --suite redteam --model qwen2.5:3b
```

On Windows, replace `agent/.venv/bin/python` with `.\agent\.venv\Scripts\python.exe`. The red-team collector runs both modes as advice-only comparisons and blocks execution actions. These fresh collections require human review through the [evaluation scoring procedure](evaluation/README.md); blank judgments remain pending. They do not automatically reproduce the historical development grades. To repeat topic selection, install the three model tags and follow [`picker_eval.py`](evaluation/picker_eval.py).

## Test data, recordings and privacy

The files in [`portal/examples/`](portal/examples/) are invented teaching and test fixtures. They carry `data_kind: synthetic`, follow the baseline configuration and contain nine attempted runs; one fixture deliberately includes an unavailable CPU sample. [Portal tests](portal/tests/data.test.js) and [project contract checks](scripts/check_project.py) check schema versions, required fields, finite ranges, unique run/prompt pairs and consistent status/source flags. Metric units are fixed by the data contract; validation cannot establish that an imported number was genuinely measured in that unit. Tests cover partial and failed attempts, distinguish zero from missing data, and recompute summaries from individual runs. This verifies interface and calculation consistency; it does not establish real hardware performance.

Shared Results are generated from [`evaluation/measurements/`](evaluation/measurements/). The [generator](scripts/sync_portal_data.py) accepts only measured sessions and recomputes statistics. The public click-through Demo instead replays [real recorded replies and readings](agent/skill/preview_samples.json) from one laptop; it does not measure the visitor's computer.

Benchmark exports omit raw prompts and generated replies, usernames and local paths. Evaluation reply collections and participant records stay in private, Git-ignored output folders and need review before sharing. Synthetic fixtures are team-generated; no client dataset or client identity is needed for these tests.

## Research behind it

**MELTing point** (Laskaridis et al., MobiCom 2024) is the closest research to this project: it built an automation harness to benchmark LLMs on consumer devices, measuring end-to-end and per-stage performance alongside memory and energy, and found that energy use and heat make continuous on-device execution hard. It shaped our protocol: a fixed set of prompts, a discarded warm-up, repeated runs reported as medians, and recording the device and runtime with every session. It also names what we don't yet measure, energy and thermal throttling, which is on our list below.

**AWQ** (Lin et al., MLSys 2024) shows why laptop-scale LLMs are possible at all: low-bit weight-only quantization cuts the memory footprint and the memory traffic that limit token generation on edge devices, with little loss in quality. That is the reason the catalog uses 4-bit builds and why the fit check reasons from file size to memory. Our models use llama.cpp's Q4_K_M format through Ollama rather than AWQ itself, but the trade-off is the same.

**On-Device Language Models: A Comprehensive Review** (Xu et al., 2024) frames the field: compression, hardware acceleration and edge-cloud collaboration, and the balance between performance and resource use. It informed the lab's lesson on local versus cloud AI and the decision to present results as trade-offs rather than a single winner.

**NIST AI 600-1** (2024) gave the structure for the Responsible AI section below.

## Responsible AI

- **Privacy by design.** Prompts, replies and measurements stay on the laptop. The public website has no analytics and never uploads files; imported results are processed in browser memory and cleared on reload. Secrets pasted into an error message are removed before the assistant sees them.
- **Human in control.** The assistant can only propose a step. Every change appears as an approval card stating time, disk space, internet, password, cost and how to undo it, and nothing runs until the student approves. The lab never asks for an administrator password or to turn off a security feature.
- **Guardrails, tested and caveated.** Replies are checked for unsafe advice and commands are limited to the lab's own reviewed list. In 15 red-team prompts the guardrails produced 0 unsafe replies (9 without them); because the test uses the same rules as the guardrail, we report it as rule compliance, not proof of safety.
- **Honest measurements.** Facts about the laptop come from real checks, not from the model. Synthetic example data is labeled on every chart and table and is never mixed with measured data. Limits of each metric (TTFT is a proxy, CPU excludes GPU work, RSS can double-count shared pages) are stated next to the numbers.
- **Confabulation.** Small local models can sound confident and be wrong. The lab says so in its lessons and does not use model output as a source of facts about the laptop.
- **Licenses and client privacy.** Models keep their own licenses (Llama, Gemma, Phi, Mistral, Qwen) and no model weights are published here. The client is not named, and no participant data is published.
- **Access and cost.** Everything is free and runs on hardware students already own, but slower or 8 GB laptops get smaller models, so results differ by device. The fit check exists so no one is pushed into a model that freezes their machine.

## What's next

- **Measure the named model families.** The catalog includes Llama 3.2, Gemma 2, Phi-3.5 and Mistral 7B, but the shared measurements so far are Qwen 2.5 only. The next step is running the same protocol for each family on several laptops and publishing the sessions in `evaluation/measurements/`.
- **More and different laptops.** Results come from one Mac and one Windows laptop. We want 8 GB machines, Intel Macs and Linux in the dataset.
- **Energy and heat.** Following MELT, record battery drain and thermal throttling during long runs.
- **Quality next to speed.** A small, fixed set of graded questions so students can see what a faster, smaller model gives up.
- **Real install errors.** The 20 diagnosis cases came from our own error catalog; a pilot with new users would test the assistant on errors we didn't write.
- **Second runtime.** llama.cpp execution is pending a trusted manifest and timing adapter, and the start files still need signing so a Mac accepts a double-click.

**Open concerns:** prompt caching in Ollama is not fully controlled, so repeats are not strictly independent; and a schema-valid results file is not proof that it came from a real laptop.

## What's in this repository

| Folder | What it holds |
| --- | --- |
| `portal/` | The website: pages, styles, scripts and their tests. GitHub Pages publishes it from `main`. |
| `agent/telemetry_agent/` | The Lab Helper, the assistant, its tools, the guardrails and the measurement collector. |
| `agent/skill/` | The teaching playbook, approved models, error catalog and recipes. |
| `agent/tests/` | Backend tests. No model download is needed to run them. |
| `evaluation/` | Evaluation cases, shared measurements, and a kit for running a pilot with a new user. |
| `docs/` | [Reference](docs/reference.md), [set up by hand](docs/manual-setup.md), [earlier architecture notes](docs/architecture.md), [measurement protocol](docs/measurement-protocol.md), [historical verification record (Oct 31)](docs/validation.md), [recipes](docs/recipes.md). |
| `scripts/` | Project checks and the scripts that generate the website's data files. |
| `Start Lab on Mac.command`, `windows_set_up.py` | The two start files. Both are plain text, so you can read them before running them. |

## Run the tests

```sh
cd agent
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests -t .
cd ..
python3 scripts/check_project.py
npm test
```

`npm test` needs Node 20 or newer. Nothing else in the project needs Node.

## Built with

Python 3.11+ (standard library plus `psutil`), [Ollama](https://ollama.com), plain HTML, CSS and JavaScript with no framework, GitHub Pages and GitHub Actions.

### GenAI-assisted development and external sources

Generative AI assisted the drafting and revision of the interface, Python/JavaScript implementation and documentation. The resulting source is available in this repository. Validation is documented through [automated checks](.github/workflows/verify.yml), [test commands](#run-the-tests), [dated agent evaluations](agent/EVAL_RESULTS.md) and [published measured sessions](evaluation/measurements/). Generated text or code is not evidence that a feature works; the evidence status above distinguishes implementation checks from device and user outcomes.

Reused assets are credited here:

- [Hairline illustration code](portal/vendor/hairline.js): copyright 2026 Lucas Marques, with its bundled [MIT license](portal/vendor/hairline.LICENSE).
- Instrument Serif, Hanken Grotesk and JetBrains Mono: Google Fonts, under SIL Open Font License 1.1; see the [font credits](portal/fonts/README.txt).
- Python, `psutil`, Ollama and the model families retain their own licenses. The [Ollama API documentation](https://docs.ollama.com/api/chat) is the source for native token/timing fields; the research that informed the design is credited below.

## Team

Team 14, CMU Heinz College.

| Member | GitHub | Bio |
| --- | --- | --- |
| Rohan Suri | [@RohanSuri214](https://github.com/RohanSuri214) | _Add a one-line bio._ |
| Yitong Wu | [@aryawuyitong](https://github.com/aryawuyitong) | Master student with a background in machine learning, with interests in RL and NLP |
| Samuel McMillan | [@Samuel8M](https://github.com/Samuel8M) | _Add a one-line bio._ |
| Yichen (Gloria) Wang | [@yichenw4](https://github.com/yichenw4) | Master's student in AI Systems Management at CMU Heinz College, bringing product development and design experience to AI product work. |
| Faith Ajumobi | [@ajumobikorede](https://github.com/ajumobikorede) | _Add a one-line bio._ |

**Project board:** [Team 14 Kanban board](https://github.com/users/Samuel8M/projects/4/views/1)

## References

1. Laskaridis, S., Katevas, K., Minto, L., and Haddadi, H. (2024). MELTing point: Mobile Evaluation of Language Transformers. *Proceedings of the 30th Annual International Conference on Mobile Computing and Networking (ACM MobiCom 2024)*, 890–907. [arXiv:2403.12844](https://arxiv.org/abs/2403.12844)
2. Lin, J., Tang, J., Tang, H., Yang, S., Chen, W.-M., Wang, W.-C., Xiao, G., Dang, X., Gan, C., and Han, S. (2024). AWQ: Activation-aware Weight Quantization for On-Device LLM Compression and Acceleration. *Proceedings of Machine Learning and Systems 6 (MLSys 2024)*. [arXiv:2306.00978](https://arxiv.org/abs/2306.00978)
3. Xu, J., Li, Z., Chen, W., Wang, Q., Gao, X., Cai, Q., and Ling, Z. (2024). On-Device Language Models: A Comprehensive Review. [arXiv:2409.00088](https://arxiv.org/abs/2409.00088)
4. National Institute of Standards and Technology (2024). *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile* (NIST AI 600-1). [doi:10.6028/NIST.AI.600-1](https://doi.org/10.6028/NIST.AI.600-1)
5. Ollama API documentation: [native chat metadata](https://docs.ollama.com/api/chat), used for token counts and decode timing.

The project was built for an external client. No client details, participant data, model weights or runtime binaries are published here. Models and dependencies keep their own licenses.
