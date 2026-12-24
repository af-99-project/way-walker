# CLAUDE.md

이 파일은 Claude Code가 이 저장소에서 작업할 때 참고하는 가이드입니다.

## 프로젝트 개요

교회 청년부("청년여호수아") 주보/안내 웹사이트. 모바일 우선 단일 페이지(공개)와 Firestore 데이터를 편집하는 관리자 화면으로 구성됩니다.

- React 18 + Vite 6 + TypeScript(느슨한 설정) + SWC
- Firebase (Firestore / Auth / Analytics)
- Tailwind CSS v4 + shadcn/ui(Radix) 컴포넌트
- 네이버 지도, AOS 스크롤 애니메이션, react-calendar

## 명령어

```bash
yarn            # 의존성 설치
yarn dev        # 개발 서버 (운영 Firestore 에 붙습니다)
yarn build      # 프로덕션 빌드 -> dist/

# 로컬 에뮬레이터 (운영 Firestore 를 건드리지 않음). Java 필요.
yarn emulators  # 터미널 A — auth(9099) + firestore(8080)
yarn seed       # 터미널 B — 에뮬레이터 초기화 + 테스트 데이터
yarn dev:local  # 터미널 C — 에뮬레이터에 붙는 개발 서버
yarn test:rules # firestore.rules 테스트 23개
```

린트·타입체크 스크립트는 없습니다. `.eslintrc.json`과 `.prettierrc`가 있지만 eslint/prettier/typescript는 devDependencies에 없어 실행되지 않습니다(`node_modules/.bin`에 바이너리 없음).

유일한 자동 테스트는 `yarn test:rules`(보안 규칙)입니다. 나머지 변경 검증은
`yarn build`와 브라우저 확인입니다.

## 반드시 알아야 할 함정

### 1. `vite.config.js`가 실제 설정이고 `vite.config.ts`는 무시됨

두 파일이 모두 존재하는데, Vite의 설정 파일 탐색 순서가 `vite.config.js` → `.mjs` → `.ts` 순이라 **`.js`만 적용**됩니다. `.ts`에 적힌 `server.port: 3000`, `build.outDir: "build"`는 동작하지 않고, 빌드 결과는 기본값인 `dist/`로 나옵니다. 설정을 바꿀 때는 `vite.config.js`를 고치세요. (`vite.config.ts`는 혼란의 원인이라 정리 대상입니다.)

### 2. CSS 구조 — 어느 파일에 쓸지

```
src/index.css          Tailwind 엔트리. @import 와 @source 뿐
src/styles/theme.css   디자인 토큰 (스티치 기준). 색·간격·서체는 여기서
src/styles/globals.css 레거시 shadcn 토큰. 미사용이지만 ui/ 때문에 유지
src/styles/custom.css  손으로 쓴 커스텀 CSS (#header, .bottomNavbar, .fixBtn ...)
src/styles/Admin.css   관리자 화면 전용. 관리자 컴포넌트가 개별 import
```

Tailwind v4는 `@tailwindcss/vite` 플러그인이 소스를 스캔해 **빌드할 때마다 유틸리티를 생성**합니다. JSX에 어떤 Tailwind 클래스를 써도 바로 적용됩니다. `src/test/`(스티치 디자인 원본)는 `@source not`으로 스캔에서 제외돼 있습니다.

커스텀 CSS는 `styles/custom.css`에 추가하세요. 이 파일은 `@layer` 밖에 있어서 Tailwind 유틸리티보다 항상 우선합니다 — 유틸리티로 덮어쓰려 해도 안 되면 여기에 같은 선택자가 있는지 확인하세요.

**클래스명은 반드시 소스에 완전한 문자열로 적어야 합니다.** Tailwind는 파일 텍스트를 그대로 스캔하므로 `` `text-${color}-600` `` 같은 조합은 인식하지 못합니다. 조건부로 쓸 때는 지금 코드처럼 완성된 클래스 문자열을 매핑해 두세요.

