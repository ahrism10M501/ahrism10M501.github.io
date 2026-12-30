---
title: 디자인 패턴 5 - 프로토타입(prototype)
date: 2026-12-31
author: ahrism10M501
category: programming
tags: [디자인 패턴, Python]
folder: 디자인 패턴
order: 5
---
## 프로토타입 패턴이란?

이미 만들어 둔 기존 객체(prototype)를 복제하여 새로운 객체를 만드는 패턴.
new나 생성자로 객체를 처음부터 만드는 대신, 이미 잘 만들어진 원본을 그대로 복사하고 필요한 속성만 살짝 수정하여 사용한다.

## 왜 필요했을까?

비슷한 설정을 가진 객체를 매번 생성자를 호출해 만드는 것에는 한계가 있다.

### 1. 무거운 생성 비용

- 데이터베이스 조회, 파일 읽기, 복잡한 연산 등 초기화 과정이 무거운 객체를 매번 새로 만들면 성능이 떨어진다
- 이미 세팅해 둔 값이 많은데, 비슷한 객체를 하나 더 만들 때마다 모든 인자를 다시 넘겨주는건 번거롭다

```python
# 매번 무거운 초기화와 동일한 설정을 반복해야 함
enemy1 = Monster(name="고블린", hp=100, atk=15, drop_table=load_from_db())
enemy2 = Monster(name="고블린", hp=100, atk=15, drop_table=load_from_db())  # 비효율적
```

위 코드에서 이미 만들어진 객체를 복사한 뒤 공격력만 살짝 바꾼다면? 훨씬 간단하게 새로운 것을 객체를 만들 수 있다

### 2. 구체 클래스에 대한 의존성

- 객체를 직접 생성하려면, 호출하는 쪽에서 해당 객체의 정확한 클래스 이름과 내부 필드를 모두 알아야한다
- private terms 까지 모두 복사할 때는 바깥에서 새로운 객체를 똑같이 만들기 어렵다

## 파이썬 코드로 구현하기

```python
from copy import copy, deepcopy

# prototype class
class Character:
    def __init__(self, name, job, level=1, skills=None):
        self.name = name
        self.job = job
        self.level = level
        self.skills = skills if skills is not None else []

    def clone(self):
        # 내부 list까지 독립적으로 복사하여 객체 반환
        return deepcopy(self)

    def __str__(self):
        # print 등에서 호출되면 반환하는 값
        return (f"{self.name} 정보: \n"
                f"   - 직업: {self.job} \n"
                f"   - 레벨: {self.level} \n"
                f"   - 스킬: {', '.join(self.skills)} \n")


# client Code
warrior_prototype = Character("기본 전사", "전사", level=10, skills=["베기", "방어"])

# 2. 원본을 복제해서 새 객체 생성 후 필요한 부분만 수정
player1 = warrior_prototype.clone()
player1.name = "아더"
player1.skills.append("강타")

player2 = warrior_prototype.clone()
player2.name = "란슬롯"
player2.level = 15

print(warrior_prototype)
print(player1)
print(player2)
```

```txt
기본 전사 정보: 
   - 직업: 전사 
   - 레벨: 10 
   - 스킬: 베기, 방어 

아더 정보: 
   - 직업: 전사 
   - 레벨: 10 
   - 스킬: 베기, 방어, 강타 

란슬롯 정보: 
   - 직업: 전사 
   - 레벨: 15 
   - 스킬: 베기, 방어
```

## 프로토타입 패턴의 장점

- 생성 비용 절감: 초기화 로직을 건너뛰므로 생성 속도 빠름
- 복잡한 객체를 생성 간편화: 필드가 많고 설정이 복잡한 객체라도, 원본 하나만 잘 만들어두어도 여러 객체를 쉽게 찍어낼 수 있음
- 결합도 감소: 호출하는 쪽은  객체의 구체적인 타입을 몰라도 clone 메서드 만으로 같은 타입의 새 인스턴스 획득 가능
- 상태 보존(스냅샷): 실행 시점의 객체 상태를 그대로 복사할 수 있어 되돌리기나 백업 용도로 활용이 좋음

## 파이썬이라면?

파이썬에서는 굳이 clone 메서드 없이도 copy나 dataclasses의 replace를 바로 쓸수 있다

```python
import copy

# 별도 메서드 없이도 바로 깊은 복사 가능
player3 = copy.deepcopy(warrior_prototype)
player3.name = "가웨인"
```

만약 복제할 때 특정 필드를 빼야하거나, 새로 초기화가 필요로 하는 등 별도 로직이 필요하다면, 파이썬의 매직 메서드 `__copy__`, `__deepcopy__`를 직접 정의하여 사용한다.

```python
# Dataclasses를 이용한 프로토타입패턴

import copy
from dataclasses import dataclass, field, replace
from typing import Any


@dataclass
class Character:
    name: str
    job: str
    level: int = 1
    skills: list[str] = field(default_factory=list)  # 가변 필드


class PrototypeRegistry:
    def __init__(self) -> None:
        self._prototypes: dict[str, Any] = {}

    def register(self, key: str, prototype: Any) -> None:
        # 등록 시점에도 원본을 복사해 두면 외부에서 원본 변수를 수정해도 안전함
        self._prototypes[key] = copy.deepcopy(prototype)

    def create(self, key: str, **overrides: Any) -> Any:
        if key not in self._prototypes:
            raise KeyError(f"등록되지 않은 프로토타입입니다: {key}")

        # 1. 내부 리스트 등 가변 필드까지 안전하게 깊은 복사
        cloned = copy.deepcopy(self._prototypes[key])

        # 2. 덮어쓸 필드가 있다면 replace로 적용 (없으면 복제본 그대로 반환)
        if overrides:
            return replace(cloned, **overrides)
        return cloned


# 사용 예시
registry = PrototypeRegistry()
registry.register(
    "warrior",
    Character(name="기본 전사", job="전사", level=10, skills=["베기", "방어"]),
)
registry.register(
    "mage",
    Character(name="기본 마법사", job="마법사", level=10, skills=["파이어볼", "보호막"]),
)

# 원본 그대로 복제 후 가변 필드 수정
player1 = registry.create("warrior", name="아더")
player1.skills.append("강타")

# 레벨과 이름만 바꿔서 복제
player2 = registry.create("warrior", name="란슬롯", level=15)

# 원본 확인용 새 복제본
origin_check = registry.create("warrior")

print(origin_check)  # Character(name='기본 전사', job='전사', level=10, skills=['베기', '방어'])
print(player1)       # Character(name='아더', job='전사', level=10, skills=['베기', '방어', '강타'])
print(player2)       # Character(name='란슬롯', job='전사', level=15, skills=['베기', '방어'])
```