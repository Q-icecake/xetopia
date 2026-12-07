"""Run local suites with allowlisted aggregate diagnostics. Raw driver and TAP output stay in RAM."""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
scratch = HERE / "browser-scratch"
scratch.mkdir(exist_ok=True)
env = dict(os.environ, TMP=str(scratch), TEMP=str(scratch), DEBUG="", NODE_DEBUG="", PWDEBUG="0",
           XETOPIA_FILM_CHECKPOINT="cp24-r1", PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD="1")
base = ["session","guide","learning","video-proof","sudoku-challenge","first-action-pilot"]
suites = {
    "regression": [*(f"game/verification/{name}.test.mjs" for name in base),"game/world/tests/*.test.mjs"],
    "unit": ["game/world/tests/film-sound.test.mjs","game/world/tests/film-player.test.mjs"],
    "results": ["game/verification/film-results.test.mjs"],
    "guide-clock": ["game/verification/guide-clock-hold.test.mjs"],
}
name = sys.argv[1]
if name in suites:
    command = ["node","--test","--test-reporter=tap",*suites[name]]
else:
    command = ["node","game/browser-tests/"+{"campaign":"film-sound-campaign","audit":"film-sound-campaign","policy":"film-sound-policy"}[name]+".mjs"]
    if name=="audit":env["XETOPIA_FILM_AUDIT"]="1"
run = subprocess.run(command, cwd=ROOT, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
raw = run.stdout.decode("utf-8","replace")
summary = dict(suite=name, command=command, exit=run.returncode)
if name in suites:
    summary["counts"] = {k:int(v) for k,v in re.findall(r"^# (tests|pass|fail|skipped) (\d+)",raw,re.M)}
    summary["failedAt"] = sorted(set(re.findall(r"location: '[^'\n]*[/\\]([\w-]+\.test\.mjs:\d+):\d+'",raw)))
summary["diagnostics"] = [x for x in ["EPERM","EACCES","ENOENT","Timeout","Target page","AssertionError","Executable doesn't exist"] if x in raw]
summary["filmChecks"] = re.findall(r"^I05 ([A-Za-z0-9_-]+(?: [A-Za-z0-9_-]+){0,5})\s*$",raw,re.M)[-8:]
(HERE/(name+"-test.json")).write_text(json.dumps(summary,indent=2)+"\n",encoding="utf-8")
print(json.dumps(summary))
sys.exit(run.returncode)
