---
title: "print 대신 logging 쓰기"
category: programming
tags: [Python, logging]
summary: "파이썬 기본 모듈 logging의 basicConfig 설정과 로그 레벨을 정리했습니다"
---

## 기존의 로깅

logging 모듈을 배우기 전에는 보통 `print` 문으로 로그를 찍었을 겁니다.

하지만 `print` 문은 필요한 곳마다 하나하나 써 줘야 하고, 로그를 보고 싶지 않을 때는 일일이 지우거나 주석 처리해야 하는 문제가 있습니다.

## logging 모듈

```python
import logging
```

logging은 이런 문제를 해결하기 위해 만들어진 파이썬 기본 내장 모듈입니다. 다음과 같은 일을 할 수 있습니다.

- 로그의 포맷 지정
- 레벨에 따라 원하는 로그만 띄우기
- 로그를 파일로 저장하기

먼저 전체 코드부터 보겠습니다.

```python
import logging

def main() -> None:
    # 해당하는 레벨 이상의 메시지만 출력한다.
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
        filename="basic.log",
    )

    # 로그 레벨은 다음과 같다.
    logging.debug("debug message")
    logging.info("info message")
    logging.warning("warning message")
    logging.error("error message")
    logging.critical("critical message")

    # logging.basicConfig(level=logging.WARNING)
    # 으로 설정하면 debug와 info는 출력되지 않는다

if __name__ == "__main__":
    main()
```

## 로그 포맷 설정하기

```python
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    filename="basic.log",
)
```

`basicConfig`는 logging 모듈의 핵심 중 하나로, 로그의 포맷과 저장 위치를 간편하게 지정하는 함수입니다.

### 매개변수

- **filename**: 로그를 어떤 파일에 기록할지 지정합니다. 지정하지 않으면 콘솔 창에만 표시됩니다.
- **filemode**: `filename`이 지정되었을 때 파일을 여는 모드입니다. 기본값은 이어쓰기(`'a'`)이고, `'w'`로 바꾸면 매번 기존 내용을 지우고 처음부터 다시 씁니다.
- **format**: 로그의 양식을 지정합니다.
  - 예시: `%(asctime)s - %(levelname)s - %(message)s`
  - 결과: `2025-09-12 11:30:00,123 - INFO - 프로그램이 시작되었습니다.`
- **datefmt**: 날짜와 시간을 어떤 형식으로 출력할지 지정합니다.
  - 예시: `%Y-%m-%d %H:%M:%S`
  - 결과: `2025-09-12 11:30:00`
- **style**: `format` 양식을 어떤 문법으로 쓸지 정하는 규칙입니다. 대부분 기본값인 `%` 스타일을 그대로 쓰므로 크게 신경 쓰지 않아도 됩니다.
- **level**: 어느 정도 심각한 일부터 기록할지 최소 등급을 정합니다.
- **stream**: 로그를 파일이 아니라 화면(콘솔)에 바로 보여 주고 싶을 때 사용합니다. `filename`이 지정되어 있으면 이 매개변수는 무시됩니다.
- **handlers**: 로그를 여러 곳에 동시에 보내고 싶을 때 씁니다. 파일에 저장하면서 이메일로도 보내는 등 복잡한 작업을 할 때 사용합니다.
- **force**: `True`로 지정하면 기존의 로그 설정을 모두 무시하고 현재 설정으로 덮어씁니다. 복잡한 프로그램에서 이미 로그 설정이 있을 때 현재 설정을 강제로 적용하는 용도입니다.
- **encoding**: 어떤 인코딩을 사용할지 지정합니다. 한글이 깨지지 않게 하려면 `'utf-8'`을 써야 합니다.
- **errors**: 파일을 읽거나 쓸 때 예상치 못한 글자(깨진 한글 등)를 만나면 어떻게 처리할지 정합니다.

`basicConfig`의 docstring에 적힌 원래 설명은 다음과 같습니다.

```text
filename  Specifies that a FileHandler be created, using the specified
          filename, rather than a StreamHandler.
filemode  Specifies the mode to open the file, if filename is specified
          (if filemode is unspecified, it defaults to 'a').
format    Use the specified format string for the handler.
datefmt   Use the specified date/time format.
style     If a format string is specified, use this to specify the
          type of format string (possible values '%', '{', '$', for
          %-formatting, :meth:`str.format` and :class:`string.Template`
          - defaults to '%').
level     Set the root logger level to the specified level.
stream    Use the specified stream to initialize the StreamHandler. Note
          that this argument is incompatible with 'filename' - if both
          are present, 'stream' is ignored.
handlers  If specified, this should be an iterable of already created
          handlers, which will be added to the root handler. Any handler
          in the list which does not have a formatter assigned will be
          assigned the formatter created in this function.
force     If this keyword  is specified as true, any existing handlers
          attached to the root logger are removed and closed, before
          carrying out the configuration as specified by the other
          arguments.
encoding  If specified together with a filename, this encoding is passed to
          the created FileHandler, causing it to be used when the file is
          opened.
errors    If specified together with a filename, this value is passed to the
          created FileHandler, causing it to be used when the file is
          opened in text mode. If not specified, the default value is
          `backslashreplace`.
```

## 꼭 기억해야 할 매개변수

### level: 로그의 기본 등급

`logging.INFO`, `logging.WARNING` 등으로 지정하며, 각 값은 다음과 같은 크기를 가집니다. 그래서 원하는 등급을 숫자로 지정할 수도 있습니다.

```python
CRITICAL = 50
FATAL = CRITICAL
ERROR = 40
WARNING = 30
WARN = WARNING
INFO = 20
DEBUG = 10
NOTSET = 0
```

`level=logging.INFO`로 설정하면 20 이상인 INFO, WARNING, ERROR, CRITICAL만 기록되고 DEBUG는 무시됩니다. 디버깅용 로그를 지우지 않고 남겨 둔 채, 레벨만 바꿔서 켜고 끌 수 있다는 점이 `print`와 가장 다른 점입니다.

### format: 로그의 형식

로그가 어떤 모양으로 기록될지 지정합니다.

```python
"%(asctime)s - %(levelname)s - %(message)s"
```

이 경우 `datefmt`으로 지정한 시간 형식이 `asctime`에, 로그의 레벨이 `levelname`에, logging을 호출하며 넘긴 메시지가 `message`에 들어갑니다.

각 항목은 `%(이름)s`처럼 `%`로 시작해 `s`로 끝나고, 그 사이사이에는 원하는 문자를 무엇이든 넣을 수 있습니다.
