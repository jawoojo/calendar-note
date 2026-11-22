# AI_HANDOFF.md — Calendar Memo 작업 인수인계 & 살아있는 컨텍스트 문서

> **사용법:** 새로운 AI 세션이 시작될 때 이 파일(`AI_HANDOFF.md`)과 `prd.md`를 먼저 읽으세요.
> 작업이 끝날 때마다 **섹션 2(현재 상태 스냅샷)**와 **섹션 5(진행/다음 작업 메모)**를 최신 상태로 함께 갱신해 다음 세션으로 맥락을 이어갑니다.

---

## 1. 최우선 협업 규칙 (반드시 준수)

1. **매 수정마다 로컬 `git commit` 기본 수행**
   - 사용자가 별도 요청하지 않아도, 코드 수정 → `npm run build` → `npm test` 검증이 통과하면 **항상 의미 있는 커밋 메시지로 로컬 `git commit`**까지 완료합니다.
   - `git push` 및 `gh release create`(GitHub 배포)는 사용자가 명시적으로 요청할 때 수행합니다.
2. **CDD-LD (Comment-Driven Development & Living Documentation) 준수**
   - 수정한 블록에는 `[ID 번호] 요약 -> 의도/이유` 형식의 주석을 동반 갱신합니다.
   - 수정 요청받지 않은 다른 함수의 주석을 불필요하게 리팩토링하지 않습니다.
   - **ID 체계:**
     - `1.x`: 플러그인 진입점, 설정, i18n, 빌드 (`src/main.ts`, `src/settings.ts`, `src/types.ts`, `src/i18n.ts`, `esbuild.config.mjs`)
     - `2.x`: 날짜 유틸, 한국 오프라인 달력, Nager.Date 해외 공휴일 (`src/calendar/dateUtils.ts`, `koreanCalendar.ts`, `nagerHolidays.ts`)
     - `3.x`: 반복 일정 엔진 (`src/calendar/recurringEvents.ts`)
     - `4.x`: 볼트 파일 스토리지, 커스텀 포맷, 폴더 이동 자동 재매핑, 검색 (`src/storage/vaultSync.ts`)
     - `5.x`: 무한 스크롤 그리드 뷰, 탭 바, 전체 보기 필터, 검색 UI, 드래그 링크, 타이포그래피 격리 (`src/ui/calendarView.ts`, `highlightHelper.ts`, `styles.css`)
     - `6.x`: 단일/다중 팝오버 에디터, 크기 프리셋, 서식 툴바 (`src/ui/popoverEditor.ts`)
     - `7.x`: 2D 선택, 이어붙이기 복붙, 잘라내기, 이월, 셀 배경색, Undo/Redo (`src/editor/clipboardAndHistory.ts`)
     - `8.x`: 설정 모달 (`src/ui/modals.ts`)
3. **공개 저장소 개인정보 보호 (매우 중요)**
   - 이 저장소는 **Public GitHub (`jawoojo/calendar-memo`)**입니다.
   - 사용자의 개인 로컬 경로(macOS 유저명, 로컬 볼트 경로 등)를 코드·문서에 **절대 하드코딩하지 마세요**.
   - 로컬 테스트 볼트 자동 배포는 Git에서 무시되는 `.env`의 `OBSIDIAN_VAULT_PATH`를 통해 `esbuild.config.mjs`가 자동으로 읽습니다.
4. **한국 공휴일 오프라인 로직 보호**
   - 사용자가 명시적으로 요청하기 전까지 `KR` 모드의 내장 오프라인 공휴일/음력 계산 로직(`@hangukit/holidays-core` + `korean-lunar-calendar`)은 건드리지 않습니다.
5. **빌드 & 검증 명령어**
   - `npm run build` (`tsc -noEmit -skipLibCheck && node esbuild.config.mjs production` — 성공 시 `.env`의 로컬 테스트 볼트로 `main.js`, `manifest.json`, `styles.css` 자동 복사)
   - `npm test` (`vitest run` — 현재 18개 단위 테스트 전부 통과 유지)
   - 참고: 이 맥 환경에서 글로벌 `~/.npm` 캐시 권한 오류가 날 경우 `npm install --cache /tmp/npm-cache-calendar-memo` 사용.

---

## 2. 현재 프로젝트 상태 스냅샷 (최신 갱신: 2026-11-23)

- **GitHub 저장소:** `https://github.com/jawoojo/calendar-memo` (`Public`, `main` 브랜치, `gh` CLI 로그인 완료)
- **마지막 GitHub 푸시 및 Release:**
  - Release **`1.1.0`** (`https://github.com/jawoojo/calendar-memo/releases/tag/1.1.0`, 커밋 `6d95aa7`) — `main.js`, `manifest.json`, `styles.css` 첨부 완료 (BRAT 설치 가능).
