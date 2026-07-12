#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLIST_LABEL="com.memobot.notion"
PLIST_DEST="/Library/LaunchDaemons/${PLIST_LABEL}.plist"
NODE_PATH="$(command -v node || true)"
CURRENT_USER="$(whoami)"

if [ -z "$NODE_PATH" ]; then
  echo "node 실행 파일을 찾을 수 없습니다. Node.js를 먼저 설치하세요." >&2
  exit 1
fi

if [ ! -f "$APP_DIR/.env" ]; then
  echo "$APP_DIR/.env 파일이 없습니다. .env.example을 복사해서 값을 채운 뒤 다시 실행하세요." >&2
  exit 1
fi

mkdir -p "$APP_DIR/logs"

echo "npm install 실행 중..."
(cd "$APP_DIR" && npm install --omit=dev)

TMP_PLIST="$(mktemp)"
sed \
  -e "s|__USER__|${CURRENT_USER}|g" \
  -e "s|__NODE_PATH__|${NODE_PATH}|g" \
  -e "s|__APP_DIR__|${APP_DIR}|g" \
  "$APP_DIR/launchd/${PLIST_LABEL}.plist" > "$TMP_PLIST"

echo "LaunchDaemon을 설치하려면 관리자 권한이 필요합니다."
sudo cp "$TMP_PLIST" "$PLIST_DEST"
sudo chown root:wheel "$PLIST_DEST"
sudo chmod 644 "$PLIST_DEST"
rm -f "$TMP_PLIST"

sudo launchctl bootout system "$PLIST_DEST" 2>/dev/null || true
sudo launchctl bootstrap system "$PLIST_DEST"
sudo launchctl enable "system/${PLIST_LABEL}"

echo ""
echo "설치 완료! Mac mini가 부팅되면 자동으로 봇이 시작되고, 꺼져 있던 동안 쌓인 텔레그램 메시지도 켜지는 즉시 처리됩니다."
echo ""
echo "상태 확인: sudo launchctl print system/${PLIST_LABEL}"
echo "로그 위치:"
echo "  ${APP_DIR}/logs/app.log"
echo "  ${APP_DIR}/logs/launchd.out.log"
echo "  ${APP_DIR}/logs/launchd.err.log"