```jsx
const colorMap = { blue: "bg-blue-100 text-blue-700" };  // ✅
```

### 3. `src/firbase.js` — 파일명 오타가 그대로 쓰이고 있음

`firebase`가 아니라 `firbase`입니다. 전 컴포넌트가 `@/firbase` 또는 `../firbase`로 import하므로 이름을 고치려면 전체를 함께 바꿔야 합니다.

### 4. 운영 Firestore에 바로 붙습니다

로컬/개발용 분리 프로젝트가 없습니다. `yarn dev` 로 띄우면 **운영 Firestore** 에 붙어서,
관리자 화면을 실행·테스트하면 실제 데이터가 수정·삭제됩니다.

쓰기를 건드리는 작업은 `yarn dev:local`(에뮬레이터)을 쓰세요. 공개 페이지도
마찬가지입니다 — 로그인된 상태로 「이 이름으로 시작하기」를 누르면 운영
`attendance_claims` 에 실제 문서가 생깁니다(실제로 한 번 겪었습니다).

에뮬레이터에 붙었는지는 브라우저 콘솔의
`[firbase] 에뮬레이터에 연결했습니다` 로 확인합니다. 이 로그가 없으면 운영입니다.

### 5. `firestore.rules`는 저장소에만 있고, 적용은 따로 해야 함

파일을 고쳐도 **운영에 자동 반영되지 않습니다.** Firebase 콘솔(Firestore > 규칙)에
붙여넣고 게시하거나 `firebase deploy --only firestore:rules` 를 실행해야 합니다.
콘솔 규칙 페이지 왼쪽에 버전 기록이 남아 롤백은 한 번에 됩니다.

고친 뒤에는 반드시 `yarn test:rules` 를 돌리세요. 에뮬레이터가 실제로 허용/거부를
확인해 줍니다. 과거에 **관리자 대리 체크가 막히는 버그**를 이 테스트가 잡았습니다.

### 6. 익명 로그인을 쓰므로 `request.auth != null` 로 관리자를 판별하면 안 됨

공개 페이지 방문자는 주보를 모으기 위해 익명으로 로그인됩니다. 규칙에서는 반드시
`isAdmin()`(= `sign_in_provider == 'password'`)을 쓰세요. 같은 이유로
`routes/RequireAuth.tsx` 가 `user.isAnonymous` 를 걸러 `/admin` 접근을 막습니다.

## 구조

```
src/
  main.tsx              진입점 (index.css import)
  App.tsx               AuthProvider > BrowserRouter > Router
  routes/Router.tsx     라우트 정의
  routes/RequireAuth.tsx  로그인 안 됐으면 /admin/login으로
  context/AuthProvider.tsx  Firebase onAuthStateChanged 래핑
  firbase.js            Firebase 초기화 + firestore 함수 재export
  components/           공개 페이지 섹션 (WorshipOrder, WeeklySchedule, ...)
  components/common/    Header, Footer, Main, BottomNav, NaverMap, FixBtn
  components/admin/     관리자 화면 (*Admin.tsx, AdminLayout, LoginPage)
  components/ui/        shadcn/ui 생성 컴포넌트 — 직접 수정 지양
  hook/                 usePrayerTopics, useDnD
  lib/attendance.ts     주보 모으기 공용 유틸 (일요일 날짜, 시간 창, 위치, 마을 명단)
  styles/               globals.css(토큰), custom.css(커스텀), Admin.css(관리자)
  types/                외부 라이브러리 d.ts

firestore.rules         보안 규칙 원본. 적용은 콘솔/CLI 에서 따로 해야 반영됨
firebase.json           에뮬레이터 포트 설정
scripts/test-rules.mjs  보안 규칙 테스트 23개
scripts/seed-emulator.mjs  에뮬레이터 초기화 + 테스트 데이터
```

라우트:

