# ahrism desktop

Ahrism의 블로그 · Twinkle · 프로젝트 · CV를 데스크톱 화면처럼 보여 주는 정적 사이트입니다.
폴더를 열면 창이 뜨고, 창은 끌고 늘리고 최소화할 수 있습니다. Astro로 빌드해 GitHub Pages에 올립니다.

## 실행

Node 24가 필요합니다.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/ + dist/cv/cv.pdf
npm test           # 빌드 후 Playwright 브라우저 테스트
```

`cv.pdf`는 빌드 마지막에 만들어지므로 `npm run dev`에서는 열리지 않습니다.
PDF 생성과 테스트에는 Chromium이 필요합니다: `npx playwright install chromium`.

## 글쓰기

[eon-editor](https://github.com/Kyonggi-EoN/eon-editor)로 이 저장소를 열면 `.eon-editor.json`대로 폴더를 잡습니다.
직접 쓸 때는 `_templates/`의 템플릿을 복사합니다.

| 종류 | 위치 | 주소 |
|---|---|---|
| 글 | `src/content/posts/YYYY/YYYY-MM-DD-슬러그.md` (또는 `.ipynb`) | `/posts/YYYY/슬러그/` |
| Twinkle | `src/content/twinkle/YYYY/YYYY-MM-DD-슬러그.md` | `/twinkle/YYYY/슬러그/` |
| 프로젝트 | `src/content/projects/슬러그.md` | `/projects/슬러그/` |
| CV | `src/content/cv/cv.md` | `/cv/`, `/cv/cv.pdf` |
| 이미지 | `public/images/YYYY-슬러그-파일.png` | `/images/...` |
| 첨부 | `public/files/YYYY-슬러그/...` | `/files/...` |

- 이미지는 한 폴더에 쌓아 두면 됩니다. `~/images`에서는 그 사진을 쓰는 글별 폴더(`~/images/2025/simple-alu/`, `~/images/projects/…`)로 묶여 보입니다. 아무 글도 안 쓰는 사진은 이름 앞부분(`2026-nn2-`)이 같은 글로 갑니다.
- 날짜는 파일 이름에서 읽습니다. 머리말에 `draft: true`를 쓰면 빌드에서 빠집니다.
- `.ipynb` 글은 첫 셀(Markdown)에 `---` 머리말을 씁니다.
- 머리말 형식은 `src/content.config.ts`가 검사합니다. 틀리면 빌드가 멈추고 어디가 틀렸는지 알려 줍니다.

### 글 분류: 분야 · 하위 폴더 · 시리즈 · 태그

글 파일은 늘 연도 폴더(`src/content/posts/2026/`)에 둡니다. 주소도 연도 기준(`/posts/2026/슬러그/`)이라 분류를 바꿔도 주소가 바뀌지 않습니다.
탐색기의 분야 폴더(`~/posts/ai/…`)와 태그 폴더(`~/tags/…`)는 머리말을 보고 만든 **바로가기**입니다.

```yaml
category: ai                    # 분야 키 (src/data/labels.yml)
folder: "밑바닥부터 신경망"      # 분야 안 하위 폴더. "신경망/밑바닥부터" 처럼 / 로 더 깊게
order: 3                        # 폴더 안 순서 → 시리즈 (글 끝에 이전·다음 글, 머리에 3 / 5)
tags: [딥러닝, NumPy]
```

- **분야 추가**: `src/data/labels.yml`의 `post_categories`에 `키: 이름` 한 줄. 순서가 곧 탐색기 순서이고, eon-editor 분류 목록에도 바로 나옵니다. 아이콘·색은 같은 파일 `post_category_style`에서 고를 수 있습니다(선택).
- **하위 폴더·시리즈**: 글 머리말 `folder:`만 쓰면 폴더가 생깁니다. `order:`가 있으면 번호순으로 정렬되고 시리즈로 이어집니다.
- **분야·하위 폴더 소개글과 대표 사진**: `src/content/posts/<분야 키>/README.md`(하위 폴더는 `…/<분야 키>/<폴더 이름, 공백은 ->/README.md`)를 두면 됩니다.
- **태그**는 관련 글을 함께 찾아볼 때 쓸 주제 1~3개를 고릅니다. `~/tags/`의 기존 태그를 먼저 확인하고, 시리즈 이름은 `folder`에 적습니다. `src/data/tags.yml`의 `aliases`에 `파이썬: Python`처럼 적으면 같은 태그로 표시됩니다. 대소문자 차이는 자동으로 합쳐집니다.
- 분야가 없거나 목록에 없는 키면 "분류 안 됨" 폴더에 들어가고, 빌드 로그에 경고가 나옵니다.
- 머리말에 `date:`가 없으면 파일 이름의 날짜를 씁니다.

### 폴더 모양 (README.md)

폴더에 `README.md`를 두면 그 폴더 아이콘과 Files 창이 바뀝니다. README는 글 목록에 들어가지 않습니다.

```markdown
---
title: posts 폴더 소개
icon: book-open                       # 폴더 앞면 아이콘 (https://lucide.dev 이름)
# label: AI                           # 아이콘 대신 짧은 글자 (4자까지)
cover: /images/2026/nn1/nn_image.png  # 폴더 틈으로 삐져나오는 대표 사진
color: magenta                        # magenta | violet | blue | gray | amber | green
---

Files 창 아래에 보일 소개글.
```

연도 폴더(`2026/`)는 README가 없어도 앞면에 연도가 찍힙니다.

## 설정 · 통계

- 상단바 오른쪽(빠른 설정)과 독의 **설정** 앱에서 테마(시스템·다크·라이트·고대비), 강조색, 배경화면, 글자 크기, 움직임을 바꿉니다. 값은 방문자 브라우저의 localStorage(`ahrism:settings`)에만 있습니다.
- 상단바 시계를 누르면 **알림**(지난 방문 뒤로 새로 올라온 글)과 달력이 나옵니다. "지난 방문"도 브라우저마다 따로 기억합니다.
- 방문 통계는 [GoatCounter](https://ahrism.goatcounter.com)(쿠키 없음)로 셉니다. 창을 열 때마다 그 주소를 셉니다 (`src/scripts/stats.ts`).
  - 사이트에 방문자 수를 띄우려면 GoatCounter 설정에서 **Allow adding visitor counts on your website** 를 켜야 합니다.
  - 내 방문을 빼려면 설정 앱 → 통계·개인정보 → "이 브라우저의 방문은 세지 않기".

## 구조

```
src/
  content/            글·Twinkle·프로젝트·CV (+ 폴더별 README.md)
  content.config.ts   머리말 스키마, .ipynb 로더
  lib/vfs.ts          src/content + public/{images,files} → 가상 파일 트리 (~)
  pages/              [...path].astro = 모든 폴더·파일 창 페이지, fs.json, 404, cv/print
  components/         셸(TopBar·Dock·Explorer·DesktopIcons), Window, 앱 뷰
  scripts/            브라우저 코드: 창 관리자, 탐색기, 배경 그래프, apps/*
  styles/             theme.css(색 토큰·테마) · desktop · windows · apps · menus
  data/               labels.yml (eon-editor 분류), legacy.mjs (예전 주소), site.ts (GoatCounter 코드 등)
scripts/cv-pdf.mjs    빌드 뒤 cv.pdf 생성
tests/browser/        Playwright
```
