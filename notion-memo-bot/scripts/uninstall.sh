#!/usr/bin/env bash
set -euo pipefail

PLIST_LABEL="com.memobot.notion"
PLIST_DEST="/Library/LaunchDaemons/${PLIST_LABEL}.plist"

sudo launchctl bootout system "$PLIST_DEST" 2>/dev/null || true
sudo rm -f "$PLIST_DEST"

echo "LaunchDaemon 제거 완료. 봇이 더 이상 자동으로 실행되지 않습니다."
