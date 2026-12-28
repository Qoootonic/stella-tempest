#!/bin/sh
# ゲームを直したら実行して、Windows版を作り直す（Goが必要）
cd "$(dirname "$0")" || exit 1
cp ../../index.html game.html
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o ../../download/StellaTempest.exe .
rm game.html
