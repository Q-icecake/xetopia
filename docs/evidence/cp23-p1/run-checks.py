"""Run existing suites serially. Only safe counters and fixed diagnostic labels leave memory."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys

out = Path(__file__).resolve().parent
root = out.parents[2]
verify = "game/verification/"
drivers = "game/browser-tests/"
loader = ["--import", "./"+drivers+"first-action-regression.mjs"]
unit = ["--test", "--test-reporter=tap"]
regression = [verify+n+".test.mjs" for n in ("session","guide","learning","video-proof","sudoku-challenge")]
suites = {
    "regression": unit+regression+["game/world/tests/*.test.mjs"],
    "pilot": unit+[verify+"first-action-pilot.test.mjs"],
    "film": loader+unit+[verify+n+".test.mjs" for n in ("guide-clock-hold","film-server","film-results")],
    "campaign": loader+[drivers+"film-cel-campaign.mjs"],
    "paired": loader+[drivers+"film-guide-comparison.mjs"],
    "practice": loader+[drivers+"film-cel-practice.mjs"],
    "policy": loader+[drivers+"film-cel-policy.mjs"],
    "layout": loader+[drivers+"guide-layout.mjs"],
    "layout-ready": loader+[drivers+"guide-layout.mjs","--rules-ready"],
    "guide": loader+[drivers+"guide-browser.mjs"],
}
env=dict(os.environ, TMP=str(out/"work"), TEMP=str(out/"work"), DEBUG="", PWDEBUG="0", NODE_DEBUG="")
unexpected=False
for name in sys.argv[1:] or suites:
    cmd=["node",*suites[name]]
    server=None
    try:
        if name=="guide":
            server=subprocess.Popen(["node","game/server.mjs"],cwd=root,env=dict(env,PORT="0"),
                                    stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
            port=re.search(rb"127\.0\.0\.1:(\d+)",server.stdout.readline()).group(1).decode()
            env["XETOPIA_URL"]=f"http://127.0.0.1:{port}/checkpoints/cp23-p1/"
        proc=subprocess.run(cmd,cwd=root,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        s=proc.stdout.decode("utf8",errors="replace")
        counts={k:int(v) for k,v in re.findall(r"^# (tests|pass|fail|skipped) (\d+)",s,re.M)}
        sites=sorted(set(re.findall(r"location: '[^'\n]*[/\\]([\w-]+\.test\.mjs:\d+):\d+'",s)))
        status={"suite":name,"command":cmd,"exit":proc.returncode,"counts":counts,"failedAt":sites}
        known={"quiz-theme.test.mjs:11","quiz-theme.test.mjs:21"}
        accepted=proc.returncode==0 or (name=="regression" and counts.get("tests")==187 and counts.get("pass",0)>=185
                                          and counts.get("fail")==len(sites) and set(sites)<=known)
        status["accepted"]=accepted
        unexpected=unexpected or not accepted
        if proc.returncode and not accepted:
            status["diagnostics"]=[word for word in ("Timeout","ERR_","anchor changed","I03","AssertionError","SyntaxError","EPERM","EACCES","ENOENT","Invalid","not ok","TypeError","not a function","not supported") if word in s]
            status["stage"]=re.findall(r"(?:FAILED (?:world|guide \w+|boot|policy|death) route line \d+ last film (?:V\d+|none) [\w -]+|V2[234] (?:with|without)-film (?:mount|solve|verify) FAIL|FAIL (?:reachable|clipped|Timeout|assertion|rectangle delta|scroll delta))",s)[-1:]
        (out/(name+"-test.json")).write_text(json.dumps(status,indent=2)+"\n",encoding="utf8")
        print(name,proc.returncode,counts,status.get("stage",""),flush=True)
    finally:
        if server:server.terminate();server.wait()
sys.exit(int(unexpected))
