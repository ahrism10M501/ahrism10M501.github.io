# ahrism desktop

GitHub Pages 블로그. 데스크톱 화면(상단바·독·데스크톱 아이콘·오른쪽 탐색기·창)으로 글을 보여 준다.
Astro 7 정적 빌드, 서버 없음. 사용법과 폴더 구조는 README.md.

## 명령

Node는 nvm(`~/.nvm/versions/node/v24.*`)에 있고 PATH에 없을 수 있다.

```sh
npm run dev | npm run build | npm test
npx astro check       # 타입 검사 (0 errors 유지)
```

- `npm test`는 빌드 후 4329 포트에서 preview를 띄운다 (8765는 wiki-mcp가 쓴다).
- Astro 7은 에이전트가 실행하면 preview를 백그라운드로 돌린다. 포그라운드가 필요하면 `--ignore-lock`.

## 설계 원칙

- **모든 폴더·파일은 자기 주소의 정적 페이지**(`src/pages/[...path].astro`)가 있다. 창 관리자는 그 페이지를 받아 `.window`만 떼어 붙인다. JS 없이도 글이 읽혀야 한다.
- **가상 파일 트리 하나**(`src/lib/vfs.ts`)를 탐색기·Files·데스크톱·터미널(`/fs.json`, `/fs-text.json`)이 같이 쓴다. 새 종류의 파일은 여기부터 추가한다.
- **글 수에 비례해 커지는 것은 페이지에 넣지 않는다.** 탐색기 트리는 `/explorer-tree/` 조각, 배경 그래프는 `/wallpaper-graph.json`을 한 번 받아 캐시한다. 페이지마다 넣으면 사이트 전체가 글 수의 제곱으로 커진다 (예전 페이지 평균 712KB).
- 사진은 글별 폴더 `public/images/<연도>/<슬러그>/`, `projects/<id>/`, `twinkle/<연도>/<슬러그>/` (eon-editor `imagePostFolders`가 이렇게 저장). 노트북 그림 출력은 빌드 때 `/nb/<id>/…` 파일로 뺀다.
- 첨부(이미지·PDF·코드)는 페이지가 없고 브라우저에서 창을 만든다 (`CLIENT_APPS` in window-manager). 이런 창은 주소를 바꾸지 않는다.
- Markdown은 unified 처리기(수식 때문). 기본 Sätteri로 바꾸지 말 것.
- 콘텐츠 폴더 구조는 eon-editor(`.eon-editor.json`)와 맞춰져 있다. 경로를 바꾸면 그쪽 설정도 같이.
- 예전 주소는 `src/data/legacy.mjs`. 공개된 글의 슬러그를 바꾸면 여기에 추가한다.
- 글 분류: 파일은 연도 폴더, 분야(`category`, 목록은 `src/data/labels.yml`)·하위 폴더(`folder`)·순서(`order`)·태그는 VFS가 만드는 **바로가기**(`VFile.link`). 바로가기는 페이지·본문을 따로 갖지 않고 실제 파일 경로로 연다. `/fs.json`을 읽는 쪽은 `lk`가 있는 항목을 건너뛰거나 따라가야 중복이 안 생긴다.

## 색 · 테마

- 색은 `src/styles/theme.css` 토큰(`--surface-*`, `--text`, `--accent` …)만 쓴다. 새 CSS에 hex를 직접 쓰지 말 것 — 라이트·고대비 테마가 깨진다.
- 테마는 `<html data-theme|data-accent|data-wallpaper|data-text|data-motion>`. 깜빡임 방지 인라인 스크립트(`src/lib/head-scripts.ts`)와 `src/scripts/settings.ts`가 같은 규칙을 쓴다.
- 브랜드 기본값: 배경 `#0a0a0a` · magenta `#dc00c9` · blue `#4a62ff` · 본문 `#cccccc`

## 통계

GoatCounter(`ahrism`). 첫 페이지는 count.js가, 창을 열거나 폴더를 옮길 때는 `countView`가 센다(포커스 전환은 안 셈). 테스트는 GoatCounter 요청을 흉내 낸다 (`tests/browser/menus.spec.cjs`).

## 배포

- 이메일 서명 그림 `public/assets/mail/`은 보낸 메일이 이 주소를 계속 불러온다. 옮기거나 지우거나 덮어쓰지 말 것(바꿀 때는 새 파일 이름으로 추가).

`.github/workflows/deploy.yml`: `main` push → astro check → build(+cv.pdf) → Playwright → Pages. PR에서는 빌드·테스트만.

할 일 목록: `docs/backlog.md`
