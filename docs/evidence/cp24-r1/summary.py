"""Insert measured values from the completed checkpoint runs into the engineering report."""
import json
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
def read(name):return json.loads((HERE/name).read_text("utf-8"))
def by_id(rows):return {row["id"]:row for row in rows}
def value(v):return "무음" if v is None else f"{v:.2f}"


def main():
    audit=read("sound-audit.json"); rows=by_id(audit["rows"])
    policy=read("sound-policy.json")
    balance=by_id(read("campaign-balance.json")["films"])
    natural=read("sound-campaign.json")
    real_time=by_id(natural["rows"])
    natural_balance=by_id(read("natural-balance.json")["films"])
    listen=read("listening.json"); handles=by_id(read("handles-timing.json"))
    cue=json.loads((ROOT/"game/media/film/s1/music.json").read_text("utf-8"))
    trace=read("audio-audit/report.json")
    assert len(rows)==len(balance)==25 and all(r["passed"] for r in rows.values())
    assert len(real_time)==len(natural_balance)==25 and all(r["passed"] for r in real_time.values())
    assert read("campaign-test.json")["exit"]==0 and read("campaign/report.json")["status"]=="passed"
    assert not any(natural["incidents"].values())
    assert len(listen)==6 and trace["status"]=="passed" and len(trace["films"])==25
    assert all(v==0 for v in audit["incidents"].values()) and policy["consoleErrors"]==policy["externalRequests"]==0
    assert all(abs(r["differenceLU"])<=1.5 for r in balance.values())
    assert all(abs(r["differenceLU"])<=1.5 for r in natural_balance.values())
    assert all(abs(r["recordedBalanceDeltaLU"])<=1.5 for r in listen)
    err=max(abs(r["actualCrossFrame"]-r["crossAt"]) for r in rows.values() if r["crossAt"] is not None)
    natural_err=max(abs(r["actualCrossFrame"]-r["crossAt"]) for r in real_time.values() if r["crossAt"] is not None)
    playing=sum(r["bounds"]["end"]-r["bounds"]["start"] for r in real_time.values())
    sync=max(abs(r["crossing"]["appliedFrame"]-r["crossing"]["videoFrame"]) for r in rows.values() if r.get("crossing"))
    mismatch=[n for n,r in rows.items() if r["priorMusic"]!=r["expectedBefore"]]
    early=[n for n,r in rows.items() if r["earlyAudioRequest"]!=r["expectedBefore"] and r["earlyAudioRequest"] is not None]
    handoff=[r["ownershipUpdateSeconds"] for r in rows.values()]
    text=["### 캠페인 재생과 크기 균형","",
          f"로컬 Edge {trace['browser']}에서 영상 25편을 모두 끝까지 자연 재생한 캠페인과 교차 전후를 찾아가는 캠페인이 각각 통과했다. 자연 재생에서 브라우저가 기록한 본편 시간의 합은 {playing:.2f}초였다. 전편에서 월드 시간이 고정됐고 두 실행 모두 콘솔 오류·페이지 예외·외부 요청은 각각 0건이었다. 두 음악의 실제 이득으로 측정한 교차 중심의 최대 오차는 자연 재생 {natural_err}프레임, 구간 탐색 {err}프레임이었다. 탐색 검사에서 같은 관찰 시점의 영상과 오디오 프레임 차이는 최대 {sync}프레임이었다. [자연 재생 25편](../evidence/cp24-r1/sound-campaign.json) · [구간 탐색 25편](../evidence/cp24-r1/sound-audit.json) · [게임 진행 검사](../evidence/cp24-r1/campaign/report.json)","",
          f"큐에 적힌 앞 곡과 재생 요청 직전의 실제 소스가 다른 편은 {len(mismatch)}편이다."
          +(f" 대상은 {', '.join(mismatch)}다." if mismatch else "")
          +f" 게임이 새 곡을 먼저 요청했지만 이전 소스가 계속 울리던 편은 {', '.join(early)}였다. V05의 먼저 들어온 요청은 B06, 실제 앞 소스는 B09였다.","",
          f"영상 안에서 환경음과 효과음 버스에 소리를 공급하는 재생 소스는 25편 모두 0개였다. 종료 후에는 현재 장면이 요청한 환경음과 소유 소스가 일치했다. 보스·엔딩에서는 환경음 요청이 비어 있고, 공포 맵 종의 취소·재개는 단위 검사로도 확인했다. 소스가 없는 Web Audio 노드는 마지막 이득값을 유지할 수 있어 살아 있는 소스와 장면 요청을 함께 검사했다. 전편의 오디오 이득 곡선은 종료 0.500초에 끝났고 복구 이득은 1이었다. 장면이 같은 음악 소스를 인수한 시점은 구간 탐색 실행의 오디오 시계에서 {min(handoff):.3f}–{max(handoff):.3f}초로 관측됐다. 이어진 재생 위치는 표에 적었다.","",
          f"자동 재생이 차단된 뒤 사용자의 버튼 입력으로 소리 있는 재생을 재개했다. 브라우저 창에 포커스 상실·복귀 이벤트를 전달했을 때 정지 중 영상 증가량은 {policy['focus']['heldFrames']}프레임, 재개 오차는 {policy['focus']['resumeFrameError']}프레임이었다. 건너뛰기·실패는 각각 0.5초짜리 Web Audio 이득 곡선을 예약했고 종료 이득은 둘 다 1이었다. 음소거가 켜져 있으면 HTML 영상과 마스터가 함께 무음이었고 영상 중 M 키가 이를 바꾸지 않았다.","",
          f"아래 크기 차이는 각 편의 ‘영상 효과음 LUFS − 음악 LUFS’를 구해 게임에서 승인 시청판 값을 뺀 수치다. 시청판의 효과음은 승인 게임용 소리와 공통인 파형을 맞춰 분리했다. 게임 쪽은 브라우저에서 관찰한 진입 재생 위치·영상 음량, 배포 OGG, 프레임별 이득으로 스테레오 BS.1770 통합 음량을 계산했다. 최대 절댓값은 자연 재생에서 {max(abs(b['differenceLU']) for b in natural_balance.values()):.3f} LU, 구간 탐색에서 {max(abs(b['differenceLU']) for b in balance.values()):.3f} LU였다. [자연 재생 음량](../evidence/cp24-r1/natural-balance.json) · [구간 탐색 음량](../evidence/cp24-r1/campaign-balance.json)","",
          "| 편 | 음악 | 시작 덕킹 dB | 큐 중심 / 자연 재생 실측 f | 종료 뒤 재생 위치 s | 자연 재생 차이 LU | 구간 탐색 차이 LU |",
          "|---|---|---:|---:|---:|---:|---:|"]
    for n in sorted(rows):
        r=rows[n];c=cue[n];b=balance[n]
        route=(c["before"] or "무음")+" → "+c["after"]
        live=real_time[n]
        cross="유지" if r["crossAt"] is None else f'{r["crossAt"]} / {live["actualCrossFrame"]}'
        db="무음" if r["startDb"] is None else str(r["startDb"])
        text.append(f'| {n} | {route} | {db} | {cross} | {live["playhead"]:.2f} | {natural_balance[n]["differenceLU"]:+.3f} | {b["differenceLU"]:+.3f} |')
    text+=["","V00의 중심 열은 B09가 −10dB에 도달하는 프레임이다. 들어오기 시작하는 지점은 1575f이고, V22–V24는 같은 퍼즐 곡을 유지한다.","",
           "### 청음용 실제 녹음","",
           "그림은 실제 게임 캔버스와 브라우저가 디코딩한 영상에서, 소리는 Web Audio 마스터와 같은 HTML 영상의 출력에서 받았다. 보스와 엔딩의 앞뒤 구간에는 같은 실행의 전경 화면도 담았다. 퍼즐 DOM 보드는 녹화 표면에서 제외했다. 앞뒤 각 3초와 영상 본편을 잘라낸 후 전체 길이, 스테레오, 소리 파형, 영상 세 지점의 그림을 확인했다. 시범판과 게임의 디지털 출력 절대 음량도 아래에 함께 적었다. [녹음 수치·해시](../evidence/cp24-r1/listening.json)","",
           "| 실제 녹음 | 시범판 / 게임 교차 f | 본편 시범판 / 게임 LUFS | 게임 앞 / 뒤 3초 LUFS | 녹음에서 추정한 상대 차이 LU |",
           "|---|---:|---:|---:|---:|"]
    for r in listen:
        n=r["id"];h=r["acceptedHandles"];g=r["recorded"]
        text.append(f'| [{n} MP4](../evidence/cp24-r1/listen/{n}.mp4) | {handles[n]["centerFrame"]} / {r["gameCenterFrame"]} | {value(h["filmLUFS"])} / {value(g["filmLUFS"])} | {value(g["beforeLUFS"])} / {value(g["afterLUFS"])} | {r["recordedBalanceDeltaLU"]:+.2f} |')
    drops=[r["acceptedHandles"]["filmLUFS"]-r["recorded"]["filmLUFS"] for r in listen]
    sonic_matches=[c for r in listen for c in r["captureCorrelation"] if c is not None]
    text+=["",f"5개 교차 중심은 청음 시범 MP4와 두 원곡 파형을 맞춰 독립적으로 추정했다. V00은 A-18의 승인 시범 PCM 대조 기록을 사용했다. 실제 녹음에서 추정한 효과음 대 음악의 상대 크기 차이는 최대 {max(abs(r['recordedBalanceDeltaLU']) for r in listen):.2f} LU였다. 여섯 녹음 본편의 절대 음량은 시범판보다 {min(drops):.2f}–{max(drops):.2f} LU 낮았다. 시범판에는 편별 마스터 보정이 있고 게임은 평소 맵 음악 음량에서 출발한다. 납품 녹음의 앞·본편·뒤 구간을 원시 게임 녹음과 다시 맞췄을 때, 무음인 V00 도입부를 제외한 파형 상관은 모두 {min(sonic_matches):.4f} 이상이었다.","",
           "첫 자연 재생 검사는 43.5초인 V20에서 기존 드라이버의 12초 대기 제한에 걸렸다. 검사기의 G-04 진행·복귀 버튼과 대기 시간을 반영한 뒤 고정본에서 25개 재생 시점과 보스 패배·재도전·승리, 새 게임을 확인했다. 청음용 V00·V01·V05·V15는 첫 캠페인의 실제 녹음이고 V20·V21은 구간 탐색 캠페인에서 두 편을 정상 속도로 끝까지 재생한 녹음이다. [첫 자연 재생 기록](../evidence/cp24-r1/sound-first-take.json) · [최종 자연 재생 검사](../evidence/cp24-r1/campaign-test.json) · [최종 구간 탐색 검사](../evidence/cp24-r1/audit-test.json)"]
    target=ROOT/"docs/specs/I-05_FILM_SOUND_IN_GAME.report.md"
    current=target.read_text("utf-8")
    start="<!-- I05 measurements -->";end="<!-- I05 measurements end -->"
    first,tail=current.split(start,1)
    if end in tail:tail=tail.split(end,1)[1]
    target.write_text(first+start+"\n\n"+"\n".join(text)+"\n\n"+end+tail,encoding="utf-8")
    print("report films",len(rows),"recordings",len(listen),"max center error",err)


if __name__=="__main__":main()
