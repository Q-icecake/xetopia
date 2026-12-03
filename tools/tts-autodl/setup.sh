#!/usr/bin/env bash
# Run inside the rented Linux instance, from a fresh kit directory on its data disk.
set -Eeuo pipefail
cd -- "$(dirname -- "$0")"
ROOT=$(pwd -P)
stage=preflight
trap 'echo "설치 실패 [$stage] 줄 $LINENO" >&2' ERR
export GIT_TERMINAL_PROMPT=0 PIP_DISABLE_PIP_VERSION_CHECK=1
for tool in conda git python nvidia-smi; do command -v "$tool" >/dev/null; done
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv
mkdir -p .runtime/{src,models,env,cache/tmp}
export TMPDIR="$ROOT/.runtime/cache/tmp"
export CONDA_PKGS_DIRS="$ROOT/.runtime/cache/conda"
export PIP_CACHE_DIR="$ROOT/.runtime/cache/pip"
export HF_HOME="$ROOT/.runtime/cache/hf"
if ! git lfs version >/dev/null 2>&1; then
    stage="데이터 디스크의 Git LFS"
    conda create -y -p "$ROOT/.runtime/env/transfer" --override-channels -c conda-forge git-lfs
    export PATH="$ROOT/.runtime/env/transfer/bin:$PATH"
fi
field() { python -c 'import json,sys; print(json.load(open("models.json"))[sys.argv[1]][sys.argv[2]])' "$1" "$2"; }

# Never install into a base environment or silently reuse a different checkout.
checkout() {
    local id=$1 dst=$2 sha
    sha=$(field "$id" code)
    if [[ ! -e "$dst" ]]; then
        git clone --no-checkout "https://github.com/$(field "$id" repo).git" "$dst"
        git -C "$dst" checkout --detach "$sha"
    fi
    [[ "$(git -C "$dst" rev-parse HEAD)" == "$sha" ]]
    if [[ "$id" == cosy ]]; then git -C "$dst" submodule update --init --recursive; fi
}

install_env() (
    set -Eeuo pipefail
    trap 'echo "환경 실패 [$stage] 줄 $LINENO" >&2' ERR
    name=$1; id=$2; version=$3
    envdir="$ROOT/.runtime/env/$name"
    src="$ROOT/.runtime/src/$name"
    stage="$name 저장소 고정"; checkout "$id" "$src"
    stage="$name Python $version"
    if [[ ! -x "$envdir/bin/python" ]]; then
        conda create -y -p "$envdir" --override-channels -c conda-forge "python=$version" pip ffmpeg sox
    fi
    export PATH="$envdir/bin:$PATH"
    stage="$name CUDA PyTorch"
    if [[ "$name" == qwen ]]; then
        python -m pip install --index-url https://download.pytorch.org/whl/cu124 torch==2.6.0 torchaudio==2.6.0
        stage="Qwen 고정 커밋 설치"; python -m pip install "$src"
    else
        python -m pip install --index-url https://download.pytorch.org/whl/cu121 torch==2.3.1 torchaudio==2.3.1
        stage="CosyVoice 고정 requirements"; python -m pip install -r "$src/requirements.txt"
    fi
    stage="$name GPU 확인"
    python -c 'import torch; assert torch.cuda.is_available(), "CUDA unavailable"'
)

snapshot() (
    set -Eeuo pipefail
    id=$1
    model=$(field "$id" model)
    dest="$ROOT/.runtime/models/$id"
    # Separate staging folders keep an interrupted mirror from contaminating a retry.
    if [[ -f "$dest/.kit-source.json" ]]; then
        git -C "$dest" lfs fsck
        exit
    fi
    [[ ! -e "$dest" ]]
    for provider in modelscope huggingface; do
        tmp=$(mktemp -d "$ROOT/.runtime/models/.$id-$provider-XXXXXX")
        if [[ "$provider" == modelscope ]]; then
            url="https://www.modelscope.cn/$model.git"; rev=HEAD
        else
            url="https://huggingface.co/$model"; rev=$(field "$id" hf)
            if [[ -r /etc/network_turbo ]]; then
                set +u
                source /etc/network_turbo >/dev/null
                set -u
            fi
        fi
        echo "[$id] $provider"
        if GIT_LFS_SKIP_SMUDGE=1 git clone --no-checkout "$url" "$tmp" &&
           GIT_LFS_SKIP_SMUDGE=1 git -C "$tmp" checkout --detach "$rev" &&
           git -C "$tmp" lfs install --local && git -C "$tmp" lfs pull && git -C "$tmp" lfs fsck &&
           [[ -n "$(git -C "$tmp" lfs ls-files)" ]]; then
            sha=$(git -C "$tmp" rev-parse HEAD)
            python -c 'import json,sys; json.dump(dict(provider=sys.argv[1],revision=sys.argv[2],model=sys.argv[3]),open(sys.argv[4],"x"))' "$provider" "$sha" "$model" "$tmp/.kit-source.json"
            mv -T "$tmp" "$dest"
            exit 0
        fi
        echo "[$id] $provider 실패. 부분 다운로드 위치 $tmp" >&2
    done
    exit 1
)

# Invoke each isolated stage with errexit enabled inside it, including on partial setup.
fail=0
set +e
install_env qwen design 3.12
qstatus=$?
install_env cosy cosy 3.10
cstatus=$?
for id in design custom cosy; do
    snapshot "$id"
    if (( $? != 0 )); then echo "[$id] 가중치 준비 실패" >&2; fail=1; fi
done
if (( qstatus || cstatus || fail )); then
    echo '일부 단계 실패. 위 단계 기록을 확인하세요. 준비된 후보는 run_all.py로 실행할 수 있습니다.' >&2
    exit 1
fi
echo '준비 완료. 다음 명령은 python run_all.py 입니다.'