| 경로 | 화면 |
| --- | --- |
| `/` | `components/common/Main.tsx` — 공개 페이지, 섹션 컴포넌트를 순서대로 나열 |
| `/admin/login` | 로그인 |
| `/admin`, `/admin/*` | 관리자 (RequireAuth 보호, AdminLayout 아래 중첩) |

공개 페이지에 섹션을 추가하려면 `components/`에 컴포넌트를 만들고 `common/Main.tsx`의 `<main>` 안에 배치합니다. 하단 내비게이션으로 스크롤 이동이 필요하면 `Main.tsx`의 `sectionRefs`에 ref를 추가해 `elementRef` prop으로 넘기세요.

관리자 페이지를 추가하려면 `components/admin/`에 파일을 만들고 `routes/Router.tsx`의 `/admin` 중첩 라우트와 `AdminNav`에 등록합니다.

## 알려진 기술 부채와 정리 방침

2026-12-22 기준. UI 개편(스티치 디자인 적용)과 함께 정리 중입니다.

### 디자인 시스템이 두 벌 겹쳐 있음

Figma Make에서 시작된 흔적으로 shadcn 체계가 들어와 있지만 **쓰이지 않습니다.**

- `src/components/ui/` 46개 컴포넌트 → 외부에서 import 0건
- `globals.css`의 토큰(`--primary`, `--muted`, `--card` 등) → `bg-primary` 류 사용 0회
- 대신 `text-gray-700` 같은 직접 색상이 141곳

**방침:** `ui/`와 radix 의존성은 당분간 **보류**(삭제하지 않음). 다만 새 코드에서 가져다 쓰지는 마세요. Tailwind가 이 폴더까지 스캔하느라 CSS가 불필요하게 커지는 비용은 감수 중입니다.

### 색은 토큰으로 모읍니다

**`styles/theme.css`의 토큰을 쓰세요.** 스티치 디자인 기준 Material Design 3 체계입니다.

```
색    bg-surface, bg-surface-container-lowest, text-on-surface, text-on-surface-variant,
      bg-primary-container, text-on-primary-container, border-outline-variant, border-outline
간격  px-page-margin, py-section, gap-gutter-xs|sm|md|lg|xl
서체  font-display|headline|title|body|label|mono
크기  text-display-lg, text-headline-lg|md, text-title-lg|md, text-body-lg|md,
      text-label-lg|sm, text-mono-sm
모서리 rounded-xs|sm|md|lg|full
모션  duration-state-change, ease-state-change
```

`bg-[#1a2b3c]`나 `text-gray-700` 직접 지정은 피합니다. 기존 141곳은 섹션을 개편할 때 함께 토큰으로 옮깁니다.

### 서체 — Paperlogy는 제목에만

| 토큰 | 폰트 | 용도 |
| --- | --- | --- |
| `font-display`, `font-headline` | Paperlogy | 제목 |
| `font-title`, `font-body`, `font-label` | Pretendard Variable | 본문·라벨 |
| `font-mono` | Source Code Pro | 숫자·시간 (`tabular-nums`와 함께) |

**Paperlogy를 동적 데이터(Firestore 값, 사용자 입력)에 쓰지 마세요.** 한글 11,172 음절이 전부 cmap에 등록돼 있는데 그중 **8,392자가 빈 글리프**입니다(실제 글리프는 KS X 1001 완성형 2,780자뿐). cmap에 있으니 브라우저가 대체 폰트로 넘어가지 않고 **그대로 공백으로 그립니다.**

현재 프로젝트 안의 한글 395자는 전부 정상 출력되는 것을 확인했습니다. 하지만 섬김이 이름이나 기도제목처럼 바깥에서 들어오는 글자는 보장할 수 없으니 본문 토큰(Pretendard)을 쓰세요. Pretendard는 11,172자 전체를 지원합니다.

둘 다 SIL OFL 1.1이고 jsDelivr CDN에서 받습니다(`index.html`).

### 아이콘은 Material Symbols

`components/common/Icon.tsx`를 쓰세요. 크기는 `text-*`로 조절합니다.

