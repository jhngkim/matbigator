#!/bin/bash
# 앱폴더의 파일을 웹 주소에 올린다: bash tools/publish.sh 앱폴더 "무엇을 바꿨는지"
set -euo pipefail
src=$(realpath "$1")
cd "$(dirname "$0")/.."
git pull -q --rebase --autostash origin main
python3 tools/web.py "$src"
git add -A
if git diff --cached --quiet; then echo "바뀐 것이 없습니다"; exit 0; fi
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "$2" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
git push -q origin HEAD:main
echo "올렸습니다. 1~2분 뒤 https://jhngkim.github.io/matbigator/ 에 나옵니다"
