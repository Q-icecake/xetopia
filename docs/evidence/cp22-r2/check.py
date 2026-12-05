"""Run one suite. Only fixed identifiers, timing summaries and test counts leave memory."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
name = sys.argv[1]
tests = {
    "unit": ["game/verification/guide-clock-hold.test.mjs"],
    "results": ["game/verification/film-results.test.mjs"],
    "regression": [f"game/verification/{s}.test.mjs" for s in
                   ("session", "guide", "learning", "video-proof", "sudoku-challenge")]
                  + ["game/world/tests/*.test.mjs"],
}
drivers = {"campaign": "film-cel-campaign", "paired": "film-guide-comparison"}
if name in tests:
    command = ["node", "--test", "--test-reporter=tap", *tests[name]]
else:
    command = ["node", f"game/browser-tests/{drivers[name]}.mjs"]
scratch = HERE / "browser-scratch"
scratch.mkdir(exist_ok=True)
env = dict(os.environ, XETOPIA_FILM_CHECKPOINT="cp22-r2", TMP=str(scratch), TEMP=str(scratch),
           DEBUG="", NODE_DEBUG="", PWDEBUG="0")
run = subprocess.run(command, cwd=ROOT, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
output = run.stdout.decode("utf-8", errors="replace")
summary = {"suite": name, "command": command, "exit": run.returncode}
if name in tests:
    summary["counts"] = {k: int(v) for k, v in re.findall(r"^# (tests|pass|fail|skipped) (\d+)", output, re.M)}
    summary["failedAt"] = sorted(set(re.findall(r"location: '[^'\n]*[/\\]([\w-]+\.test\.mjs:\d+):\d+'", output)))
if run.returncode and name != "regression":
    summary["diagnostics"] = [s for s in ("EPERM", "EACCES", "Timeout", "Access is denied",
        "spawn", "Target page", "Executable doesn't exist", "guide clock hold", "guide clock resume",
        "ERR_", "ENOENT", "AssertionError", "world-route", "selector-timeout", "precondition")
        if s in output]
    summary["lastFilm"] = re.findall(r"\b(V[012]\d) (?:ended|skipped|failed)\b", output)[-1:]
    if name == "paired":
        summary["failedStep"] = re.findall(r"\b(V2[234] (?:with|without)-film (?:mount|solve|verify)) FAIL", output)
(HERE / f"{name}-test.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
print(name, "PASS" if run.returncode == 0 else "FAIL")
sys.exit(run.returncode)
