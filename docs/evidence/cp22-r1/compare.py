"""Pair the final decoded frame with the browser's puzzle-free post-film screen."""
import io
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = HERE / "comparisons"
IDS = "V00 V04 V05 V09 V10 V14 V15 V20 V21".split()


def main():
    OUT.mkdir(exist_ok=True)
    provenance = json.loads((ROOT / "game/media/film/v5cel/provenance.json").read_text())
    sources = {row["id"]: row for row in provenance["films"]}
    font = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", 18)
    overview = Image.new("RGB", (1152, 3 * 151), "#17151a")
    for index, name in enumerate(IDS):
        row = sources[name]
        # Use absolute video frame number: several sources have slightly longer AAC tails.
        exact = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-i", str(ROOT / row["path"]),
            "-vf", f"select=eq(n\\,{row['frames']-1})", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"])
        final = Image.open(io.BytesIO(exact)).convert("RGB")
        world = Image.open(HERE / "campaign" / (name+"-game.png")).convert("RGB")
        sheet = Image.new("RGB", (1440, 486), "#19181b")
        draw = ImageDraw.Draw(sheet)
        draw.text((12, 3), name+" 마지막 프레임", font=font, fill="white")
        draw.text((732, 3), "영상 종료 뒤 게임", font=font, fill="white")
        for i, im in enumerate([final, world]):
            scaled = ImageOps.contain(im,(720,450), Image.Resampling.LANCZOS)
            sheet.paste(scaled,(720*i+(720-scaled.width)//2,34+(450-scaled.height)//2))
        sheet.save(OUT / (name+".jpg"), quality=93, subsampling=0)
        thumb=sheet.resize((384,130),Image.Resampling.LANCZOS)
        x,y=index%3*384,index//3*151
        overview.paste(thumb,(x,y+19));ImageDraw.Draw(overview).text((x+4,y),name,fill="white")
    overview.save(OUT/"overview.jpg",quality=94)
    print("9 verified last-frame / game pairs")


if __name__ == "__main__":
    main()
