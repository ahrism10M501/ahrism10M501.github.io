---
title: "디자인 패턴 3 - 추상 팩토리(Abstract Factory)"
category: programming
folder: "디자인 패턴"
order: 3
tags: [디자인 패턴, 생성 패턴, 추상 팩토리, Python]
summary: "서로 관련 있는 객체 묶음을 통째로 만드는 추상 팩토리 패턴과, 팩토리 메서드와의 차이를 정리했습니다"
---

## 추상 팩토리란?

서로 관련 있는 객체들의 묶음을 통째로 생성하는 패턴입니다. 특정 스타일이나 테마에 관련된 객체를 일관성 있게 만들 때 유용합니다.

예를 들어 윈도우, 리눅스, 맥은 각각 쓰이는 코드가 다른데, 운영체제에 맞는 객체들을 한꺼번에 만들어 줍니다. 윈도우에서는 윈도우에 알맞은 객체를, 리눅스에서는 리눅스에 알맞은 객체를...

## 왜 필요했을까?

필요한 객체를 매번 일일이 지정하면 코드도 여러 번 반복되고, 실수로 다른 객체를 만들 위험도 있습니다.

추상 팩토리 패턴에서는 구체 팩토리 하나만 고르면, 그 팩토리가 알아서 일련의 객체를 제공합니다. 코드 반복과 실수가 함께 줄어듭니다.

## 파이썬 코드로 구현하기

```python
import abc

# --- 1. Abstract Products ---
class Button(abc.ABC):
    @abc.abstractmethod
    def paint(self): pass

class Textbox(abc.ABC):
    @abc.abstractmethod
    def display_text(self, text): pass

# --- 2. Concrete Products ---
class WindowsButton(Button):
    def paint(self): print("Painting a Windows style button.")

class WindowsTextbox(Textbox):
    def display_text(self, text): print(f"Displaying text in a Windows style textbox: '{text}'")

class MacButton(Button):
    def paint(self): print("Painting a macOS style button.")

class MacTextbox(Textbox):
    def display_text(self, text): print(f"Displaying text in a macOS style textbox: '{text}'")

# --- 3. Abstract Factory ---
class WidgetFactory(abc.ABC):
    @abc.abstractmethod
    def create_button(self) -> Button: pass

    @abc.abstractmethod
    def create_textbox(self) -> Textbox: pass

# --- 4. Concrete Factories ---
class WindowsFactory(WidgetFactory):
    def create_button(self) -> Button:
        print("Windows Factory: Creating a Windows Button.")
        return WindowsButton()

    def create_textbox(self) -> Textbox:
        print("Windows Factory: Creating a Windows Textbox.")
        return WindowsTextbox()

class MacFactory(WidgetFactory):
    def create_button(self) -> Button:
        print("Mac Factory: Creating a macOS Button.")
        return MacButton()

    def create_textbox(self) -> Textbox:
        print("Mac Factory: Creating a macOS Textbox.")
        return MacTextbox()
```

흐름은 이렇습니다.

1. 클라이언트는 Windows 혹은 Mac이라는 `WidgetFactory` 하나를 고릅니다.
2. 어떤 팩토리를 쓰든 똑같이 `create_button`과 `create_textbox`를 호출합니다.
3. 각 팩토리는 자신에게 알맞은 button과 textbox를 생성합니다.

이 패턴을 쓰면 클라이언트는 처음에 어떤 테마, 어떤 운영체제인지만 고르면 되고, 그 아래의 구체 클래스들은 신경 쓰지 않아도 알아서 만들어집니다.

```python
# client 정의
client1 = WindowsFactory()
client2 = MacFactory()

# Button 생성
c1_btn = client1.create_button()
c2_btn = client2.create_button()

# 버튼 사용
c1_btn.paint()
c2_btn.paint()
```

```text
Windows Factory: Creating a Windows Button.
Mac Factory: Creating a macOS Button.
Painting a Windows style button.
Painting a macOS style button.
```

두 버튼은 분명 서로 다른 클래스로 구현되어 있지만, 객체를 만들고 다루는 방법은 같습니다. 클라이언트가 직접 조정할 일이 없습니다.

## 팩토리 메서드와 추상 팩토리의 차이

| 특징 | [팩토리 메서드](/posts/2025/design-patterns-2-factory-method/) | 추상 팩토리 |
| --- | --- | --- |
| 목적 | 한 종류의 객체 생성 책임을 위임 | 관련 객체 묶음(가족)을 생성하는 인터페이스 제공 |
| 구현 초점 | 상속 | 구성 |
| 메서드 수 | 팩토리 메서드 하나 | 제품 종류별로 여러 개의 팩토리 메서드 |
| 비유 | 전문 도구 공장 | 종합 도구 세트 공장 |

## 추상 팩토리 패턴의 장점

- **제품군 일관성 보장**: 특정 팩토리를 쓰면 거기서 만들어지는 객체는 모두 같은 스타일을 따릅니다.
- **구체 클래스 분리**: 클라이언트는 추상 인터페이스에만 의존하므로 코드 결합도가 낮아집니다.
- **제품군 교체가 쉬움**: 새 스타일을 추가할 때는 새 팩토리와 제품군만 만들면 됩니다.
- **단일 책임 원칙**: 각 팩토리는 '특정 제품군 생성'이라는 하나의 책임만 가집니다.

## 파이썬이라면

`abc` 모듈을 활용한 구조는 패턴의 의도를 분명히 보여 주고 복잡한 시스템에 유용합니다. 다만 제품군이 단순하다면 오버엔지니어링이 될 수도 있습니다. 파이썬에서는 대안으로 이런 방식을 고려해 볼 수 있습니다.

```python
# 딕셔너리 기반 팩토리
factories = {
    "windows": {"button": WindowsButton, "textbox": WindowsTextbox},
    "mac":     {"button": MacButton,     "textbox": MacTextbox},
}
widget_class = factories["windows"]
win_button = widget_class["button"]()

win_button.paint()
```

새 제품군이 추가될 때 딕셔너리만 확장하면 되므로 개방-폐쇄 원칙도 잘 따릅니다.

---

- 이전 글: [디자인 패턴 2 - 팩토리 메서드(Factory Method)](/posts/2025/design-patterns-2-factory-method/)
- 다음 글: [디자인 패턴 4 - 빌더(Builder)](/posts/2025/design-patterns-4-builder/)
