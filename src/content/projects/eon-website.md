---
title: "EoN 동아리 홈페이지"
summary: "경기대학교 전자공학과 학술 동아리 EoN의 홈페이지. 개발을 모르는 운영진도 Markdown 파일 하나로 글을 올릴 수 있게 만들었습니다."
repo: Kyonggi-EoN/kyonggi-eon.github.io
site: https://kyonggi-eon.github.io/
image: /images/projects/eon-website/home.png
tags: [Jekyll, GitHub Pages, 웹, 디자인, 동아리]
status: active
year: 2026
featured: true
---

![EoN 홈페이지 첫 화면](/images/projects/eon-website/home.png)

경기대학교 전자공학과 학술 동아리 **EoN**(2005년 창립)의 홈페이지입니다.
2026년 회장을 맡으면서 동아리 활동을 한곳에 모아 둘 사이트가 필요해 직접 만들었습니다.
기획·디자인·구현을 혼자 했고, 2026년 11월 15일 첫 커밋부터 지금까지의 커밋은 모두 제가 올렸습니다.
구현은 코딩 에이전트(Claude Code)와 같이 했고, 화면 구성과 구조는 제가 정했습니다.

## 무엇이 있나

- **소개 · 프로젝트 · 소식 · 블로그 · 멤버** — 동아리 연혁, 활동 분야, 기수별 멤버, 프로젝트(SO-101 로봇팔, IGZO TFT, ROS 2 Adapter 등)
- **UI 자료** — 로고 파일과 색 팔레트를 내려받는 페이지
- **소식 필터** — 분류·기간·제목으로 걸러 보기
- **2026 전자공학부 성과전시회** — 행사 안내, 참여 연구실·동아리 포스터를 넘겨 보는 온라인 전시, 로봇 시연(Unitree Go2, SO-ARM101) 일정과 현장 기록

## 만들면서 정한 것

**콘텐츠와 레이아웃을 섞지 않는다.** 동아리 홈페이지는 해마다 운영진이 바뀝니다.
HTML을 몰라도 이어서 쓸 수 있도록 글·소식·프로젝트는 `content/` 아래 Markdown, 메뉴·연혁·멤버는 YAML 데이터로만 고치게 했습니다.
색·글꼴·간격은 토큰 파일 하나에 모았고, 글 종류별 템플릿과 "홈페이지에 글 올리는 법" 글도 사이트에 같이 두었습니다.

**바람.** 흰 바탕 위로 색 줄기가 흘러가는 '바람' 장식을 넣었습니다.
마우스와 스크롤에 반응해 돌풍이 일고, 놓인 자리의 UI에 맞춰 방향과 크기가 바뀝니다.
`_config.yml`에서 끄고 켤 수 있습니다.

**배포.** Jekyll 정적 사이트라 서버가 없습니다. `main`에 push하면 GitHub Actions가 빌드하고, 브라우저 검사를 거쳐 GitHub Pages에 올립니다.
