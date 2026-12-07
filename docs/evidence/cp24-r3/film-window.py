"""Measure the in-game V00 mix in five-second windows on a one-second grid."""
from pathlib import Path
import json
import re
import statistics
import subprocess

here = Path(__file__).resolve().parent
game = here.parents[2] / "game"
cue = json.loads((game / "media/film/s1/music.json").read_text())["V00"]
entry = cue["entry"][0] / 30
film = game / "media/film/s1/V00.mp4"
music = game / "audio/ogg/B09_loop.ogg"
windows = {}
for second in range(57, 71):
    mix = (f"[0:a]volume={cue['videoGainDb']}dB[f];[1:a]volume={cue['duck'][-1][1]}dB[m];"
           "[f][m]amix=inputs=2:normalize=0,ebur128")
    result = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-ss", str(second),
                             "-t", "5", "-i", str(film), "-ss", str(second - entry), "-t", "5",
                             "-i", str(music), "-filter_complex", mix, "-vn", "-f", "null", "-"],
                            capture_output=True, check=True)
    windows[second] = float(re.findall(rb"I:\s*(-?[\d.]+) LUFS", result.stderr)[-1])
median = statistics.median(windows.values())
selected = min(windows, key=lambda s: (abs(windows[s] - median), s))
summary = {"method": "FFmpeg ebur128. AAC x V00 video gain plus B09 at its V00 playhead and cue gain.",
           "windowsLUFS": windows, "medianLUFS": median, "selectedStartSeconds": selected,
           "selectedLUFS": windows[selected], "musicOffsetSeconds": selected-entry}
(here / "film-window.json").write_text(json.dumps(summary, indent=2) + "\n")
print(json.dumps(summary))