- **현재 로컬 미푸시 커밋 (`origin/main` 대비 6건 ahead — 테스트 완료, 다음 릴리스 `1.2.0` 후보):**
  - `cff8112`: 전체 보기 표시 달력 ON/OFF 필터 바, 3px 초슬림 호버 스크롤바, 전체 달력 대상 색상 선택 메뉴
  - `cfec087`: 전체 달력에서 1개 달력만 색칠되어도 셀 전체를 덮지 않고 해당 달력 메모 블록만 틴트 적용
  - `72a7586`: 팝오버 크기 프리셋에 `전체`(전체화면) 추가 (`소 | 중 | 대 | 전체`)
  - `3876ae9`: 옵시디언 전역 글꼴 크기 변경 시 체크박스 크기 고정
  - `9a9a5c2`: 셀 내부 체크박스 왼쪽 과다 들여쓰기 제거
  - `84cbfff`: 셀 내부 글머리 기호 왼쪽 여백 축소 및 구분선(`---`) 상하 간격 고정
  - `640fd20`: `.cm-cell-preview` 및 `.cm-popover-editor-host` 옵시디언 마크다운 타이포그래피 변수·`rem` 마진 일괄 격리
- **단위 테스트 현황:** `tests/calendarMemo.test.ts` — **18 / 18 통과**

---

## 3. 아키텍처 & 핵심 파일 맵

| 파일 | 핵심 역할 |
|---|---|
| `src/main.ts` | 플러그인 진입점, 명령어(`open-or-focus-calendar-memo`, `toggle-calendar-memo`, 오늘 팝오버 등), 볼트 이벤트(`rename` 시 폴더 이동 자동 재매핑 포함), Nager.Date 해외 공휴일 동기화 |
| `src/types.ts` | `CalendarMemoSettings`, `CalendarTab`, `RecurringEvent`, `CustomHoliday`, `PopoverSizeConfig`, `CELL_COLOR_PRESETS` |
| `src/i18n.ts` | `auto` / `ko` / `en` UI 문자열 테이블 (`getStrings`) |
| `src/settings.ts` | 환경설정 탭 (언어, 주 시작 요일, 뷰포트 주 수, 음력, 국가 공휴일 & 캐시, 폴더 탭·반복 일정·휴일 관리) |
| `src/calendar/dateUtils.ts` | 타임존 안전 로컬 날짜 연산, 2D 좌표 변환, 커스텀 날짜 포맷 빌드/역파싱, 폴더 이동 재매핑, `obsidian://open` URI 파서 *(주의: `obsidian` import 금지 — 순수 모듈)* |
| `src/calendar/koreanCalendar.ts` | 한국 오프라인 공휴일/대체공휴일/기념일/음력 엔진 + 해외 국가 로컬 캐시 조회 분기 + 영업일 판별 |
| `src/calendar/nagerHolidays.ts` | `Nager.Date` 무료 API 조회(`requestUrl`), 110+개국 목록 로드 |
| `src/calendar/recurringEvents.ts` | 매일/매주/매월/매년/영업일 반복 일정 매칭, `ALL_TABS_ID` 전체 보기 지원 |
| `src/storage/vaultSync.ts` | 날짜별 `.md` CRUD, 빈 파일 생성 방지 및 전체 삭제 시 자동 삭제, 실시간 볼트 감시, 볼트 전체 날짜 검색 |
| `src/editor/clipboardAndHistory.ts` | 엑셀형 2D 선택, 내부 2D/외부 `[YYYY-MM-DD]\n내용` 클립보드, 이어붙이기 병합, 미완료 할 일(`- [ ]`) 추출, 그리드 Undo/Redo 스택 *(순수 모듈)* |
| `src/ui/calendarView.ts` | 무한 스크롤 그리드 뷰, 폴더 탭 바, 전체 보기 필터 바, 즉시 검색 바, 드래그 앤 드롭 링크, 컨텍스트 메뉴, 단축키 총괄 |
| `src/ui/popoverEditor.ts` | `CalendarPopoverEditor`(단일 셀, 네이티브 Live Preview 임베드, 소/중/대/전체 크기, 드래그 리사이즈/이동, 서식 툴바, 전체 보기 달력 전환 바) + `CalendarBatchPopover`(다중 날짜·다중 달력 공통 입력) |
| `src/ui/highlightHelper.ts` | 셀 미리보기 `<mark>` 이모지 접두어(`==🔵...==` 등) 초경량 색상 후처리기 |
| `src/ui/modals.ts` | `TabConfigModal`(경로 미입력 시 탭 이름 폴더 생성 vs 루트 선택), `RecurringEventsModal`, `CustomHolidaysModal` |
| `styles.css` | 라이트/다크 테마 공용 스타일, 셀 마크다운 타이포그래피 일괄 격리, 3px 호버 스크롤바, 팝오버/검색/필터 UI |

---

## 4. 이미 해결된 핵심 기술 함정 & 절대 되돌리면 안 되는 설계 결정 (Do NOT Break)

