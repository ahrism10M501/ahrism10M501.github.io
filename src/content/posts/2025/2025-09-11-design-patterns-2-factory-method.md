---
title: "디자인 패턴 2 - 팩토리 메서드(Factory Method)"
category: programming
folder: "디자인 패턴"
order: 2
tags: [디자인 패턴, 생성 패턴, 팩토리 메서드, Python]
summary: "객체를 직접 만드는 일을 하위 클래스에 맡기는 팩토리 메서드 패턴을 파이썬 abc 모듈로 구현했다"
---

## 팩토리 메서드란?

무언가를 호출했을 때, 객체를 직접 생성하는 로직은 하위 클래스에게 맡기는 방법이다.

정확히 어떤 종류의 객체를 만들지 결정을 미루거나, 세부적인 타입 결정을 하위 클래스에서 하도록 할 때 쓴다.

## 왜 필요했을까?

조건문(`if`, `elif`, `else`)으로 객체 타입을 직접 확인하고 생성하는 코드는, 클라이언트 코드가 구체적인 객체 타입을 직접 알아야 한다는 문제가 있다. 이는 강한 결합을 만들어서 새 타입이 추가될 때마다 코드를 고쳐야 하므로 유연성이 떨어진다.

```python
if filename.endswith(".txt"):
    # code
    pass
elif filename.endswith(".csv"):
    pass
elif filename.endswith(".xml"):
    pass
```

여기에 json을 추가하려면 중간에 `elif`를 하나 더 넣어 json을 걸러야 한다. 이런 조건문이 무수히 많아지면 유지보수가 힘들 뿐 아니라, 각 조건문 블록 안의 코드 때문에 엄청나게 길어진다.

객체지향 관점에서 보면 하나의 클래스에 너무 많은 책임이 몰려 있고, "확장에는 열려 있고 수정에는 닫혀 있어야 한다"는 OCP(개방-폐쇄 원칙)에도 어긋난다.

## 파이썬 코드로 구현하기

`abc` 모듈은 파이썬에서 추상 클래스를 만들 수 있게 도와준다. [인터페이스](/posts/2025/design-patterns-intro/)를 코드로 정의하는 도구라고 보면 된다.

```python
import abc  # 파이썬 기본 내장(>=2.6) 모듈, abstract base class

# 1. 인터페이스
class Document(abc.ABC):  # 이 클래스를 상속받으면 인터페이스의 역할을 한다
    @abc.abstractmethod  # 자식 클래스가 반드시 구현해야 하는 메서드를 지정하는 데코레이터
    def open(self):
        pass

    @abc.abstractmethod
    def read(self):
        pass

# 1-1. 실제 구현
class TXTfile(Document):
    def open(self):
        print("TXT open")
    def read(self):
        print("TXT read")

class CSVfile(Document):
    def open(self):
        print("CSV open")
    def read(self):
        print("CSV read")

# 2. 생성자(Creator)
class DocumentParser(abc.ABC):
    @abc.abstractmethod
    def createFile(self) -> Document:
        # 생성자는 구체적인 file을 알 필요 없이 Document만 알면 접근할 수 있다
        pass

    def parsing(self):
        print(f"[{self.__class__.__name__}] Parsing...")
        doc = self.createFile()  # 마찬가지로 구체적인 타입을 알 필요가 없다
        doc.open()
        doc.read()
        print(f"[{self.__class__.__name__}] Done!")
        return doc

# 2-1. 실제 생성자(Concrete Creator)
class TXTParser(DocumentParser):
    def createFile(self) -> Document:
        print("TXT Parser")
        return TXTfile()

class CSVParser(DocumentParser):
    def createFile(self) -> Document:
        print("CSV Parser")
        return CSVfile()

# 3. 사용 예시
txt_parser = TXTParser()
csv_parser = CSVParser()

tfile = txt_parser.parsing()
print()
cfile = csv_parser.parsing()
```

```text
[TXTParser] Parsing...
TXT Parser
TXT open
TXT read
[TXTParser] Done!

[CSVParser] Parsing...
CSV Parser
CSV open
CSV read
[CSVParser] Done!
```

이 코드에 새 문서 형식인 json을 추가하고 싶다면, 다음 두 클래스를 알맞은 위치에 추가하기만 하면 된다.

```python
class JSONfile(Document):
    def open(self):
        print("JSON open")
    def read(self):
        print("JSON read")

class JSONParser(DocumentParser):
    def createFile(self) -> Document:
        print("JSON Parser")
        return JSONfile()
```

기존 코드에는 손대지 않고 새 코드를 추가하기만 해도 동작한다는 것이 팩토리 메서드의 핵심이다(OCP). 또 어느 한 곳에서 오류가 나도 나머지는 잘 동작한다(책임 분리, SRP).

## 파이썬에서는 다르게도 만들 수 있다

파이썬은 함수를 객체로 다룰 수 있다. 전문 용어로 **일급 객체(First-class Citizen)**라고 한다. 그래서 클래스 계층 대신 함수 하나로 팩토리를 만들 수도 있다.

```python
# 팩토리 함수
def documentParser(filetype: str) -> Document | None:
    lower = filetype.lower()
    if lower == "txt":
        return TXTfile()
    if lower == "csv":
        return CSVfile()
    raise ValueError("{} is invalid file type".format(filetype))

# 사용 예시
txtfile = documentParser("txt")
if txtfile:
    txtfile.open()
    txtfile.read()
```

함수로 만들면 좋은 점은 다음과 같다.

- 코드가 간략해지고 편하다.
- 보기 좋고 직관적이다.

안 좋은 점도 있다.

- 생성 로직이 복잡해지거나 여러 종류의 팩토리가 필요해지면 금방 난리가 난다.
- 새 형식을 추가할 때마다 함수 코드를 계속 고쳐야 한다.

---

- 이전 글: [디자인 패턴 1 - 싱글톤(Singleton)](/posts/2025/design-patterns-1-singleton/)
- 다음 글: [디자인 패턴 3 - 추상 팩토리(Abstract Factory)](/posts/2025/design-patterns-3-abstract-factory/)
