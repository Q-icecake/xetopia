"""Pair captures from the same scripted actions. Only masked media is used."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parent
editions = {"before": "cp22-r2", "previous": "cp23-p2", "after": "cp23-p3"}
titles = {
    "quiz-01-entry": "왕관을 누르기 전", "quiz-02-first": "왕관에서 보기로",
    "quiz-03-empty": "선택하기 전에 확인", "quiz-04-selected": "보기를 선택한 순간",
    "quiz-05-wrong": "오답과 하트", "quiz-06-help": "요청한 힌트",
    "quiz-07-success": "왕관 소리가 보기에 닿는 과정", "quiz-07b-next": "정답 뒤의 다음 행동",
    "quiz-08-return": "상자에서 복귀", "akari-01-entry": "아카리 소개",
    "akari-02-target": "처음 누를 전구", "akari-03-first": "처음 켠 빛",
    "akari-04-rule": "규칙 시범", "akari-05-light": "빛이 퍼지는 길",
    "akari-06-under": "전구가 아직 부족할 때", "akari-07-over": "전구를 너무 많이 놓았을 때",
    "akari-08-conflict": "두 전구가 서로 비추는 순간", "akari-09-practice": "연습 진입",
    "akari-10-challenge": "실전 진입", "akari-11-wrong": "틀린 칸의 이유 보기",
    "akari-12-help": "요청한 도움", "akari-13-success": "실전 결과와 복귀",
    "akari-14-return": "시범 목록으로 돌아오기",
}
def draw_text(draw, x, y, text, size, bold=False):
    face = "malgunbd.ttf" if bold else "malgun.ttf"
    font = ImageFont.truetype(str(Path("C:/Windows/Fonts") / face), size)
    draw.text((x, y), text, font=font, fill="#272330", anchor="lt")

def shot(side, stage, width):
    with Image.open(out / side / (stage + ".jpg")) as im:
        assert im.size == (960, 600)
        return im.convert("RGB").resize((width, round(width * 600 / 960)), Image.Resampling.LANCZOS)

for side in editions:
    assert {f.stem for f in (out / side).glob("*.jpg")} == set(titles)
for side in ("previous", "before"):
    for stage, title in titles.items():
        sheet = Image.new("RGB", (1600, 580), "#f7f5f1")
        draw = ImageDraw.Draw(sheet)
        draw_text(draw, 18, 12, title, 27, True)
        for col, edition in enumerate((side, "after")):
            x = 16 + 794 * col
            draw_text(draw, x, 52, editions[edition], 20)
            sheet.paste(shot(edition, stage, 775), (x, 82))
        sheet.save(out / f"compare-{editions[side]}-{stage}.jpg", quality=89, optimize=True)

stages = tuple(titles)
columns = ("before", "after")
width, row_height = 640, 480
overview = Image.new("RGB", (2 * width + 48, 95 + len(stages) * row_height), "#f7f5f1")
draw = ImageDraw.Draw(overview)
draw_text(draw, 16, 10, "첫 퀴즈와 아카리  |  처음부터 돌아오기까지", 30, True)
for row, stage in enumerate(stages):
    y = 70 + row * row_height
    draw_text(draw, 16, y, titles[stage], 25, True)
    for col, side in enumerate(columns):
        x = 16 + col * (width + 16)
        draw_text(draw, x, y + 36, editions[side], 16)
        overview.paste(shot(side, stage, width), (x, y + 61))
overview.save(out / "compare-overview.jpg", quality=89, optimize=True)

data = []
for side, version in editions.items():
    for flow in ("quiz", "akari"):
        run = json.loads((out / side / f"{flow}-960-pointer.json").read_bytes())
        data.append({"checkpoint": version, "flow": flow, **run["firstTry"],
                     "timingAndHelp": run.get("course"),
                     "practiceToChallenge": bool(run.get("practiceBulb") and run.get("challengeBulb"))})
(out / "first-try.json").write_text(json.dumps({
    "method": "Edge 자동 입력. 발견 시간에는 드라이버 대기와 입력 시간이 포함된다.",
    "runs": data}, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
print("46 paired images, one overview, six first-try observations")

# Three captures taken inside the real ice-stage campaign, using the device interaction.
device = Image.new("RGB", (1264, 348), "#f7f5f1")
draw = ImageDraw.Draw(device)
draw_text(draw, 16, 12, "얼음 동굴에서 아카리 장치 사용하기", 27, True)
for col, (file, label) in enumerate((("device-entry.jpg", "장치 앞에서 열기"),
                                    ("device-guide.jpg", "가이드 안에서 풀기"),
                                    ("device-return.jpg", "완료하고 장치로 돌아오기"))):
    x = 16 + 416 * col
    draw_text(draw, x, 58, label, 20, True)
    with Image.open(out / "campaign" / file) as im:
        im.thumbnail((400, 248), Image.Resampling.LANCZOS)
        device.paste(im, (x + (400 - im.width) // 2, 90))
device.save(out / "device-guide-return.jpg", quality=91, optimize=True)
