---
title: "Docker 처음 써 보기 - Node.js 서버를 이미지로 올리기까지"
category: tools
tags: [Docker, Node.js, Express, DockerHub]
summary: "Node.js 컨테이너에서 Express 서버를 만들고, 이미지로 빌드해 Docker Hub에 올리는 과정"
---

Docker를 설치한 뒤 Node.js 컨테이너 안에서 간단한 Express 서버를 만들고, 그걸 이미지로 빌드해서 Docker Hub에 올리는 데까지 해 본 기록이다.

## Node.js 이미지 받아서 실행하기

Docker 설치 방법은 운영 체제마다 다르니 공식 문서(https://docker.com/get-started/)를 따르면 된다.

```powershell
# Node.js Docker 이미지를 받는다(pull)
docker pull node:24-alpine

# Node.js 컨테이너를 만들고 쉘 세션을 시작한다
docker run -it --rm --entrypoint sh node:24-alpine

# Node.js 버전 확인
node -v   # "v24.13.0"이 출력되어야 한다

# npm 버전 확인
npm -v    # "11.6.2"가 출력되어야 한다
```

내 컴퓨터에 Node.js를 따로 깔지 않아도 컨테이너 안에서 바로 쓸 수 있다.

## 컨테이너와 이미지 관리

```powershell
# 컨테이너 목록 확인 (-a: 멈춘 것까지)
docker ps -a

# 실행 중인 컨테이너 멈추기
docker stop [container_id]

# 설치된 이미지 확인
docker images

# 이미지 삭제
docker rmi [image name]
```

## 컨테이너 안에서 Express 프로젝트 만들기

```powershell
# 실행 중인 node 컨테이너를 종료하고 다시 실행
docker run -it --rm node:24-alpine sh

# 1. 폴더 만들기 및 이동
# 이렇게 하면 권한 문제로 꼬이는 게 덜하다
mkdir my_app && cd my_app

# 2. 프로젝트 시작 (package.json 생성)
npm init -y

# 3. Express 설치
npm install express
```

호스트의 현재 폴더를 컨테이너의 `/app`에 연결하고, 8080 포트를 열어서 실행할 수도 있다.

```powershell
docker run -it --rm -p 8080:8080 -v ${PWD}:/app -w /app node:24-alpine sh
```

서버 코드는 `index.js` 하나다.

```javascript
const express = require('express');

const app = express();

app.get('/', (req, res) => {
    res.send("Hello docker");
});

app.listen(8080, () => console.log('Server is running'));
```

## Dockerfile로 이미지 만들기

```dockerfile
FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY index.js .

ENTRYPOINT [ "node", "index.js" ]
```

```powershell
# docker build -f [Dockerfile 경로] -t [이미지 이름] [빌드 컨텍스트]
docker build -f Dockerfile -t fun-docker .
```

만든 이미지를 실행한다.

```powershell
# -d: detach (백그라운드 실행), -p: 포트 연결 (호스트:컨테이너)
docker run -d -p 8080:8080 fun-docker
```

호스트 머신과 컨테이너는 서로 고립된 환경에서 실행되므로, 포트를 직접 연결해 줘야 밖에서 서버에 접속할 수 있다.

## 로그 보기와 이름 붙이기

```powershell
# 컨테이너에서 발생한 로그 보기
docker logs [container_id]

# 이미지에 새 이름 붙이기 (참조 느낌)
docker tag [target_image_name] [new_name]

# 로컬에 있는 이미지 확인
docker images
```

## Docker Hub에 올리기

이제 이미지를 Docker 서버에 올린다.

```powershell
docker login
docker push [repository_name]
```

Docker Hub에 업로드하려면 먼저 리포지토리를 만들어야 하고, 이 리포지토리 이름과 이미지 이름이 일치해야 한다. 그래서 앞에서 본 `docker tag`로 이미지에 리포지토리 이름을 붙여 준 다음 `push`한다.
