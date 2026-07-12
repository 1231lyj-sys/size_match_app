# Notion Memo Bot

텔레그램으로 메모를 보내면 Claude가 내용을 읽고 카테고리를 스마트하게 분류해서 Notion 데이터베이스에 자동 저장하는 상시 구동 봇입니다. 맥미니에서 24시간 서비스로 돌아가며, 맥미니가 꺼져 있는 동안 보낸 메모도 다시 켜지면 자동으로 처리됩니다.

## 동작 방식

1. 텔레그램으로 메모를 보낸다.
2. 맥미니에서 상시 실행 중인 봇이 메시지를 받는다 (맥미니가 꺼져 있었다면, 텔레그램 서버가 메시지를 보관하고 있다가 봇이 다시 온라인이 되는 순간 전달한다).
3. 봇이 Claude API에 메모 내용을 보내 카테고리와 제목을 판단한다.
4. 결과를 Notion 데이터베이스에 새 페이지로 저장한다.
5. 텔레그램으로 저장 완료 메시지를 회신한다.
6. launchd가 봇 프로세스를 감시하다가, 맥미니 부팅/로그인 시 자동으로 봇을 다시 띄우고 크래시 시 재시작한다.

## 사전 준비물

- 맥미니 (Node.js 18 이상 설치)
- 텔레그램 계정
- Notion 계정
- Anthropic API 키 (https://console.anthropic.com 에서 발급)

## 1. Notion 데이터베이스 만들기

1. Notion에서 새 페이지를 만들고 "데이터베이스 - 전체 페이지"를 추가합니다.
2. 아래와 같은 속성(Properties)을 만듭니다.

   | 속성 이름 | 타입 |
   |---|---|
   | Name | 제목(Title) — 데이터베이스 생성 시 기본으로 있는 제목 속성 이름을 `Name`으로 사용 |
   | Category | 셀렉트(Select) |
   | Content | 텍스트(Text) |
   | Source | 셀렉트(Select) |
   | Date | 날짜(Date) |

   `Category`의 옵션 값은 미리 만들어두지 않아도 됩니다. Notion은 API로 처음 보는 셀렉트 값이 들어오면 자동으로 옵션을 추가합니다.

3. 데이터베이스 페이지 우측 상단 `···` → `Copy link`로 URL을 복사합니다. URL에서 `https://www.notion.so/(워크스페이스)/` 다음에 나오는 32자리 문자열이 데이터베이스 ID입니다.

   예: `https://www.notion.so/myspace/1a2b3c4d5e6f7089a0b1c2d3e4f56789?v=...`
   → 데이터베이스 ID: `1a2b3c4d5e6f7089a0b1c2d3e4f56789`

## 2. Notion Integration(내부 통합) 만들기

1. https://www.notion.so/my-integrations 접속 → `New integration` 클릭
2. 이름(예: `memo-bot`)을 입력하고 연결할 워크스페이스를 선택 후 생성합니다.
3. 생성된 `Internal Integration Secret` 값을 복사해둡니다 (이게 `NOTION_API_KEY`).
4. 1번에서 만든 데이터베이스 페이지로 돌아가서 우측 상단 `···` → `Connections`(또는 `Add connections`) → 방금 만든 integration을 검색해서 연결합니다. 이 단계를 빠뜨리면 API 호출 시 권한 오류가 납니다.

## 3. 텔레그램 봇 만들기

1. 텔레그램에서 `@BotFather`를 검색해 대화를 시작합니다.
2. `/newbot` 입력 → 이름과 사용자명을 정해줍니다.
3. 발급된 토큰을 복사해둡니다 (이게 `TELEGRAM_BOT_TOKEN`).
4. `@userinfobot`을 검색해 대화를 시작하면 본인의 텔레그램 사용자 ID(숫자)를 알려줍니다. 이 값을 `TELEGRAM_ALLOWED_USER_ID`로 사용합니다. (이 값을 설정해야 본인 외의 사람이 봇에게 메시지를 보내도 무시됩니다.)
5. 방금 만든 봇과의 대화창에서 아무 메시지나 한 번 보내서 대화를 시작해둡니다 (봇이 나에게 먼저 말을 걸 수는 없기 때문에 필요합니다).

## 4. Anthropic API 키 발급

https://console.anthropic.com 에서 API 키를 발급받아 `ANTHROPIC_API_KEY`로 사용합니다.

## 5. 설치 및 환경변수 설정

```bash
cd notion-memo-bot
cp .env.example .env
```

`.env` 파일을 열어 위에서 발급받은 값들을 채워 넣습니다.

```
TELEGRAM_BOT_TOKEN=여기에_텔레그램_봇_토큰
TELEGRAM_ALLOWED_USER_ID=여기에_내_텔레그램_숫자_ID
ANTHROPIC_API_KEY=여기에_anthropic_API_키
CLAUDE_MODEL=claude-sonnet-5
NOTION_API_KEY=여기에_notion_integration_secret
NOTION_DATABASE_ID=여기에_데이터베이스_ID
ALLOW_NEW_CATEGORIES=true
```

의존성을 설치합니다.

```bash
npm install
```

## 6. 로컬에서 테스트 실행

```bash
npm start
```

텔레그램으로 봇에게 메모를 하나 보내봅니다. 정상 동작하면 "✅ [카테고리] 로 저장했어요" 메시지가 오고, Notion 데이터베이스에 새 페이지가 생성됩니다. 확인 후 `Ctrl+C`로 종료합니다.

## 7. 맥미니에 상시 서비스로 등록하기 (launchd)

`.env` 설정과 로컬 테스트가 끝났다면, launchd에 `LaunchDaemon`으로 등록해 맥미니가 켜져 있는 동안 항상 실행되고, 부팅 시 (로그인 여부와 상관없이) 자동으로 시작되도록 설정합니다.

```bash
./scripts/install.sh
```

관리자 비밀번호를 요구하며 (LaunchDaemon은 `/Library/LaunchDaemons`에 설치되어 sudo 권한이 필요합니다), 완료되면 다음을 수행합니다.

- `npm install`로 의존성 설치
- `launchd/com.memobot.notion.plist` 템플릿에 실제 node 경로/앱 경로/사용자명을 채워 `/Library/LaunchDaemons/com.memobot.notion.plist`로 복사
- `launchctl bootstrap`으로 서비스 등록 및 즉시 시작

등록 후에는 맥미니가 재부팅되거나 절전에서 깨어나도 자동으로 봇이 실행됩니다. 맥미니 전원이 꺼져 있는 동안 보낸 메모는 텔레그램 서버가 보관하고 있다가, 봇이 다시 폴링을 시작하는 즉시 순서대로 전달되어 처리됩니다.

### 상태 확인 / 재시작

```bash
sudo launchctl print system/com.memobot.notion   # 상태 확인
sudo launchctl kickstart -k system/com.memobot.notion  # 강제 재시작
```

### 제거

```bash
./scripts/uninstall.sh
```

## 카테고리 커스터마이징

`categories.json`에서 기본 카테고리 목록을 자유롭게 수정할 수 있습니다.

```json
[
  "할일",
  "아이디어",
  "업무",
  "학습",
  "쇼핑",
  "건강",
  "일정",
  "개인"
]
```

`ALLOW_NEW_CATEGORIES=true`(기본값)로 설정하면, 목록에 딱 맞는 카테고리가 없을 때 Claude가 새 카테고리를 스스로 만들어 저장합니다 (예: "여행"). `false`로 설정하면 목록에 없는 내용은 모두 "기타"로 분류됩니다. 새로 만들어진 카테고리를 `categories.json`에 추가해두면 다음부터는 기존 카테고리처럼 우선적으로 활용됩니다. 파일을 수정한 뒤에는 서비스를 재시작해야 반영됩니다 (`sudo launchctl kickstart -k system/com.memobot.notion`).

## 로그 / 트러블슈팅

- `logs/app.log` : 메모 처리 성공/실패, 접근 차단 로그
- `logs/launchd.out.log`, `logs/launchd.err.log` : 프로세스 표준 출력/에러 (launchd로 실행했을 때만 생성)

자주 발생하는 문제:

- **봇이 반응하지 않음** → `.env`의 `TELEGRAM_ALLOWED_USER_ID`가 실제 내 ID와 일치하는지 확인 (`@userinfobot`으로 재확인).
- **Notion 저장 시 오류** → 데이터베이스에 Integration을 연결(Connect)했는지, 속성 이름(`Name`, `Category`, `Content`, `Source`, `Date`)과 타입이 정확히 일치하는지 확인.
- **launchd로 실행이 안 됨** → `sudo launchctl print system/com.memobot.notion`으로 상태 확인 후 `logs/launchd.err.log` 확인. `.env` 파일 경로가 `notion-memo-bot` 폴더 안에 있는지 확인 (WorkingDirectory 기준으로 dotenv가 로드됨).

## 보안 주의사항

- `.env` 파일에는 API 키/토큰이 평문으로 저장됩니다. 저장소에 커밋되지 않도록 `.gitignore`에 포함되어 있으니 그대로 유지하세요.
- `TELEGRAM_ALLOWED_USER_ID`를 반드시 설정해 본인 외의 사용자가 봇을 사용하지 못하도록 하세요.
