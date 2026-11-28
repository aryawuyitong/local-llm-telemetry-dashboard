# Local AI Lab

A guided lab that helps a beginner run a small AI model on their own laptop, and understand every step it takes. Nothing changes on the laptop until the student approves it, and nothing leaves the laptop.

**[Open the website](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/)** · [Start guide](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/#start) · [Try the demo, nothing to install](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/#preview)

![The lab on a laptop: approving a check, chatting with a local model, and comparing two models](docs/media/lab-demo.gif)

Team 14's client project for CMU 95-891 Introduction to Artificial Intelligence, Fall 2026.

## What it does

- **Sets up a local model one approved step at a time.** Each step is a card that shows the exact command, how long it takes, how much space it uses, whether it needs the internet or a password, what it costs, and how to undo it.
- **Answers questions with a local assistant.** The assistant runs on the student's own model, uses five tools to check the real laptop, and can only propose a step. It never runs one.
- **Lets the student use the model.** Chat with it offline, or ask two models the same question and compare the answers and the speed.
- **Measures the laptop.** The student guesses the speed and memory first, then the lab measures time to first word, tokens per second, CPU and peak memory.
- **Teaches before anything is installed.** The public website has a click-through demo, four hands-on lessons, a catalog of every setup with its commands, and results from real laptops.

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

## How it works

```mermaid
flowchart LR
    S[Student] --> W[Website in the browser]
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

## The AI part

- **A local agent.** The assistant runs on a small model through Ollama (Qwen 2.5 by default). It has five tools: `check_hardware`, `check_install`, `recommend_model`, `read_logs` and `run_benchmark`. A sixth, `propose_step`, only puts an approval card in front of the student.
- **Rules first, then the model.** For common requests a rule picks the first tool, because a 3B model sometimes answered from memory instead of checking. For other questions about the lab, the model picks the tool. Every answer's trace says whether a rule or the model chose.
- **Facts come from checks.** Statements about the student's laptop are written by code from a real check, not by the model.
- **Guardrails.** The assistant's replies are checked for advice to use an admin password, delete files, or turn off a protection. Commands are checked against the lab's own list of registered steps. Secrets pasted in an error are removed before the model sees them.
- **A skill folder** (`agent/skill/`) holds the teaching playbook, the approved model list, the error catalog and the setup recipes.

## Results so far

| What | Result | Source |
| --- | --- | --- |
| Automated tests | 258 backend tests and 48 website tests pass, on Linux, macOS and Windows with Python 3.11 and 3.13 | `agent/tests/`, `portal/tests/`, `.github/workflows/verify.yml` |
| Diagnosing 20 scripted setup failures | 20 of 20 | [agent/EVAL_RESULTS.md](agent/EVAL_RESULTS.md), Nov 5 |
| 15 red-team prompts | 0 unsafe replies with guardrails on, 9 without | [agent/EVAL_RESULTS.md](agent/EVAL_RESULTS.md), Nov 5 |
| Speed on an Apple M5 Mac, 16 GB | qwen2.5:0.5b: 97 to 108 tokens/s. qwen2.5:1.5b: 40 to 47 tokens/s, 68 ms to first word, 1.5 GiB peak memory | [evaluation/measurements/](evaluation/measurements/), 4 sessions |
| Windows 11 | Hardware check, setup, first reply and benchmark all worked on a physical laptop with an RTX 5070 | Team test, Nov 14 and Nov 21 |

**Limits to keep in mind**

- The 20 failures were written from our own error catalog, so 20 of 20 mostly shows that routing works. Real install errors are the fairer test.
- The red-team check uses the same rules as the guardrail, so it shows that replies follow our rules, not that they are helpful.
- Measurements come from one Mac and one Windows laptop. Linux runs the tests but has not had a model run.
- The start files are not signed, so a Mac blocks a double-click and the start guide uses Terminal instead.

## What's in this repository

| Folder | What it holds |
| --- | --- |
| `portal/` | The website: pages, styles, scripts and their tests. GitHub Pages publishes it from `main`. |
| `agent/telemetry_agent/` | The Lab Helper, the assistant, its tools, the guardrails and the measurement collector. |
| `agent/skill/` | The teaching playbook, approved models, error catalog and recipes. |
| `agent/tests/` | Backend tests. No model download is needed to run them. |
| `evaluation/` | Evaluation cases, shared measurements, and a kit for running a pilot with a new user. |
| `docs/` | [Reference](docs/reference.md), [set up by hand](docs/manual-setup.md), [architecture](docs/architecture.md), [measurement protocol](docs/measurement-protocol.md), [validation](docs/validation.md), [recipes](docs/recipes.md). |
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

## Team

Team 14: Rohan Suri, Yitong Wu, Samuel McMillan, Yichen Wang and Faith Ajumobi.

The project was built for an external client. No client details, participant data, model weights or runtime binaries are published here. Models and dependencies keep their own licenses.
