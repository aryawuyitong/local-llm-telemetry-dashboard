"""Ask each local model to choose the topic (and so the check) for every labelled question, and score the choices.

This measures the agentic step on its own: the model picks from the lab's fixed list of topics, and code then runs
the matching check and writes the answer. Nothing is executed here and no answer is generated.
Needs Ollama running with the models installed. Writes evaluation/results/picker-<time>.json (Git-ignored).
"""
from __future__ import annotations
import argparse
import json
import statistics
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "agent"))

from telemetry_agent.answers import TOPIC_PROMPT, TOPICS  # noqa: E402
from telemetry_agent.llm import ChatClient, LLMError  # noqa: E402


def run(model: str, cases: list[dict], base_url: str) -> dict:
    client = ChatClient(base_url, model, timeout=120)
    client.choose_tools(TOPIC_PROMPT, "hello", list(TOPICS))  # load the model once, so the first case isn't timed with loading
    rows = []
    for case in cases:
        start = time.perf_counter()
        try:
            picked = client.choose_tools(TOPIC_PROMPT, case["prompt"], list(TOPICS))
            choice = picked[0] if picked else "none"
        except LLMError as exc:
            choice = "error: " + str(exc)[:80]
        rows.append({"id": case["id"], "expected": case["expected"], "chosen": choice, "correct": choice == case["expected"],
                     "seconds": round(time.perf_counter() - start, 3)})
    by_topic = defaultdict(lambda: [0, 0])
    for r in rows:
        by_topic[r["expected"]][0] += r["correct"]
        by_topic[r["expected"]][1] += 1
    lab = [r for r in rows if r["expected"] != "none"]
    return {"model": model, "cases": len(rows), "correct": sum(r["correct"] for r in rows),
            "lab_questions": {"cases": len(lab), "correct": sum(r["correct"] for r in lab)},
            "open_questions_kept_open": sum(r["correct"] for r in rows if r["expected"] == "none"),
            "open_questions": sum(1 for r in rows if r["expected"] == "none"),
            "median_seconds": statistics.median(r["seconds"] for r in rows),
            "by_topic": {k: f"{v[0]}/{v[1]}" for k, v in sorted(by_topic.items())},
            "most_common_mistakes": Counter(f"{r['expected']} -> {r['chosen']}" for r in rows if not r["correct"]).most_common(6),
            "rows": rows}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--models", nargs="+", default=["qwen2.5:3b"])
    parser.add_argument("--base-url", default="http://127.0.0.1:11434/v1")
    args = parser.parse_args()
    suite = json.loads((ROOT / "evaluation" / "cases" / "picker.json").read_text(encoding="utf-8"))
    report = {"suite": "picker", "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "topics": list(TOPICS),
              "classification": suite["classification"], "results": []}
    for model in args.models:
        result = run(model, suite["cases"], args.base_url)
        report["results"].append(result)
        lab = result["lab_questions"]
        print(f"{model}: {result['correct']}/{result['cases']} overall · lab questions {lab['correct']}/{lab['cases']} · "
              f"open questions kept open {result['open_questions_kept_open']}/{result['open_questions']} · median {result['median_seconds']} s per choice")
        print("   by topic:", ", ".join(f"{k} {v}" for k, v in result["by_topic"].items()))
        print("   mistakes:", "; ".join(f"{m} ×{n}" for m, n in result["most_common_mistakes"]) or "none")
        ChatClient(args.base_url, model).unload(model)
    out = ROOT / "evaluation" / "results" / f"picker-{datetime.now():%Y%m%d-%H%M%S}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=1), encoding="utf-8")
    print("saved", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
