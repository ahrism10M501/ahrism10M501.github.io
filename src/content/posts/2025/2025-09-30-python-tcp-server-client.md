---
title: "파이썬 소켓 2 - TCP 서버와 클라이언트"
category: cs
folder: "소켓 통신"
order: 2
tags: [Python, 소켓, 네트워크, TCP]
summary: "파이썬 socket 모듈로 TCP 서버와 클라이언트를 만들어 같은 컴퓨터 안에서 메시지를 주고받았다"
---

[앞 글](/posts/2025/python-socket-connect/)에서는 이미 있는 서버에 연결만 해 봤다. 이번에는 서버와 클라이언트를 둘 다 만들어서, 자기 자신을 가리키는 주소(`127.0.0.1`)로 메시지를 주고받는다.

## TCP/IP 서버

```python
# TCP/IP Server
import sys
import socket
import time

server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
# 내부 자기 참조 네트워크 주소를 사용한 테스트
# 사용할 서버 주소
server_socket.bind(('127.0.0.1', 34567))

# 서버 소켓이 동시에 처리할 수 있는 보류 중인 연결 요청(Pending Connections)의 최대 개수를 지정
server_socket.listen(5)
# 만약 초과하면: 6번째 클라이언트가 connect로 대기열에 들어오려 할 때 이미 가득 찼기 때문에
# 연결 거부 오류를 받을 가능성이 크다. -> 이를 보통 Queue를 이용해 해결

while True:
    print("Server waiting for connection...")
    client_socket, addr = server_socket.accept()
    print(f"client connected from {addr}")

    while True:
        data = client_socket.recv(1024)
        if not data or data.decode("utf-8") == 'END':
            break
        print("received from client: %s" % data.decode("utf-8"))

        try:
            client_socket.send(bytes('Hello client', 'utf-8'))
        except socket.error as e:
            print("Exited by the user")
    client_socket.close()
    break
server_socket.close()
```

### 동작 순서

1. 소켓을 할당한다.
2. `bind`로 특정 주소:포트를 잡는다.
3. `listen`으로 클라이언트의 연결 요청을 기다린다.
   - `listen` 안의 숫자는 아직 accept되지 않고 대기 중인 연결 요청을 몇 개까지 쌓아 둘지 정한다.
   - 이를 넘긴 클라이언트는 연결 거부 오류를 받을 가능성이 크다(OS에 따라 다르다).
   - 이는 Queue를 이용해 해결하기도 한다.
4. bind된 통신로로 `connect` 요청이 오면 `accept`한다. 그러면 그 클라이언트와 통신할 소켓과 상대의 `IP:PORT`를 받아 온다.
5. 클라이언트가 보내기를 기다린다(요청 기다리기). `recv(1024)`의 1024는 한 번에 받을 최대 바이트 수다.
6. 데이터가 오면 `client_socket`으로 답장을 `send`한다. 그래서 클라이언트도 서버의 응답을 `recv`로 기다려야 한다.
7. 처리가 끝나면 다시 `recv`를 기다린다. 받은 데이터가 비어 있거나 `END`라면 안쪽 루프를 빠져나와 클라이언트 소켓을 닫고, 바깥 루프도 빠져나와 서버 소켓까지 닫는다.

이 서버는 클라이언트 하나와 통신이 끝나면 바로 종료된다.

## TCP 클라이언트

```python
# Building socket client
import sys
import socket

client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client_socket.connect(('127.0.0.1', 34567))

payload = 'Hello Server'

try:
    while True:
        client_socket.send(payload.encode('utf-8'))
        data = client_socket.recv(1024)
        print(str(data))

        more = input("Want to send to more data? [Y/n]")
        if more.lower() == 'y':
            payload = input("Enter Payload: ")
        else:
            break

except socket.error as e:
    print("error occured ", e)

client_socket.close()
```

클라이언트는 서버와 같은 주소·포트로 `connect`한 뒤 `payload`를 보내고, 서버의 답장을 `recv`로 받아 출력한다. 더 보낼지 물어보고 `y`면 새 메시지를 입력받아 다시 보내고, 아니면 소켓을 닫는다.

클라이언트가 소켓을 닫으면 서버 쪽 `recv`는 빈 데이터를 돌려받으므로, 서버도 `if not data` 조건으로 루프를 끝낸다.

## 실행해 보기

터미널 두 개를 열어 서버를 먼저 실행하고, 그다음 클라이언트를 실행한다. 서버가 `listen` 상태가 아닐 때 클라이언트를 먼저 실행하면 `connect`에서 연결 거부 오류가 난다.

---

- 이전 글: [파이썬 소켓 1 - 소켓 만들고 연결하기](/posts/2025/python-socket-connect/)