```jsx
<Icon name="menu_book" className="text-label-sm" />
```

**새 아이콘을 쓰려면 `index.html`의 `icon_names=` 목록에 이름을 추가해야 합니다.** 전체 세트는 수백 KB라 쓰는 것만 서브셋으로 받습니다. 목록에 없으면 아이콘 자리에 이름 텍스트가 그대로 보입니다.

`lucide-react`는 아직 10개 컴포넌트에 남아 있습니다. 해당 섹션을 개편할 때 `Icon`으로 교체합니다.

### UI 개편 진행 상황 (2026-12-22)

메인 페이지 **전 섹션 변환 완료**. Header, TopVisual, WorshipOrder, PrayerLead, WeeklySchedule,
Announcements, CleaningSection, PrayerRequest, reader(섬김이), VilageIntro, OnlineGiving,
ContactSection, Footer, BottomNav — 모두 토큰 기반입니다. `custom.css`는 762 → 328줄로 줄었습니다.

남은 것:

- **관리자 화면(`components/admin/`)은 손대지 않았습니다.** `styles/Admin.css` 1,053줄 그대로입니다
- `LiveStream`, `SermonSection`, `Navigation`, `PrayerShare`, `Ad` — `Main.tsx`에서 렌더되지 않는 죽은 컴포넌트입니다. 하드코딩 색상이 남아 있지만 화면에 나오지 않습니다
- `FixBtn`은 스티치 디자인에 없어서 기존 스타일 유지 중입니다
- `VilageIntro.tsx`의 `villages` 상수가 미사용 상태가 됐습니다(색상 매핑에만 쓰였음). 실제 멤버 이름이 들어 있으니 삭제 여부는 확인 후 결정하세요

### 개편 완료 섹션에는 `data-restyled`

`custom.css`의 `.main_conts > section:not([data-restyled])`가 개편 전 섹션에 `padding:40px 16px`을 먹입니다. 레이어 밖이라 Tailwind 유틸리티를 이깁니다. 개편한 섹션에는 `data-restyled`를 달아 이 규칙에서 빼세요. **전 섹션 개편이 끝나면 이 규칙과 속성을 모두 삭제합니다.**

### 기타

- `.pl-50px`, `.max-w-680px`, `.word-break`, `.h-fit` — Tailwind처럼 생겼지만 `custom.css`의 커스텀 클래스입니다. 새로 만들지 마세요
- 인라인 `style={{}}` 17곳(주로 관리자 화면) — 손대는 김에 클래스로 옮기면 좋습니다
- `custom.css`의 `!important` 6개는 react-calendar 덮어쓰기용이라 유지합니다

### UI 개편 작업 방식

1. 구조·props·Firestore 호출은 **건드리지 않고** `className`과 CSS만 변경
2. 스티치 HTML의 `<div>` 중첩을 그대로 따라가지 않고, 기존 JSX에 스타일만 입힘
3. 한 섹션 끝낼 때마다 그 섹션이 쓰던 `custom.css` 규칙을 함께 삭제

## 주보 모으기

공개 페이지에서 본인이 직접 주보를 모으고, 관리자에서 통계를 봅니다.
사용자에게 로그인 화면은 없습니다 — 이름을 한 번 고르면 기기에 기억됩니다.

**모을 수 있는 조건** (전부 보안 규칙이 서버에서 판정)

1. 그 주일의 열린 시간 안. 기본 14:00~16:00, `request.time` 기준이라 폰 시계를 바꿔도 소용없음
2. 교회 GPS 사각형 안
3. 익명 로그인 상태이고, 그 이름을 선점한 기기일 것

**요일·시각을 규칙 안에서 계산하지 않습니다.** 미리 저장해 둔 두 타임스탬프와
비교만 합니다. 규칙에 삼각함수가 없어 위치도 원이 아니라 사각형입니다.
검증하기 어려운 산술을 규칙에 넣지 않는다는 방침입니다.

