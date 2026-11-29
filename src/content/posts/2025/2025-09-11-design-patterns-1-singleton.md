---
title: "디자인 패턴 1 - 싱글톤(Singleton)"
category: programming
folder: "디자인 패턴"
order: 1
tags: [디자인 패턴, 생성 패턴, 싱글톤, Python]
summary: "인스턴스를 하나만 만들도록 보장하는 싱글톤 패턴과 그 단점, 파이썬다운 대안을 정리했습니다"
---

## 싱글톤이란?

프로그램이 실행되는 동안 딱 하나만 존재하는 인스턴스를 만들어야 할 때 쓰는 디자인 패턴입니다.

특정 클래스의 인스턴스가 1개만 생성되도록 보장해서, 그 하나의 인스턴스를 재활용합니다.

## 왜 필요했을까?

- **데이터베이스 접속 세션 관리**
- **메모리 관리**: 여러 번 반복되는 흐름에서 같은 객체를 여러 개 만들어 쓰는 문제를 해결합니다.
- **설정 관리자**: 프로그램 전체에서 같은 설정을 공유할 때
- **로깅 서비스**: 여러 곳의 로그를 한 파일에 기록할 때
- **하드웨어 자원 접근**: 프린터 같은 공유 자원에 대한 접근을 관리할 때

## 파이썬 코드로 구현하기

파이썬에서는 `__new__` 매직 메서드를 오버라이딩해서 클래스 인스턴스 생성에 관여할 수 있습니다.

```python
class MySingletone:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
```

이 클래스를 초기화하면 인스턴스가 바로 생성되지 않고 먼저 `__new__` 메서드를 거칩니다.

여기서 `MySingletone` 클래스가 가진 `_instance`에 이전에 만든 인스턴스가 있는지 확인하고, 없다면(`is None`) 부모 클래스(`object`)를 이용해 인스턴스를 만듭니다.

그 뒤로는 여러 번 초기화하더라도 클래스가 가진 `_instance`를 돌려주므로, 새 인스턴스는 생기지 않고 변수는 이미 만들어진 인스턴스를 가리키게 됩니다.

```python
mysingle1 = MySingletone()
mysingle2 = MySingletone()

print(mysingle1 == mysingle2)  # True
print(mysingle1 is mysingle2)  # True
```

이렇게 간단하게 확인해 볼 수 있습니다. 두 변수가 같은 메모리 주소를 차지하는, 똑같은 인스턴스라는 뜻입니다.

## 싱글톤의 단점

싱글톤은 다음과 같은 이유로 잘 쓰이지 않습니다.

1. **전역 상태**: 사실상 전역 변수처럼 동작해서 코드 흐름 추적과 디버깅을 어렵게 만듭니다.
2. **결합도 증가**: 많은 코드가 싱글톤 클래스에 직접 의존하게 되어 코드를 바꾸거나 교체하기 어렵습니다.
3. **테스트가 어렵다**
   - 상태 공유: 한 테스트가 바꾼 인스턴스의 상태가 다른 테스트에 영향을 줍니다.
   - Mocking이 어렵다: 테스트를 위해 가짜 객체로 바꿔 끼울 수 없어서, 항상 진짜 서비스에 접속하게 됩니다.
4. **멀티스레딩 문제**: 여러 스레드가 동시에 접근하면 인스턴스가 여러 번 생성될 수 있으므로 스레드 Lock 같은 별도 처리가 필요합니다.

## 그러니까 싱글톤보다는

싱글톤은 하나만 관리한다는 점에서 좋아 보이지만 위의 단점이 너무 큽니다. 싱글톤을 써야겠다는 생각이 들 때는 이것부터 고려해 봅시다.

- **의존성 주입**: 필요한 객체를 외부에서 생성해 넘겨줍니다.
- **객체를 인자로 전달**: 전역 접근 대신 필요한 곳에 객체를 직접 넘기는 편이 더 명확할 수 있습니다.

## 파이썬에서는 이렇게 쓰세요

### 1. 모듈 사용하기

파이썬은 모듈을 처음 `import`할 때 단 한 번만 로드하고, 그 뒤로는 메모리에 올라간 객체를 재사용합니다. 그래서 모듈이 자연스럽게 싱글톤 역할을 합니다.

### 2. 데코레이터 사용하기

클래스에 데코레이터(`@`)를 붙여 싱글톤 동작을 부여합니다.

```python
def singleton(cls):
    instances = {}
    def get_instance(*args, **kwargs):
        if cls not in instances:
            instances[cls] = cls(*args, **kwargs)
        return instances[cls]
    return get_instance

@singleton
class Singleton:
    def __init__(self, value):
        self.value = value
```

### 3. 메타클래스 사용하기

메타클래스는 클래스를 만드는 클래스입니다. 클래스의 생성 과정을 제어해서 싱글톤을 구현합니다.

```python
class SingletonMeta(type):
    _instances = {}
    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            instance = super().__call__(*args, **kwargs)
            cls._instances[cls] = instance
        return cls._instances[cls]

# 싱글톤으로 만들고 싶은 클래스에 메타클래스 지정
class MySingleton(metaclass=SingletonMeta):
    pass
```

---

- 이전 글: [디자인 패턴은 왜 필요할까](/posts/2025/design-patterns-intro/)
- 다음 글: [디자인 패턴 2 - 팩토리 메서드(Factory Method)](/posts/2025/design-patterns-2-factory-method/)
