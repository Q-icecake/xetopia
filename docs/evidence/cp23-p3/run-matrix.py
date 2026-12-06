"""Run the sealed checkpoints sequentially and keep raw browser errors in memory."""
from pathlib import Path
import re
import subprocess
import sys

evidence = Path(__file__).resolve().parent
repo = evidence.parents[2]
cases = [(edition, flow, 960, "pointer") for edition in ("after", "before", "previous") for flow in ("quiz", "akari")]
cases += [("after", flow, width, mode) for width in (1280, 960, 390) for mode in ("pointer", "keyboard")
          for flow in ("quiz", "akari") if (width, mode) != (960, "pointer")]
if sys.argv[1:] == ["--media"]:
    cases = [case for case in cases if case[2:] == (960, "pointer")]
elif sys.argv[1:]:
    raise SystemExit("usage: run-matrix.py [--media]")
for edition, flow, width, mode in cases:
    args = ["node", "game/browser-tests/first-action-pilot.mjs", edition, flow, str(width), mode]
    proc = subprocess.run(args, cwd=repo, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    safe = proc.stdout.decode("utf8", errors="replace")
    print(edition, flow, width, mode, "PASS" if proc.returncode == 0 else "FAIL", flush=True)
    if proc.returncode:
        print("driver sites", sorted(set(re.findall(r"first-action-[a-z]+\.mjs:\d+", safe))), flush=True)
        raise SystemExit(1)
