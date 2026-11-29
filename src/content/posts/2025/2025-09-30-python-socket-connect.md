---
title: "파이썬 소켓 1 - 소켓 만들고 연결하기"
category: cs
folder: "소켓 통신"
order: 1
tags: [Python, 소켓, 네트워크, TCP]
summary: "파이썬 socket 모듈로 TCP 소켓을 만들고, 원하는 호스트에 연결했다가 닫는 과정을 정리했다"
---

[앞 글](/posts/2025/socket-basics/)에서 소켓이 무엇인지와 TCP·UDP의 연결 과정을 봤다. 이번에는 파이썬의 `socket` 모듈로 소켓을 하나 만들고, 사용자가 입력한 호스트에 연결해 본다.

```python
import socket
import sys

try:
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
except socket.error as e:
    print("Failed to create a socket")
    print(f"Reason:\n{e}")
    sys.exit()
print("Socket Created")

target_host = input("Enter the target hostname to connect: ")
target_port = input("target port number: ")

try:
    sock.connect((target_host, int(target_port)))
    print(f"socket connected to {target_host}:{target_port}")
    sock.shutdown(2)
except socket.error as e:
    print(f"Failed to connect {target_host}:{target_port}")
    print(f"Reason:\n{e}")
    sys.exit()
```

## 1. 소켓 객체 만들기

`socket.socket`으로 소켓 객체를 생성한다.

```python
# Creating TCP socket
# family -> AF_INET, AF_INET6, AF_BLUETOOTH
# type   -> SOCK_STREAM(TCP), SOCK_DGRAM(UDP)
soc = socket.socket(family=socket.AF_INET, type=socket.SOCK_STREAM, proto=0)
```

주소 형식은 `family`로, 통신 프로토콜의 종류는 `type`으로 정한다. `AF_INET`은 IPv4, `AF_INET6`는 IPv6 주소를 쓴다는 뜻이다.

## 2. connect로 연결하기

생성한 소켓 객체의 `connect` 메서드로 연결한다. 위에서는 `sock`이라는 이름으로 소켓 객체를 만든 뒤 이 객체의 `connect`를 실행했다.

인자는 `(호스트 이름, 포트 번호)` 형태의 튜플이어야 한다. `input()`은 문자열을 돌려주므로 포트 번호는 `int()`로 바꿔서 넘긴다.

## 3. 처리가 끝나면 종료하기

위 예제에서는 `shutdown`을 쓰고 있다. 종료하는 방법은 다음과 같다.

- **shutdown**: 소켓의 송수신을 비활성화한다. 즉 연결은 남아 있지만 데이터를 주고받을 수 없다. 인자 `2`는 `socket.SHUT_RDWR`, 읽기와 쓰기를 모두 막는다는 뜻이다.
- **close**: 소켓을 닫고 운영체제 리소스를 해제하며 연결을 완전히 종료한다.
- 소켓은 context manager(`with` 구문)를 지원하므로 이를 쓰는 편이 더 좋다.

`with` 구문을 쓰고 예외 처리를 조금 더 꼼꼼히 하면 다음과 같다.

```python
import socket
import sys

target_host = input("Enter the target hostname to connect: ")
try:
    target_port = int(input("target port number: "))
except ValueError:
    print("Error: Port number must be an integer (e.g., 80, 443).")
    sys.exit()

try:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        print("Socket Created")

        sock.connect((target_host, target_port))
        print(f"Successfully connected to {target_host}:{target_port}")

        # 이곳에 데이터 송수신 코드를 추가합니다.
        # sock.sendall(...)
        # data = sock.recv(...)

# 연결 관련 예외는 socket.error 또는 OSError로 처리 가능
except socket.gaierror:  # 호스트 이름을 IP 주소로 변환하지 못했을 때 (ex: 잘못된 도메인 입력)
    print(f"Failed to connect: Hostname '{target_host}' could not be resolved.")
    sys.exit()
except socket.error as e:  # 연결 거부, 시간 초과 등 일반적인 연결 오류
    print(f"Failed to connect {target_host}:{target_port}")
    print(f"Reason:\n{e}")
    sys.exit()

# with 구문이 있으므로 sock.close()는 명시적으로 필요하지 않습니다.
print("Connection closed.")
```

`socket.gaierror`는 `socket.error`의 하위 예외라서, 더 구체적인 `gaierror`를 먼저 잡아야 따로 처리할 수 있다.

네트워크 통신은 여러 경우의 수 때문에 연결이 불안정할 수 있으므로 반드시 예외 처리를 하도록 한다.

---

- 이전 글: [소켓 통신 기초 - TCP와 UDP의 연결 과정](/posts/2025/socket-basics/)
- 다음 글: [파이썬 소켓 2 - TCP 서버와 클라이언트](/posts/2025/python-tcp-server-client/)