1. **옵시디언 `app.css` CSS 특이성 & 타이포그래피 변수 격리**
   - `button:not(.clickable-icon)`이 팔레트 버튼 색을 회색으로 덮어씀 → 스와치/칩 버튼엔 항상 `clickable-icon` 클래스와 높은 선택자 특이성(`button.cm-...`)을 사용.
   - `.markdown-rendered`는 전역 `--font-text-size`와 `rem`에 연동됨 → `.cm-cell-preview`(12px 기준)와 `.cm-popover-editor-host`(14px 기준)에서 모든 옵시디언 마크다운 변수(`--h1~h6-size`, `--checkbox-size`, `--list-indent`, `--p-spacing` 등)와 `hr`/`h1~h6`/`ul`/`li` 마진·패딩을 일괄 고정해 두었으므로 이를 깨뜨리지 말 것.
   - 셀 스크롤바는 `::-webkit-scrollbar-thumb { border: none !important }`까지 덮어써야 옵시디언 기본 12px 여백이 사라짐.
2. **한글 IME & 옵시디언 전역 단축키 충돌 방어**
   - 옵시디언 전역 키맵(`Cmd/Ctrl+Enter`, `Cmd/Ctrl+F`)보다 먼저 가로채기 위해 `window` 캡처 단계 리스너 + `Scope` 푸시를 병행 사용.
   - 한글 입력 중에는 `e.key`가 `"Process"`나 `"ㄹ"` 등으로 들어오므로 반드시 **`e.code` (`Enter`, `KeyF`, `KeyC`, `KeyX`, `KeyV`, `KeyZ`, `KeyY`, `Escape`)를 병행 검사**할 것.
   - 팝오버 닫기 직전 `document.activeElement.blur()`를 호출해 마지막 조합 중인 한글 음절을 확정 후 저장함.
3. **스크롤·포커스 충돌 방어**
   - 요일 헤더(`.cm-weekday-header`)는 `.cm-grid-scroll` **내부 `position: sticky`**로 유지해야 스크롤바 너비 오차 없이 7열 세로선이 정확히 일치함.
   - 모든 `gridScrollEl.focus()` 호출에는 반드시 **`{ preventScroll: true }`**를 전달할 것 (없으면 Chromium이 smooth scroll을 즉시 취소함).
   - 검색 점프 시 `jumpToDate(..., keepFocus = true)` 및 `rebuildAll(..., keepFocus = true)`를 유지해 검색창 `<input>` DOM 재생성·포커스 이탈(엔터로 노트가 열리는 버그)을 방지함.
4. **네이티브 Live Preview 에디터 추출 방식**
   - `app.embedRegistry.embedByExtension.md`에서 `Object.getPrototypeOf(Object.getPrototypeOf(embed.editMode)).constructor` (`ScrollableMarkdownEditor`)를 추출해 빈 날짜에서 임시 파일 없이 Live Preview를 마운트함 (실패 시 `WorkspaceLeaf` `MarkdownView` → `textarea` 3중 폴백).
5. **Vitest 단위 테스트 구조**
   - `obsidian` npm 패키지는 런타임 엔트리가 없는 타입 전용 패키지이므로, 단위 테스트 대상이 되는 순수 로직은 `obsidian`을 import하지 않는 모듈(`dateUtils.ts`, `koreanCalendar.ts`, `recurringEvents.ts`, `clipboardAndHistory.ts`, `highlightHelper.ts`, `i18n.ts`)에 배치할 것.
6. **사용자 확정 UX 정책 (되돌리지 말 것)**
   - 붙여넣기(`Cmd/Ctrl+V`)는 덮어쓰기가 아니라 **기존 내용 아래 이어붙이기(Append)** (빈 셀은 기존 메모 보존).
   - 다중 선택 공통 입력 팝오버는 **`Cmd/Ctrl+Enter` 또는 적용 클릭 시에만 저장**, 창 바깥 클릭/ESC 시 저장 없이 즉시 닫힘.
   - `전체` 달력 셀 색상은 **상단 멀티 컬러 띠 사용 안 함**, **셀 전체 덮기 사용 안 함** → 각 달력 메모 블록(`.cm-all-tab-block`)에만 배경 틴트 표시 + 색 클릭 시 대상 달력 선택 메뉴 표시.

---

## 5. 다음 AI에게 전달할 메모 / 향후 작업 후보

- **배포 대기 상태:** 현재 로컬 `main`에 `1.1.0` 이후 개선 커밋 7건(`cff8112` ~ `640fd20`)이 쌓여 있습니다. 사용자가 추가 수정을 마치거나 배포를 요청하면 `manifest.json` / `package.json` / `versions.json`을 `1.2.0`으로 올리고 `git push` + `gh release create 1.2.0 main.js manifest.json styles.css`로 배포하면 됩니다.
- **향후 논의/확장 아이디어 (요청 시 진행):**
  - 캘린더 셀 글씨 크기 사용자 설정 슬라이더(현재 CSS 변수가 일괄 스코핑되어 있어 추가 매우 쉬움)
  - 탭별 데일리 노트 템플릿 자동 채우기 (빈 파일 방지 원칙 유지)
  - `.ics` (iCalendar) 파일/URL 공휴일·학사일정 가져오기
  - 옵시디언 공식 커뮤니티 플러그인 스토어 PR 제출 준비 (영문 README 보강, `manifest.json` `author`/`authorUrl` 정리 등)
- **사용자 작업 메모 (여기에 다음 요청이나 메모를 자유롭게 적어 두세요):**
  - *(비어 있음)*
