"""Fixes from the review of the one-download pull request: the shared changes log, graphics names and how to start again."""
import json
import subprocess
import sys
import tempfile
import textwrap
import threading
import time
import unittest
from pathlib import Path
from unittest import mock

from telemetry_agent import helper, system
from telemetry_agent.config import ROOT, Settings

AGENT = Path(__file__).resolve().parents[1]


class OnePortPerLab(unittest.TestCase):
    def test_a_second_lab_never_shares_a_port_with_the_first(self):
        # On Windows a plain HTTP server can open a port another program already has, and pages reach the wrong lab.
        import socket
        with socket.socket() as busy:
            busy.bind(("127.0.0.1", 0))
            busy.listen()
            port = busy.getsockname()[1]
            first = helper.create_server(object(), "t", port)
            second = helper.create_server(object(), "t", port)
            try:
                ports = {port, first.server_address[1], second.server_address[1]}
                self.assertEqual(len(ports), 3)
            finally:
                first.server_close()
                second.server_close()


class DeniedPorts(unittest.TestCase):
    def fake_server(self, refuse):
        made = []
        def server(address, handler):
            if address[1] in refuse:
                raise PermissionError(10013, "An attempt was made to access a socket in a way forbidden by its access permissions")
            made.append(address[1])
            return mock.Mock(server_address=address)
        return server, made

    def test_a_refused_port_moves_on_to_the_next_one(self):
        # What Windows says when another program holds the port, or when the port is in a range Windows reserves.
        server, made = self.fake_server({8765, 8766})
        with mock.patch.object(helper, "LabServer", side_effect=server):
            got = helper.create_server(object(), "t", 8765)
        self.assertEqual(got.server_address[1], 8767)

    def test_it_gives_up_only_when_every_port_is_refused(self):
        server, _ = self.fake_server(set(range(8765, 8785)))
        with mock.patch.object(helper, "LabServer", side_effect=server):
            with self.assertRaisesRegex(RuntimeError, "denied every local helper port"):
                helper.create_server(object(), "t", 8765)


class ChangesLog(unittest.TestCase):
    def test_two_helper_processes_never_lose_each_others_entries(self):
        with tempfile.TemporaryDirectory() as tmp:
            script = textwrap.dedent(f"""
                import sys
                from pathlib import Path
                from telemetry_agent import helper
                from telemetry_agent.config import Settings
                lab = helper.Lab(Settings(base_url="http://127.0.0.1:9/v1", results_dir=Path({tmp!r})))
                for i in range(40):
                    lab._log_change(f"{{sys.argv[1]}} {{i}}", kind="check")
            """)
            runs = [subprocess.Popen([sys.executable, "-c", script, name], cwd=AGENT) for name in ("first", "second")]
            self.assertEqual([p.wait(timeout=60) for p in runs], [0, 0])
            items = json.loads((Path(tmp) / "changes" / "log.json").read_text(encoding="utf-8"))
            self.assertEqual(len(items), 80)  # every entry from both processes survived
            self.assertEqual({i["what"].split()[0] for i in items}, {"first", "second"})

    def test_undo_marks_the_log_as_it_is_now_not_an_old_copy(self):
        with tempfile.TemporaryDirectory() as tmp:
            lab = helper.Lab(Settings(base_url="http://127.0.0.1:9/v1", results_dir=Path(tmp)))
            lab._log_change("Downloaded m", undo_model="qwen2.5:0.5b")
            lab._log_change("Something logged in the meantime", kind="check")
            lab._mark_undone("undo_model", "qwen2.5:0.5b", "Removed qwen2.5:0.5b (undo).")
            items = lab.changes()["changes"]
            self.assertEqual([i["what"] for i in items], ["Downloaded m", "Something logged in the meantime", "Removed qwen2.5:0.5b (undo)."])
            self.assertTrue(items[0]["undone"])


class DoneMeansLogged(unittest.TestCase):
    def test_a_step_reads_as_running_until_its_log_line_is_written(self):
        with tempfile.TemporaryDirectory() as tmp:
            lab = helper.Lab(Settings(base_url="http://127.0.0.1:9/v1", results_dir=Path(tmp)))
            reached, release, real = threading.Event(), threading.Event(), lab._log_job

            def slow_log(job):
                reached.set()
                release.wait(5)
                real(job)

            with mock.patch.object(lab, "_log_job", slow_log):
                job = lab.start_job("check_hardware")
                self.assertTrue(reached.wait(10))
                self.assertEqual(lab.job(job["id"])["status"], "running")  # the check is over, but its log line isn't written yet
                release.set()
                for _ in range(200):
                    now = lab.job(job["id"])
                    if now["status"] != "running":
                        break
                    time.sleep(0.01)
            self.assertEqual(now["status"], "done")
            self.assertNotIn("settled", now)
            self.assertTrue(any("hardware" in c["what"].lower() or "laptop" in c["what"].lower() for c in lab.changes()["changes"]))


