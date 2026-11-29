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
- 첨부(이미지·PDF·코드)는 페이지가 없고 브라우저에서 창을 만든다 (`CLIENT_APPS` in window-manager). 이런 창은 주소를 바꾸지 않는다.
- Markdown은 unified 처리기(수식 때문). 기본 Sätteri로 바꾸지 말 것.
- 콘텐츠 폴더 구조는 eon-editor(`.eon-editor.json`)와 맞춰져 있다. 경로를 바꾸면 그쪽 설정도 같이.
- 예전 주소는 `src/data/legacy.mjs`. 공개된 글의 슬러그를 바꾸면 여기에 추가한다.

## 색

배경 `#0a0a0a` · 카드 `#111111` · 테두리 `#1e1e1e` · magenta `#dc00c9` · blue `#4a62ff` · 본문 `#cccccc` · 흐린 글씨 `#8a8a8a`

## 배포

`.github/workflows/deploy.yml`: `main` push → astro check → build(+cv.pdf) → Playwright → Pages. PR에서는 빌드·테스트만.

할 일 목록: `docs/backlog.md`
