---
# 블로그 글 템플릿
# 위치: src/content/posts/YYYY/YYYY-MM-DD-영문-슬러그.md   (.ipynb도 가능: 첫 셀을 이 머리말로)
# 주소: /posts/YYYY/영문-슬러그/   날짜는 파일 이름에서 읽는다.
title: 글 제목
category: study          # study | tech | project | review | log | essay  (src/data/labels.yml)
tags: [태그1, 태그2]
summary: 목록과 미리보기에 보일 한두 문장. 비우면 본문 앞부분을 쓴다.
# image: /images/YYYY-슬러그-cover.png   # 선택: 대표 이미지
# draft: true                            # 선택: 빌드에서 제외
---

본문을 Markdown으로 쓴다.

이미지는 public/images/에 `YYYY-슬러그-파일이름` 으로 넣고 절대 경로로 부른다.
(eon-editor에 끌어다 놓으면 이 이름으로 자동 저장된다.)

![설명](/images/YYYY-슬러그-파일이름.png)

글에 딸린 코드·PDF 같은 첨부는 public/files/YYYY-슬러그/에 둔다.