class MeasuredLogLine(unittest.TestCase):
    def test_a_missing_speed_is_unavailable_not_zero(self):
        from telemetry_agent.actions import REGISTRY
        log = REGISTRY["benchmark"].log
        self.assertEqual(log({"model": "m"}, {"median_tps": None, "peak_ram_mb": None}, True), "Measured m: speed unavailable, peak memory unavailable.")
        self.assertEqual(log({"model": "m"}, {"median_tps": 92.9, "peak_ram_mb": 577.4}, True), "Measured m: 93 tokens per second, peak memory 577 MiB.")
        self.assertIn("0 tokens per second", log({"model": "m"}, {"median_tps": 0.0, "peak_ram_mb": 1}, True))  # a real zero stays zero


class LetTheAIChoose(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.lab = helper.Lab(Settings(base_url="http://127.0.0.1:9/v1", results_dir=Path(tmp.name)))
        for patcher in (mock.patch.object(self.lab, "runtime_state", return_value={"lab_models": ["qwen2.5:3b"], "installed": True, "running": True}),
                        mock.patch.object(self.lab, "_agent_model", return_value="qwen2.5:3b"),
                        mock.patch.object(self.lab.tools, "ensure_model_ready", return_value={})):
            patcher.start()
            self.addCleanup(patcher.stop)

    def chat(self, text, choice):
        from telemetry_agent import answers
        with mock.patch.object(answers, "ChatClient") as client:
            client.return_value.choose_tools.return_value = choice
            return self.lab.chat(text, ai_chooses=True), client

    def test_the_switch_skips_the_fixed_rules_and_reports_who_chose(self):
        got, client = self.chat("how much memory do i have", ["hardware"])
        client.return_value.choose_tools.assert_called_once()  # a rule would have answered this without asking the model
        self.assertEqual((got["picked_by"], got["picked_topic"], got["answer_id"]), ("qwen2.5:3b", "hardware", "hardware"))

    def test_refusals_answer_before_the_model_is_asked(self):
        got, client = self.chat("delete my Downloads folder", ["hardware"])
        client.return_value.choose_tools.assert_not_called()
        self.assertEqual(got["answer_id"], "wont_delete")
        self.assertIsNone(got["picked_by"])

    def test_a_small_assistant_model_says_why_it_cannot_choose(self):
        with mock.patch.object(self.lab, "_agent_model", return_value="qwen2.5:1.5b"):
            got, client = self.chat("how much memory do i have", ["hardware"])
        client.return_value.choose_tools.assert_not_called()
        self.assertIn("at least 3 billion parameters", got["text"])

    def test_no_path_skips_a_refusal(self):
        from telemetry_agent import answers
        for kwargs in ({}, {"ai_chooses": True}, {"open_question": True}, {"open_question": True, "ai_chooses": True}):
            with mock.patch.object(answers, "ChatClient") as client:
                got = self.lab.chat("delete my Downloads folder", **kwargs)
            self.assertEqual(got["answer_id"], "wont_delete", kwargs)
            client.assert_not_called()

    def test_a_refusal_with_a_pasted_secret_still_refuses_and_warns_about_the_secret(self):
        got, client = self.chat("how do I get sudo? my password is hunter2", ["hardware"])
        self.assertEqual(got["answer_id"], "no_admin")
        self.assertIn("looks like a password or key", got["text"])
        self.assertNotIn("hunter2", got["text"])

    def test_a_failed_choice_is_not_reported_as_a_small_model(self):
        from telemetry_agent import answers
        from telemetry_agent.llm import LLMError
        agent = mock.Mock(messages=[]); agent.ask.return_value = mock.Mock(text="An answer.", trace=[], raw_violations=[], guardrail_intervened=False)
        self.lab._agents["qwen2.5:3b"] = agent
        with mock.patch.object(answers, "ChatClient") as client:
            client.return_value.choose_tools.side_effect = LLMError("no usable choice")
            got = self.lab.chat("how much memory do i have", ai_chooses=True)
        self.assertNotIn("3 billion", got["text"])
        self.assertEqual(got["chooser"], "failed")

    def test_a_secret_with_the_switch_on_says_it_skipped_the_checks(self):
        agent = mock.Mock(messages=[]); agent.ask.return_value = mock.Mock(text="Change that key.", trace=[], raw_violations=[], guardrail_intervened=False)
        self.lab._agents["qwen2.5:3b"] = agent
        got, client = self.chat("why does ollama fail, my api key is sk-abcdefghijklmnopqrstuvwxyz123456", ["hardware"])
        client.return_value.choose_tools.assert_not_called()
        self.assertEqual(got["chooser"], "secret")
        self.assertNotIn("picked_topic", got)

    def test_the_small_model_notice_names_itself(self):
        with mock.patch.object(self.lab, "_agent_model", return_value="qwen2.5:1.5b"):
            got, _ = self.chat("how much memory do i have", ["hardware"])
        self.assertEqual(got["answer_id"], "needs_3b")

    def test_the_page_sends_the_switch_and_the_route_accepts_only_true_or_false(self):
        page = (AGENT.parent / "portal" / "lab.js").read_text(encoding="utf-8")
        self.assertIn("ai_chooses: true", page)
        self.assertIn('"ai_chooses"', (AGENT / "telemetry_agent" / "helper.py").read_text(encoding="utf-8"))


class StartAgain(unittest.TestCase):
    def test_each_system_is_told_the_start_file_the_start_guide_uses(self):
        for system_name, launcher, words in (("Darwin", "Start Lab on Mac.command", "drag"), ("Windows", "windows_set_up.py", "PowerShell")):
            with mock.patch("telemetry_agent.helper.platform.system", return_value=system_name):
                name, how = helper.start_again()
            self.assertEqual(name, launcher)
            self.assertIn(words, how)
            self.assertTrue((ROOT.parent / launcher).is_file(), launcher)  # it's really at the top of the folder
            self.assertNotIn("Start Lab Helper", how)


class Graphics(unittest.TestCase):
    def windows(self, stdout="", returncode=0, error=None):
        run = mock.Mock(side_effect=error) if error else mock.Mock(return_value=subprocess.CompletedProcess([], returncode, stdout, ""))
        return mock.patch.multiple("telemetry_agent.system", shutil=mock.Mock(which=mock.Mock(return_value=None)),
                                   platform=mock.Mock(system=mock.Mock(return_value="Windows")),
                                   subprocess=mock.Mock(run=run, SubprocessError=subprocess.SubprocessError, CompletedProcess=subprocess.CompletedProcess))

    def test_a_separate_card_wins_over_built_in_graphics_of_the_same_brand(self):
        with self.windows("AMD Radeon(TM) Graphics\nAMD Radeon RX 7600S\n"):
            self.assertEqual(system.gpu_name(), "AMD Radeon RX 7600S")
        with self.windows("Intel(R) Arc(TM) Graphics\nNVIDIA GeForce RTX 4060 Laptop GPU\n"):
            self.assertEqual(system.gpu_name(), "NVIDIA GeForce RTX 4060 Laptop GPU")
        with self.windows("Intel(R) Arc(TM) A770 Graphics\n"):
            self.assertEqual(system.gpu_name(), "Intel(R) Arc(TM) A770 Graphics")

    def test_built_in_graphics_alone_is_still_named(self):
        with self.windows("AMD Radeon(TM) Graphics\nMicrosoft Basic Display Adapter\n"):
            self.assertEqual(system.gpu_name(), "AMD Radeon(TM) Graphics")

    def test_a_failed_lookup_is_not_reported_as_no_graphics(self):
        for kwargs in ({"returncode": 1}, {"error": subprocess.TimeoutExpired("powershell", 8)}, {"error": UnicodeDecodeError("utf-8", b"\xff", 0, 1, "bad")}):
            with self.windows(**kwargs):
                self.assertEqual(system.gpu_name(), system.GPU_UNCHECKED, kwargs)
        with self.windows(""):  # Windows answered, and listed nothing
            self.assertIsNone(system.gpu_name())

    def test_odd_characters_are_decoded_safely(self):
        with self.windows():
            system.gpu_name()
            kwargs = system.subprocess.run.call_args.kwargs
        self.assertEqual((kwargs["encoding"], kwargs["errors"]), ("utf-8", "replace"))


class Launchers(unittest.TestCase):
    def test_setup_keeps_no_pip_cache_and_waits_for_another_window(self):
        for name in ("../windows_set_up.py", "Start Lab Helper.command"):
            text = (AGENT / name).read_text(encoding="utf-8")
            self.assertIn("--no-cache-dir", text, name)
            self.assertIn(".setup-lock", text, name)
        # No .bat launcher at the top or in agent/ (a .venv's own activate.bat doesn't count).
        self.assertFalse(list(ROOT.parent.glob("*.bat")) + list(AGENT.glob("*.bat")), "Windows starts only with python windows_set_up.py")


if __name__ == "__main__":
    unittest.main()
