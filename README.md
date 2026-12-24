# 청년여호수아 주보 웹

교회 청년부 주보/안내 웹사이트. 예배 순서, 주간 일정, 공지, 기도제목, 마을 소개 등을 한 페이지에서 보여주고, 관리자 화면에서 그 내용을 직접 편집합니다.

## 기술 스택

- React 18, Vite 6, TypeScript, SWC
- Firebase — Firestore(데이터), Auth(관리자 로그인), Analytics
- Tailwind CSS v4, shadcn/ui(Radix UI)
- react-router-dom 7, react-calendar, AOS, 네이버 지도

## 시작하기

```bash
yarn
yarn dev
```

실행 전에 프로젝트 루트에 `.env`를 만들고 아래 키를 채웁니다. 값은 Firebase 콘솔과 네이버 클라우드 플랫폼에서 발급받습니다.

```
VITE_APP_APIKEY=
VITE_APP_AUTHDOMAIN=
VITE_APP_PROJECTID=
VITE_APP_STORAGEBUCKET=
VITE_APP_MESSAGINGSENDERID=
VITE_APP_APPID=
VITE_APP_MEASUREMENTID=
VITE_NAVER_MAPS_KEY_ID=
```

`.env`는 커밋하지 않습니다.

## 명령어

| 명령 | 설명 |
| --- | --- |
| `yarn dev` | 개발 서버 실행 |
| `yarn build` | 프로덕션 빌드 (`dist/`) |

## 화면

- `/` — 공개 페이지. 예배 순서 → 기도 인도 → 주간 일정 → 공지 → 청소 → 기도제목 → 섬김이 → 마을 소개 → 온라인 헌금 → 오시는 길 순으로 구성됩니다.
- `/admin/login` — 관리자 로그인 (Firebase Auth)
- `/admin` — 관리자. 동그리마을, 광고, 소개, 리포트, 라이브, 분석, 재고, 청소, 로그 관리

## 구조

```
src/
  components/         공개 페이지 섹션
  components/common/  Header, Footer, Main, BottomNav 등 레이아웃
  components/admin/   관리자 화면
  components/ui/      shadcn/ui 컴포넌트
  routes/             라우팅 · 인증 가드
  context/            AuthProvider
  hook/               커스텀 훅
  styles/             globals.css · custom.css · Admin.css
  firbase.js          Firebase 초기화
```

## 참고

- 설정은 `vite.config.js`가 적용됩니다. `vite.config.ts`도 있지만 Vite가 `.js`를 먼저 찾기 때문에 무시됩니다.
- CSS는 `src/index.css`(Tailwind 엔트리) → `styles/globals.css`(토큰) + `styles/custom.css`(커스텀) 구조입니다. 커스텀 스타일은 `custom.css`에 추가하세요.
- 개발/운영 Firebase 프로젝트가 분리되어 있지 않습니다. 관리자 화면 작업 시 실제 데이터가 바뀝니다.
- 오픈소스 이미지 등 출처 표기는 `src/Attributions.md` 참고.

Claude Code로 작업할 때의 상세 규칙은 [CLAUDE.md](./CLAUDE.md)에 있습니다.
