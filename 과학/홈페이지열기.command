#!/bin/bash
# 더블클릭하면 이 폴더로 로컬 서버를 켜고 크롬으로 홈페이지를 열어요.
# (문제 CSV 파일을 읽으려면 file:// 이 아니라 서버 주소로 열어야 해요.)
# 끝낼 때는 이 터미널 창을 닫거나 Ctrl+C 를 누르세요.
cd "$(dirname "$0")"
PORT=8000
open -a "Google Chrome" "http://localhost:$PORT/index.html"
python3 -m http.server $PORT
