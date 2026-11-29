---
title: "넘파이 기초 - 배열 만들기와 자료형"
category: programming
folder: "데이터 다루기"
tags: [Python, NumPy, 행렬]
summary: "넘파이로 행렬을 만드는 방법과 ndarray의 자료형 규칙을 정리했습니다"
---

## 넘파이란?

넘파이(NumPy)는 파이썬에서 빠른 행렬 연산을 하기 위한 라이브러리입니다. 멀티 스레드를 활용한 대용량 행렬 계산의 기초 연산과 편의 기능, 다양한 함수를 제공해서 지금은 거의 모든 파이썬 데이터 분석 라이브러리가 넘파이를 쓰고 있습니다.

행렬 연산을 기반으로 하는 Torch 같은 인공지능 프레임워크도 넘파이의 문법을 따라가기 때문에, 넘파이를 알고 있으면 굉장히 도움이 됩니다.

## 넘파이에서 행렬 만들기

```python
import numpy as np  # 보통 np라는 이름으로 많이 사용합니다.

vector = np.array([1, 2, 3, 5])
matrix = np.array([[1, 2, 3, 5], [1, 4, 2, 3]])

list1 = [3, 2, 5, 4]
mat1 = np.array(list1)  # 리스트를 넘파이 ndarray로 변환
list2 = mat1.tolist()   # ndarray를 리스트로 변환
```

### 특별한 배열 만들기

```python
# 0 또는 1로 채워진 행렬 만들기 (모양은 (행, 열) 튜플로 넘깁니다)
zero = np.zeros((4, 5))
one = np.ones((5, 4))

# 대각 성분이 1인 행렬 만들기
identity1 = np.identity(n=5)
identity2 = np.eye(N=3, M=5, k=1)  # 행, 열, 대각선을 옮길 칸 수
```

`np.zeros(4, 5)`처럼 괄호 없이 쓰면 두 번째 인자를 자료형으로 읽어서 오류가 납니다. 모양은 꼭 튜플로 넘겨야 합니다.

`np.eye`의 `k`는 1을 채울 대각선의 위치입니다. `k=1`이면 주대각선에서 오른쪽으로 한 칸 옮겨진 자리에 1이 들어갑니다.

```text
[[0. 1. 0. 0. 0.]
 [0. 0. 1. 0. 0.]
 [0. 0. 0. 1. 0.]]
```

### 연속된 값이 있는 배열 만들기

```python
arange1 = np.arange(3, 20, 2)  # 3부터 19까지 step=2로 배열 만들기
lin1 = np.linspace(3, 20, 5)   # 3부터 20까지를 5개의 숫자로 나눈 배열 만들기
```

`arange`는 끝 값(20)을 포함하지 않고, `linspace`는 끝 값을 포함합니다.

```text
[ 3  5  7  9 11 13 15 17 19]
[ 3.    7.25 11.5  15.75 20.  ]
```

## 넘파이의 자료형

리스트와 달리 ndarray는 모든 원소가 같은 자료형을 가집니다. 서로 다른 자료형을 섞어 넣으면 하나로 맞춰집니다.

```python
ndarr2 = np.array([1, 2, 3.14, 4])
print(ndarr2)
print(type(ndarr2))
print(type(ndarr2[0]))
print(type(ndarr2[2]))
# 분명 1은 int인데도 float로 타입이 바뀝니다.

ndarr3 = np.array([1, 2, 3.14, True])
print(ndarr3)
print(type(ndarr3))
print(type(ndarr3[2]))
print(type(ndarr3[3]))
# True는 1로 변환됩니다.

ndarr4 = np.array(['1', 2, 3.14, True])
print(ndarr4)
print(type(ndarr4))
print(type(ndarr4[0]))
print(type(ndarr4[1]))
# 단 하나라도 str이 있으면 전부 str로 바뀝니다. (우선순위가 높음)
```

자료형을 직접 정하고 싶다면 `dtype`을 지정합니다.

```python
ndarr3 = np.array([1, 2, 3.14, True], dtype=int)
# 모든 요소를 int형으로 변환
print(ndarr3)
print(type(ndarr3))
print(type(ndarr3[2]))
print(type(ndarr3[3]))

ndarr4 = np.array(['1', 2, 3.14, True], dtype=int)
print(ndarr4)
print(type(ndarr4))
print(type(ndarr4[0]))
print(type(ndarr4[1]))
# 문자열이 섞여 있어도 int로 바꿀 수 있는 값이라면 dtype을 지정해 저장할 수 있습니다.
```

### dtype의 종류

자료형은 배열 안에서 `dtype=...`으로 표현되고, 종류는 다음과 같습니다.

| 분류 | 자료형 |
| --- | --- |
| 행렬 | `numpy.ndarray` |
| 부호가 있는 정수형 | `numpy.int8`, `numpy.int16`, `numpy.int32`, `numpy.int64` |
| 부호가 없는 정수형 | `numpy.uint8`, `numpy.uint16`, `numpy.uint32`, `numpy.uint64` |
| 실수형 | `numpy.float16`, `numpy.float32`, `numpy.float64` |
| 논리형 | `numpy.bool` |
| 복소수형 | `numpy.complex64` |
| 문자형 | `numpy.str_` |

## 인덱싱 맛보기

2차원 배열에서 대괄호에 숫자 하나만 넣으면 그 번호의 행을 꺼냅니다.

```python
import numpy as np

mat1 = np.array([[1, 2, 4, 3, 5],
                 [20, 30, 4, 2, 10],
                 [123, 23, 53, 12, 2],
                 [5121, 23, 53, 48, 37],
                 [12, 312, 946, 124, 568]])

num1 = mat1[3]  # [5121   23   53   48   37]
```

인덱스는 0부터 시작하므로 `mat1[3]`은 네 번째 행입니다.
