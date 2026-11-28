# Set up by hand

Most people should use the website's start guide, which is linked from the [README](../README.md). This page is for anyone who wants to type every command themselves, or to see exactly what the start files do.

## The short version

There is **one website, in two modes**. The [public version](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/) works immediately for the lessons, the demo and the shared results. When you start the Lab Helper on your own computer, it serves the same site from your laptop with setup, downloads, the assistant, and your results working. For a real model run, use a standard user account and follow these steps:

1. Install and open [Ollama](https://ollama.com/download) using its official instructions. The lab needs **Python 3.11 or newer**. Mac and Windows use the same download. The website's start guide opens on your system and walks you from the download to the lab opening: on a Mac it starts **Start Lab on Mac.command** from Terminal (type `bash` and a space, drag the file into the window, press Return); on Windows you paste one line into PowerShell, `python "<lab folder>\windows_set_up.py"`, which the guide gives ready to copy. Windows needs Python 3.11+ from python.org (with "Add python.exe to PATH" ticked); the guide's step 3 checks for it. If you start the lab with the Mac launcher and your Mac has no suitable Python, the launcher shows what it would download (an official CPython 3.12 build from [python-build-standalone](https://github.com/astral-sh/python-build-standalone), about 25 MB, checked against its published SHA-256) and waits for you to press Return before it puts that copy in `agent/.python/`. Delete that folder to undo it. Installation from a completely unprepared computer is not yet a verified no-admin workflow. If your organization requires administrator approval or the OS blocks an executable, stop and use its supported process; do not disable protections.
2. Download the [ZIP of `main`](https://github.com/aryawuyitong/local-llm-telemetry-dashboard/archive/refs/heads/main.zip) and extract it, or clone the repository. You may rename the extracted folder `local-ai-lab` and place it at `Desktop/i2ai/project/local-ai-lab`. If you already downloaded it, keep your folder. Open the folder containing `agent/` and `portal/` in VS Code, then choose **Terminal → New Terminal**.
3. From that project-root terminal, enter `agent/`, create an isolated Python environment, and install its listed dependency:

macOS:

```sh
cd agent
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
AGENT_MODEL=qwen2.5:1.5b .venv/bin/python -m telemetry_agent.helper
```

Windows PowerShell:

```powershell
cd agent
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:AGENT_MODEL = 'qwen2.5:1.5b'
.\.venv\Scripts\python.exe -m telemetry_agent.helper
```

4. Keep the terminal open. The helper normally opens its local browser page automatically; if it does not, open the private `http://127.0.0.1:.../#t=...` link printed in the terminal. Do not share that link. The helper works **before a model exists**. Installing Ollama stays with you, on its official page. Nothing else runs until you approve its card.
5. In the helper, check hardware, choose a goal, and review the model recommendation and project disk budget. Each step shows its exact command. Approve the card and the helper runs it, or choose **I'll type it myself**, run the command in a second terminal, and let the helper check. For example, `llama3.2:1b` needs `ollama pull llama3.2:1b`; `llama3.2:latest` is a different tag. Tags are mutable: verify the publisher, applicable license, reported digest, actual download size, and available memory. No model weights are included here.
6. After downloading, approve the check and **Say hello** steps. If the check reports a problem, follow its specific message; do not bypass the resource check. Once you get one local reply, make a speed and memory guess on the **Measure** page, then approve the measurement.
7. Stay on the lab's **Measure** page: **Your results** is below the measurement. Your latest anonymous session appears in the charts automatically and stays on your laptop. Use **Download JSON** to keep or share a copy, and **Import JSON** on the public site to view it there. Do not import raw logs or personal records.

To compare another model, open the lab's **Measure** page and choose any already installed approved model from its Model menu. Each exact model tag needs to be downloaded only once. For a new tag, set it up from its card in the **Catalog**. The benchmark can select a different installed model without restarting the helper; `AGENT_MODEL` controls which model powers the assistant.

To compare two models in the public Results charts, benchmark each model locally under the same settings. Open **Import JSON** and select both saved session files from `agent/results/` in one selection. Chart rows identify the model. Compare the session conditions and data quality flags before interpreting the medians. This is a speed and resource comparison; benchmark responses are not recorded, so the charts cannot score answer quality. The Results page remains empty until you import measured data or explicitly choose labeled synthetic examples.

The start files (`Start Lab on Mac.command`, `windows_set_up.py`) are optional conveniences after reviewing them. Use the explicit interpreter commands above when activation scripts are blocked; no execution-policy change is needed. The public website and private helper stay separate; closing Ollama or the helper terminal ends local inference.

If an old helper tab says **Failed to fetch** after you download a model, check the terminal where the helper was running. If it says **Stopped.**, restart the helper from `agent/` and open the new private link printed in that terminal; the old tab has an expired session token. Pulling a model in a second terminal does not restart the helper. Model files and completed benchmark JSON files remain on disk.

## Run only the website

Visit the public [Local AI Lab website](https://aryawuyitong.github.io/local-llm-telemetry-dashboard/) to use the lessons, the demo, synthetic examples, and local JSON import. GitHub Pages publishes the static `portal/` directory when it changes on `main`. No Python or model is needed for these browser features.

To run the same website locally instead, from the repository root:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory portal
```

On Windows replace `python3` with `py -3`. Open `http://127.0.0.1:4173`. The website's pages are **Home, Demo, Catalog, Learn and Results**. Try the clearly labeled synthetic examples to explore charts before a real experiment. Example numbers are invented and are not project evidence.

The public website never connects to localhost APIs or starts inference. The working lab is the same site served by the helper from your laptop, so it needs no cross-site access; manual JSON export/import remains available for the public site. Do not paste the helper's private session URL or token into the public website.

## Do it all by hand (the full 7 steps)

The website's **Start** page walks you through setup with the Lab Helper. If you would rather run every step yourself, here is the whole route. Use a normal user account. If any step asks for an administrator password or to turn off a security feature, stop and use your device's approved process; do not bypass its protections.

### 1. Install and open Ollama; check Python

Install Ollama from its [official download page](https://ollama.com/download) and leave the app running. You also need Python 3.11 or newer. Make sure you have room for Ollama, one model, and the project environment.

- **macOS:** use Terminal or the VS Code terminal. Check Python with `python3 --version`. For a user-account setup, place `Ollama.app` in a folder you own, such as `~/Applications`, and open it there. Decline a request to move it to the system Applications folder or create a system-wide command link. The app bundle contains its own CLI at `Ollama.app/Contents/Resources/ollama`; the helper can use that path. See the [macOS instructions](https://docs.ollama.com/macos).
- **Windows:** use PowerShell or the VS Code terminal. Check Python with `py -3 --version`. Use the official Ollama installer and keep the default per-user location. Open Ollama, then open a new ordinary terminal so it sees the user PATH. Do not choose "Run as administrator." See the [Windows instructions](https://docs.ollama.com/windows).

Check Ollama's current system requirements on its official page before installing.

### 2. Download the project and open its folder

Download the [ZIP of the main branch](https://github.com/aryawuyitong/local-llm-telemetry-dashboard/archive/refs/heads/main.zip) and extract it. You may rename the extracted folder `local-ai-lab`; for example, `Desktop/i2ai/project/local-ai-lab` is fine. Open that folder in VS Code, then choose **Terminal → New Terminal**. The folder should contain `agent/` and `portal/`. If it does not, open the inner project folder.

Already downloaded it? Keep your existing folder and continue with step 3. You do not need to download it again.

### 3. Prepare the Lab Helper

In the VS Code terminal, run the commands below from the project folder. `cd agent` moves you into the folder containing `requirements.txt`. The remaining commands create a private Python environment and install the one listed dependency.

macOS Terminal (start in the project folder):

```sh
cd agent
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Windows PowerShell (start in the project folder):

```powershell
cd agent
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

If your terminal already shows `agent` as the current folder, skip `cd agent`. Dependency installation needs internet access; it does not download a model.

### 4. Start the private Lab Helper

In the same terminal, run the command below. It starts with the example chat model `qwen2.5:1.5b`, even before that model is downloaded. Keep this terminal open. Your browser should open the local helper automatically; otherwise, open the private URL printed in the terminal. It starts with `http://127.0.0.1` and includes a session token. Do not share that URL.

macOS (run in `agent/`):

```sh
AGENT_MODEL=qwen2.5:1.5b .venv/bin/python -m telemetry_agent.helper
```

Windows PowerShell (run in `agent/`):

```powershell
$env:AGENT_MODEL = "qwen2.5:1.5b"
.\.venv\Scripts\python.exe -m telemetry_agent.helper
```

The page that opens is this same website, running from your laptop, with setup, downloads, the assistant and your results working.

If that terminal later says **Stopped.**, restart the helper and open its new private link. An old helper tab can show **Failed to fetch** after the server stops; refreshing that old tab cannot restore its previous session token. Your model downloads and saved measurements remain on disk.

### 5. Download and verify the exact model

In the **local helper**, choose **Run this check**, select a goal, and review the suggested model. On the download step, choose **Approve and run**, or choose **I'll type it myself**, run the exact command shown in a **second terminal**, and wait for `success`. For example, if you selected `qwen2.5:1.5b`, run `ollama pull qwen2.5:1.5b`. Then click **I ran it; check my work**.

**Switching models?** An exact tag only needs downloading once. For a model already installed, go straight to the lab's **Measure** page and choose it from the Model menu. A new model still needs its one-time download and resource checks.

**The download is only the first check.** In the helper, continue through **Check that everything is in place** and **Say hello to it**. You are ready for the experiment when the helper verifies the installation and shows one local reply. If verification reports an unverified installation footprint, read its specific message and check the project folder, Python environment, Ollama runtime and model location. Do not bypass the resource check.

A different tag such as `qwen2.5:latest` does not count as `qwen2.5:1.5b`. The 10 GiB project cap counts the chosen model plus this lab, its Python environment and Ollama, not unrelated models or a pre-existing Anaconda installation. Actual free disk and current RAM still matter. If `ollama` is not recognized, follow the helper's platform-specific command for your installed app. The benchmark can select a different installed model without restarting the helper; `AGENT_MODEL` controls the tutoring chat model. To change that chat model, restart the helper with the exact tag and open its new private URL.

Before moving on, confirm: the exact model is installed, verification passed, and you got one local reply in the helper.

### 6. Predict, then run the experiment

After the helper's first local reply, record your expected tokens per second and peak memory before the benchmark. Use the **Measure** page in the lab to run the fixed prompts.

### 7. See your charts

Stay on the lab's **Measure** page: **Your results** is below the measurement. Your latest measurement appears in the charts automatically and stays on your laptop. To keep a copy or share it, use **Download JSON**.
