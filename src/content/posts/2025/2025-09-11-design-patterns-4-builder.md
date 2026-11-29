---
title: "디자인 패턴 4 - 빌더(Builder)"
category: programming
folder: "디자인 패턴"
order: 4
tags: [디자인 패턴, 생성 패턴, 빌더, Python]
summary: "설정값이 많은 복잡한 객체를 단계별로 만들어 가는 빌더 패턴을 메서드 체이닝으로 구현했습니다"
---

## 빌더 패턴이란?

복잡한 객체를 만들 때, 요소별로 하나하나 차근차근 만들어 가는 과정을 패턴으로 만든 것입니다. 객체 생성에 필요한 설정값이 너무 많거나 생성 과정 자체가 복잡할 때 씁니다.

## 왜 필요했을까?

거대하고 복잡한 객체를 생성하려면 생성자 `__init__`이 매우 길어지고 보기 불편해집니다.

### 1. 점층적 생성자

- 매개변수가 너무 많고 그중 상당수가 선택 사항이라면, 거대한 생성자에 기본값을 잔뜩 나열하게 됩니다.
- 쓰기 불편하고, 어떤 인자가 필수인지 파악하기 어려워 실수하기 쉽습니다.

```python
class MyClass:
    def __init__(self, cpu, ram, storage=None, gpu=None, cooler=None):  # ... 이 뒤로도 계속
        pass
```

### 2. 유연하지 못한 생성 절차

- 생성자는 모든 정보를 한 번에 받아서 처리합니다.
- 각 매개변수를 받아 처리하는 로직까지 들어가면 생성자가 매우 복잡해지고 코드를 읽기 어려워집니다.

## 파이썬 코드로 구현하기

```python
# 생성하고자 하는 객체 클래스
class House:
    def __init__(self):
        self.name = "House"
        self.walls = 0
        self.doors = 0
        self.windows = 0
        self.has_garage = False
        self.has_pool = False

    def __str__(self):
        return (f"{self.name} 정보: \n"
                f"   - 벽: {self.walls}개 \n"
                f"   - 문: {self.doors}개 \n"
                f"   - 창문: {self.windows}개 \n"
                f"   - 차고: {'있음' if self.has_garage else '없음'} \n"
                f"   - 수영장: {'있음' if self.has_pool else '없음'} \n")

# 객체의 요소를 하나하나 만드는 빌더 클래스
class HouseBuilder:
    def __init__(self, name):
        self.house = House()
        self.house.name = name

    # House의 다양한 요소 초기화
    def build_walls(self, count):
        self.house.walls = count
        return self  # 자기 자신을 반환하는 것이 핵심이다. 이를 메서드 체이닝이라 한다

    def build_doors(self, count):
        # 만약 어떤 property에 별다른 전처리가 필요하다면
        # 이곳에서 하거나, 다른 함수와 연계할 수 있다.
        self.house.doors = count
        return self

    def build_windows(self, count):
        self.house.windows = count
        return self

    def add_garage(self):
        self.house.has_garage = True
        return self

    def add_pool(self):
        self.house.has_pool = True
        return self

    # 결과 반환
    def get_result(self):
        return self.house

# 클라이언트 코드
builder_apart = HouseBuilder('DragonGoldenApart')
# 메서드 체이닝을 이용한 객체 생성
apartment = (builder_apart
             .build_walls(4)    # 이 메서드는 self, 자기 자신을 반환
             .build_doors(1)    # 따라서 다음 메서드도 이어서 쓸 수 있다
             .build_windows(2)
             .get_result()      # 마지막에 객체를 반환하고 체인이 끝난다
             )

builder_villa = HouseBuilder('LaplaceFillHouse')
villa = (builder_villa
         .build_walls(8)
         .build_doors(3)
         .build_windows(12)
         .add_garage()
         .add_pool()
         .get_result()
         )

print(apartment)
print(villa)
```

```text
DragonGoldenApart 정보: 
   - 벽: 4개 
   - 문: 1개 
   - 창문: 2개 
   - 차고: 없음 
   - 수영장: 없음 

LaplaceFillHouse 정보: 
   - 벽: 8개 
   - 문: 3개 
   - 창문: 12개 
   - 차고: 있음 
   - 수영장: 있음 
```

## 빌더 패턴의 장점

- **절차적 생성**: 객체 생성 과정을 단계별로 세밀하게 제어할 수 있습니다.
- **다양한 표현**: 같은 과정이라도 어떤 빌더를 쓰느냐에 따라 다른 결과물을 낼 수 있습니다.
- **가독성, 유지보수성 향상**: 각 단계의 의미가 분명한 메서드를 차례로 호출하므로 코드를 읽기 쉽습니다.
- **불변성**: 모든 설정을 마친 뒤 빌더가 마지막 단계에서 완성된 객체를 돌려주도록 구현할 수 있습니다.

## 파이썬이라면?

키워드 인자와 비교해 봅시다. 객체 생성이 단순하다면 굳이 빌더 패턴을 쓰지 않아도 됩니다. `House`가 키워드 인자를 받도록 만들어 두면 이렇게 끝납니다.

```python
house = House(name='MyFirst', doors=3)
```

- 객체 생성 로직이 복잡할수록 빌더 패턴이 유용합니다.
- 같은 로직, 같은 순서로 여러 결과물을 만들어야 할 때 유용합니다.

---

- 이전 글: [디자인 패턴 3 - 추상 팩토리(Abstract Factory)](/posts/2025/design-patterns-3-abstract-factory/)
