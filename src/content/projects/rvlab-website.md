---
title: "RV LAB 연구실 홈페이지"
summary: "경기대학교 전자공학부 Robotics and Vision Lab. 홈페이지의 디자인과 첫 화면을 맡았습니다. 객체 검출 화면을 본뜬 히어로가 특징입니다."
repo: rvlab-univ/rvlab-univ.github.io
site: https://rvlab-univ.github.io/
image: /images/projects/rvlab-website/home.png
tags: [Astro, GitHub Pages, 웹, 디자인, 연구실]
status: active
year: 2026
featured: true
---

![RV LAB 홈페이지 첫 화면](/images/projects/rvlab-website/home.png)

경기대학교 전자공학부 **RV LAB**(Robotics and Vision Lab.)의 홈페이지입니다.
연구실은 자율주행 인지와 휴머노이드·Physical AI를 연구합니다.

연구실 동료가 Astro로 뼈대를 세우고 내용을 Markdown 문서로 옮겨 두었고,
저는 사이트 디자인과 첫 화면을 새로 만들었습니다. 코딩 에이전트(Claude Code)와 같이 작업했습니다.

## 디자인

연구실이 하는 일이 "카메라로 보고 알아보는 것"이라서, 사이트 전체를 **객체 검출 화면**처럼 꾸몄습니다.

- **검출 히어로** — 첫 화면 사진(이족 보행 로봇, SLAM 지도, 4족 로봇, 로버, 제설차) 위에 `biped robot 0.98` 같은 검출 박스와 신뢰도가 뜹니다.
  아래의 confidence 슬라이더 구간이 왔다 갔다 하면서, 그 구간에 든 박스만 보입니다. 일시정지 버튼이 있고, 사진 비율이 맞지 않는 빈 곳은 흐린 사진으로 채웠습니다.
- **추적 박스** — 스크롤하면 검출 박스가 페이지 제목을 따라가며 붙습니다. 이 테마를 사이트 전체에 적용했습니다.
- **구성원 카드** — 같은 신뢰도 표기를 쓰고, 사진이 없는 사람은 이름 첫 글자로 보여 줍니다.
- 디자인 토큰을 한 벌로 정리하고, 어두운 테마는 토큰을 뒤집어 만들었습니다. 로고는 투명 SVG로 바꿔 헤더와 히어로 제목 뒤에 넣었습니다.

## 구조

모든 내용은 `src/content/`의 Markdown 문서입니다. GitHub 웹에서 문서를 고쳐 커밋하면 GitHub Actions가 빌드해 배포합니다.
연구 분야·구성원·논문·프로젝트·소식이 각각 문서 하나이고, 제목(`##`)과 목록(`-`)으로 쓰면 사이트가 그 구조를 읽어 페이지를 만듭니다.