| 화면 | 경로 |
| --- | --- |
| 공개 수집판 | `components/Bulletin.tsx` — 열린 시간에만 렌더됨 |
| 관리자 체크 | `components/admin/AttendanceAdmin.tsx` — 연간/주간 시간 창, 위치 범위, 대리 체크, 기기 해제 |
| 관리자 통계 | `components/admin/AttendanceStatsAdmin.tsx` |

**운영 시 알아둘 것**

- 연초에 관리자 「연간 설정」에서 그 해 주일을 한 번 열어야 합니다. 안 열면 전부 거부
- 실내 GPS 오차로 실패하는 사람은 관리자가 대리 체크해 줍니다
- 위치 범위(반경)는 관리자 화면에서 바꾸면 즉시 반영됩니다. 재배포 불필요
- 기기를 바꾸면 선점이 남아 못 모읍니다 → 명단에서 「기기 해제」

## 데이터 (Firestore)

컬렉션: `worship_info`(예배 순서), `calendarEvents`(일정), `team`(마을/팀), `member`(멤버), `ads`(광고/공지), `prayerTopics`, `prayerSchedule`, `standby`, `cleaning`, `live`(단일 문서 `live/current`).

주보 모으기용: `attendance`(주일별 시간 창 + 하위 `members`), `attendance_claims`(이름 선점), `attendance_config/geo`(교회 위치 사각형).

`prayer_requests`는 **이 저장소 코드가 쓰지 않습니다.** 2026년 2월 테스트 흔적으로 보이며, 규칙에서 관리자 전용으로 막아 뒀습니다.

데이터 접근 패턴은 컴포넌트 안에서 `useEffect` → `getDocs` → `useState` 직접 호출입니다. 별도 API 레이어나 react-query 같은 캐싱 계층은 없습니다. 새 코드도 이 방식에 맞추세요.

## 환경 변수

`.env` (gitignore 대상, 커밋 금지):

```
VITE_APP_APIKEY
VITE_APP_AUTHDOMAIN
VITE_APP_PROJECTID
VITE_APP_STORAGEBUCKET
VITE_APP_MESSAGINGSENDERID
VITE_APP_APPID
VITE_APP_MEASUREMENTID
VITE_NAVER_MAPS_KEY_ID
```

값은 실제 키이므로 대화·커밋·문서에 그대로 옮기지 마세요.

## 코드 스타일

- 함수형 컴포넌트만 사용. 공개 섹션은 named export(`export function WorshipOrder`), 관리자 화면은 default export가 많습니다 — 주변 파일을 따르세요.
- import는 `@/` 별칭(= `src/`) 사용. 단, 일부 공개 컴포넌트는 상대경로(`../firbase`)를 쓰고 있어 혼재합니다.
- 주석·alert·에러 메시지는 한국어.
- 스타일: 공개 페이지는 Tailwind 클래스, 관리자 화면은 `styles/Admin.css`의 일반 CSS 클래스.
- TypeScript는 느슨합니다(`any` 다수, 빌드 시 타입 체크 없음). 기존 코드 수준에 맞추되 새로 쓰는 타입은 가능하면 명시하세요.
- Prettier 설정: 2칸 들여쓰기, 큰따옴표, 세미콜론, 100자.

## 배포

SPA 리라이트 설정이 Netlify(`public/_redirects`)와 Vercel(`vercel.json`) 양쪽에 있습니다.

운영 호스트는 **`youthgeneration.netlify.app`** 이고, **`dist` 브랜치에 푸시하면 배포**됩니다
(2026-12-24 확인 — `dist` 에 푸시한 뒤 해당 주소에서 변경이 반영된 것을 봤습니다).

기본 브랜치는 `feat/init`이지만 작업·배포는 `dist` 에서 이뤄지고 있습니다.

보안 규칙(`firestore.rules`)은 이 배포에 포함되지 않습니다. 콘솔이나 CLI 로 따로 게시하세요.
