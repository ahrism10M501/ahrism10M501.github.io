---
title: "Python으로 만들어보는 프로젝트 1 - 계산기 만들기"
category: programming
folder: "Python 프로젝트"
order: 1
tags: [python, 함수, 자료형, 반복문, 예외처리]
summary: "출력, 자료형, 함수, 조건문, 콜렉션, 반복문, 예외 처리, 일급함수를 익히며 계산기와 학점 계산기를 만들어 봅니다"
---

이전 글: [Python으로 만들어보는 프로젝트 0 - 환경 설정](/posts/2025/python-projects-0-setup/) · 다음 글: [Python으로 만들어보는 프로젝트 2 - 자동차 판매하기](/posts/2025/python-projects-2-car-sales/)

---

## 목표

1. 원하는 값을 콘솔에 출력할 수 있다
2. 변수를 선언하고 자료형을 설명할 수 있다
3. 간단한 연산자와 조건문을 사용할 수 있다
4. 함수를 이용해 이를 여러 번 활용할 수 있다
5. 반복문을 활용해 여러 번 계산할 수 있다
6. 리스트와 딕셔너리를 이용해 값을 비교할 수 있다
7. 파이썬에서 함수의 특별한 사용을 해 볼 수 있다
8. 예외 처리와 `try-except`문으로 오류에 대처할 수 있다

> **안내**: 최종 목표인 계산기 코드가 학점 계산기보다 쉽습니다. 학점 계산기는 숙련자와 함께 공부하려고 만든 예제이기 때문입니다. 같이 할 사람이 없다면 GPT 같은 AI에게 설명을 들으며 진행하시기 바랍니다.

# 첫 번째, 간단한 계산 함수 만들기

함수를 이용해 두 값을 받고 계산 결과를 출력하는 함수를 만들어 봅시다.

```python
# 예시
def _function(x1, x2):
    result = x1*x2 + x2*x1
    print(result)
```

**문제 1.** 두 값을 받아 더한 값을 `return`하는 함수 `adder`를 만들어 보세요.

<details>
<summary>정답</summary>

```python
def adder(num1, num2):
    return num1 + num2

print(f"3 + 4 = {adder(3, 4)}")
```

</details>

**문제 2.** 다음 수학식을 구현해 보세요. $f(x) = x^2 + 2x + 5$

<details>
<summary>정답</summary>

```python
def myf(x):
    form = x**2 + 2*x + 5
    print(form)
    return form

print(f"f(x) = x^2+2x+5 => f(5) = {myf(5)}")
```

</details>

**문제 3.** 직각삼각형의 밑변 길이와 높이를 받아 빗변의 길이와 각도를 구하는 함수를 만들어 보세요.

<details>
<summary>정답</summary>

```python
# math 모듈은 이미 만들어진 수학 함수를 가지고 있습니다.
# 이 모듈을 가져오면 복잡한 계산을 훨씬 쉽게 할 수 있습니다.
from math import sqrt, asin, pi

def pythagoras(width, height):
    hypotenuse = sqrt(width**2 + height**2)
    # arcsin으로 각도 구하기
    radian = asin(height / hypotenuse)
    return (hypotenuse, radian)

print(f"밑변의 길이 3, 높이 4 일 때, 빗변의 길이 {pythagoras(3, 4)[0]}, 각도 {pythagoras(3, 4)[1]}rad, {pythagoras(3, 4)[1]/pi*180}˚")

# 변수에 담으면 아래 width와 height를 한 번만 고치면 됩니다.
# 변수가 없었다면 바로 위 print 문처럼 모든 (3, 4)를 바꿔야 했을 겁니다.
# 밑변이 10, 높이가 30일 때의 결과도 볼까요? 아래 값을 바꿔 보세요.
width, height = (3, 4)
value = pythagoras(width, height)
print(f"밑변의 길이 {width}, 높이 {height} 일 때, 빗변의 길이 {value[0]}, 각도 {round(value[1], 4)}rad, {round(value[1]/pi*180)}˚")
```

</details>

문제를 풀면서 필요한 개념들을 아래에 정리했습니다.

## 1. 변수와 출력

```python
print("주어진 값: ", 100)
```

파이썬에서는 기본적으로 `print`로 원하는 값을 출력합니다. 괄호 안에 있는 값들을 콘솔(터미널)에 출력하는 함수입니다.

```python
value = 100
message = "원하는 값?"
print(value)
print(message)
```

변수는 값을 담는 공간입니다. 무언가를 만들어 놓고 이름표를 붙이는 것과 같습니다. 위의 `value = 100`에서 `value`는 100에 붙은 이름표입니다. 그래서 아래 `print`에서 `value`를 부르니 100이 뛰어옵니다.

지금은 `print`가 `value`와 `message`를 불러서 차례대로 출력할 뿐, 중간에 원하는 말을 넣을 수 없습니다. 예를 들어 "입력하신 값은 100입니다. 감사합니다." 같은 메시지를 출력해야 할 때는 어떻게 해야 할까요?

```python
# 1. 띄어쓰기 (파이썬에서 주석은 #을 사용합니다)
print("입력하신 값은", value, "입니다. 감사합니다")

# 2. C언어 스타일로 쓰기
print("입력하신 값은 %d입니다. 감사합니다" % value)

# 3. format 사용하기
print("입력하신 값은 {}입니다. 감사합니다.".format(value))

# 4. f-string 사용하기
print(f"입력하신 값은 {value}입니다. 감사합니다.")
```

여기서는 거의 모든 경우에 f-string으로 메시지를 출력합니다. f-string은 `""`로 묶인 문자열 앞에 `f`를 붙여서 쓰며, 문자열 안의 중괄호(`{}`)에 원하는 변수나 수식을 넣으면 따로 계산되어 출력됩니다.

```python
print(f"30+100*20/(30-20) = {30+value*20/(30-20)}")
```

## 2. 자료형

본래 컴퓨터는 바보라서 '1'과 '일'을 구분하지 못합니다. 파이썬은 자동으로 구분해 주지만, 아직도 이걸 직접 구분해 줘야 하는 일이 빈번합니다.

### 파이썬 자료형의 종류

| 자료형 | 범위 | 예시 |
| --- | --- | --- |
| `str` | 문자열, 문자 | `'a'`, `'가'`, `"string"`, `"문자열입니다"` |
| `int` | 정수 (파이썬은 크기 제한이 없음) | `-103`, `5021`, `8282`, `100` |
| `float` | 실수, 유효숫자 약 15자리, 약 $\pm 1.8 \times 10^{308}$ | `3.1415926585`, `2.71828` |
| `bool` | 참/거짓 | `True`, `False` (각각 1, 0처럼 계산됨) |
| `None` | 없음, 비어 있음 | `None` |

자주 쓰다 보면 알게 되니 너무 고통받지는 마세요.

### 변수의 자료형 확인하기

```python
val = 23
print(type(val))  # <class 'int'>
val = 22.40
print(type(val))  # <class 'float'>
val = 'c'
print(type(val))  # <class 'str'>
val = 'cycle'
print(type(val))  # <class 'str'>
val = True
print(type(val))  # <class 'bool'>
val = False
print(type(val))  # <class 'bool'>
```

## 3. 연산자(operator)

더하기, 빼기, 곱하기, 나누기는 기초 중의 기초입니다. 굳이 설명하지 않아도 컴퓨터의 어원(계산하다)만 알면 그 중요성은 충분하죠.

```python
print(1 + 1)    # 2
print(2 - 1)    # 1
print(10 * 3)   # 30
print(20 / 3)   # 나누기: 6.666666666666667
print(20 % 3)   # 나머지: 2
print(20 // 3)  # 정수 나눗셈(몫): 6
print(2 ** 3)   # 거듭제곱: 8
```

변수가 `int`나 `float` 자료형이라면 변수끼리 연산할 수도 있습니다.

```python
value1 = 23
value2 = 4
print(value1 * value2)
```

## 4. 함수

함수는 어떤 코드들을 하나로 묶어 놓은 변수라고 생각하시면 됩니다. 길고 복잡한 연산을 여러 번, 여러 곳에서 써야 할 때, 함수로 묶어 두면 불러서 몇 번이고 재사용할 수 있습니다.

```python
def hello(name: str = "Console"):
    print(f"Hello World! I am {name}")

hello()
hello()
hello("damin")
hello("YOUR FATHER")  # 두둥둥 두둥
```

함수는 `def`로 선언하고 `:`로 끝냅니다. 그 아래 줄은 탭을 한 번 눌러 들여 씁니다. `:` 하나에 탭 하나씩 들어간다고 생각하면 됩니다.

`hello` 함수가 없었다면 매번 `print()`를 치느라 꽤 힘들었을 겁니다.

함수의 주요 기능은 매개변수(인자)를 받아 올 수 있다는 것입니다. `hello`는 `name`이라는 인자를 하나 받고, 이를 함수 안에서 변수처럼 사용합니다.

`def hello(name: str = "Console"):`처럼 `=`로 기본값을 주면, 값 없이 호출했을 때 자동으로 그 값이 들어갑니다. 인자를 주고 호출하면 준 값으로 변수가 만들어집니다.

```python
hello()          # Hello World! I am Console
hello("damin")   # Hello World! I am damin
```

### return

함수 안에서 만든 변수는 함수 밖에서 쓸 수 없습니다. 이를 변수의 scope(사용 범위)라고 합니다. ([관련 문서](https://wikidocs.net/24))

함수 안의 값을 밖에서도 쓰려면 `return`으로 값을 밖으로 내보냅니다.

```python
# 1. 반환 값(return)이 있는 함수
def addOne_with_return(n):
    print(f"[with_return] 내부 실행: {n} + 1")
    return n + 1  # 계산된 값을 '반환'합니다.

# 2. 반환 값(return)이 없는 함수 (None 반환)
def addOne_no_return(n):
    print(f"[no_return] 내부 실행: {n} + 1")

# 결과 1: 5가 반환되어 print()에 전달됩니다.
result1 = addOne_with_return(4)
print(f"함수 호출 결과 (with_return): {result1}")
# 출력: 5

print("-----------------")

# 결과 2: None이 반환되어 print()에 전달됩니다.
result2 = addOne_no_return(4)
print(f"함수 호출 결과 (no_return): {result2}")
# 출력: None
```

# 두 번째, 간단한 계산기 만들기

함수를 이용해 간단한 계산기를 만들어 봅시다. 코드에 쓰인 조건문과 반복문은 아래에서 정리합니다.

<details>
<summary>코드</summary>

```python
def calculator():
    print("계산기가 실행되었습니다")

    # 지원하는 계산 지정하기
    OPERATORS = ['+', '-', '/', '*']

    while True:
        if (numbers := input("두 숫자를 입력하세요! ")):
            # 파이썬의 unpack 기능과 comprehension 기능
            # unpack: 어떤 값이 2개 이상으로 이루어져 있을 때, 그 개수만큼의 변수를 좌항에 두어 바로 꺼낼 수 있다
            # comprehension: 리스트 안에서 for 문을 이용해 특정 배열을 빠르게 작성할 수 있다
            num1, num2 = [float(num) for num in numbers.lower().strip().split(' ')]

            operator = input("연산자를 입력하세요! ")

            # strip()은 문자열 뒤에 붙일 수 있는 메서드입니다.
            # 좌우의 공백 문자를 지우고 온전한 텍스트만 남깁니다.
            # "   안녕!     ".strip() == "안녕!"
            # "   이것은 예시 입니다.   ".strip() == "이것은 예시 입니다."
            # 문자열 중간의 공백은 없어지지 않으니 주의하세요
            if operator.strip() == "exit":
                print("계산기를 종료합니다")
                break

            # in은 좌항의 요소가 우항의 콜렉션에 있는지 없는지를 따집니다.
            # 배열이면 각 요소와 비교하고,
            # 문자열이면 그 문자가 있는지를 검색합니다.
            elif operator.strip() not in OPERATORS:
                print("지원하지 않는 계산 형식입니다")
                continue

            if operator == "+":
                print(f"{num1} + {num2} = {num1+num2}")

            if operator == "-":
                print(f"{num1} - {num2} = {num1-num2}")

            if operator == "/":
                if num2 is None or num2 == 0:
                    print("0 으로는 나눗셈을 수행할 수 없습니다")
                    continue
                print(f"{num1} / {num2} = {num1/num2}")

            if operator == "*":
                print(f"{num1} * {num2} = {num1*num2}")

if __name__ == "__main__":
    calculator()
```

</details>

## 5. 조건문

어떤 조건에 따라 실행할 코드와 실행하지 않을 코드를 고르는 것이 조건문입니다.

```python
# 콘솔에서 값 입력받기
num = input("숫자 입력!! ")  # 입력값은 모두 str 자료형이라 바로 숫자 연산을 할 수 없습니다.
num = float(num)  # 값을 float 자료형으로 바꿉니다. int, bool도 같은 방식으로 괄호 안에 넣으면 됩니다.

# 첫 번째 조건문
if num < 10:
    print("10 보다 작습니다")

# 첫 번째 조건문이 False일 때 비교
elif num > 10 and num < 100:
    print(f"{num}은 10과 100 사이의 숫자입니다")

# 모든 조건문이 False일 때 실행
else:
    print(num)
```

`if` 뒤에는 조건이 오고, 이 값은 반드시 `True`/`False`의 `bool` 자료형이어야 합니다. `True`면 아래 코드를 실행하고, `False`면 통과합니다.

그럼 다음은 어떻게 될까요?

```python
while True:  # while은 반복문입니다. 뒤에서 배웁니다.
    if (c := input("입력하세요")):  # python 3.8 이상에서만 동작
        print(c)
    else:
        print("입력 값이 없습니다")
```

`c`에 `input`의 결과를 할당하면서 동시에 `if` 조건을 확인하고 있습니다. 입력 없이 바로 Enter를 누르면 값은 빈 문자열(`''`)이 되고, 빈 문자열은 `False`로 취급되어 `if`를 건너뛰고 `else`를 실행합니다.

직접 실행해 보면 확실해질 겁니다. 반복문까지 공부한 다음, 바로 계산기 MVP(Minimum Viable Product)를 만들어 보겠습니다.

## 6. 콜렉션(리스트, 튜플, 딕셔너리, 셋)

변수에 숫자나 문자 하나만 담는다면, 숫자가 여러 개일 때 너무 귀찮을 겁니다. 옛날 C언어부터 지금의 파이썬까지 이런 데이터는 **배열**이라는 방식으로 다뤄 왔습니다. 그중에서도 파이썬은 똑똑하고 편한 배열 방식 4가지를 제공합니다.

### 리스트

리스트는 파이썬에서 가장 많이 쓰는 기본 배열 형식입니다.

```python
# 배열 선언하기
arr1 = [3, 1, 2, 4, 5]
arr2 = [3, '나', 5, 2.12, 2, 100, True]  # 다양한 값을 순서대로 묶어 놓을 수 있습니다.

# 리스트 안에 리스트를 넣을 수도 있습니다. 이런 형식을 2차원 배열이라고 합니다.
arr3 = [arr1, '이런', 54, 2.71828, 3.1415, ['더하기', '빼기', '적분']]
```

배열에서 값을 불러오는 방법은 두 가지입니다.

**인덱싱**: 배열 안의 한 위치를 지정해서 가져옵니다.

```python
print(arr1[1])
# 파이썬에서 배열은 0부터 시작합니다. 1이라면 2번째 요소를 가져옵니다.
# 결과: 1 (type = int)

print(arr2[3])
# 결과: 2.12 (type = float)

print(arr2[6])
# 결과: True (type = bool)

print(arr3[5])
# 결과: ['더하기', '빼기', '적분'] (type = list)

print(arr3[5][1])  # 배열을 불러온 다음 다시 배열 부르기
# 결과: '빼기' (type = str)
```

**슬라이싱**: 배열의 범위를 지정해서 가져옵니다.

```python
print(arr1[1:4])  # 1번 요소부터 3번 요소까지 (4번은 포함하지 않음)
# 결과: [1, 2, 4] (type = list)

print(arr2[:])  # 숫자가 없으면 모든 데이터를 뜻합니다
# 결과: [3, '나', 5, 2.12, 2, 100, True]

print(arr2[::2])
# 슬라이싱의 세 번째 칸은 step입니다. 원하는 칸만큼 띄워서 가져옵니다.
# 결과: [3, 5, 2, True]

print(arr1[::-1])  # 거꾸로 불러오기
# arr1 = [3, 1, 2, 4, 5]
# 결과: [5, 4, 2, 1, 3]
```

**range**

1부터 100까지 1, 2, 3, …, 100을 그때마다 직접 넣는 건 너무 귀찮습니다. 파이썬에는 이를 자동으로 만들어 주는 `range` 함수가 있습니다.

```python
print(list(range(0, 100)))
```

"0부터 99까지의 숫자를 list 형식으로 쭉 만들어 주세요!"라는 뜻입니다. `range`는 **마지막 숫자가 포함되지 않는다는 것**을 꼭 기억해 주세요.

### 튜플

리스트와 거의 비슷하지만, **한 번 만들면 내용을 바꿀 수 없다(immutable)**는 중요한 차이가 있습니다. 그래서 프로그램이 실행되는 동안 변하면 안 되는 데이터를 안전하게 보관할 때 씁니다.

```python
# 튜플 선언하기
my_tuple = (1, 2, 'a', 'b')
print(my_tuple)
# 결과: (1, 2, 'a', 'b')

# 인덱싱과 슬라이싱은 리스트와 똑같이 할 수 있음
print(my_tuple[2])
# 결과: 'a'

# 값을 바꾸려고 하면 에러가 발생
# my_tuple[0] = 5  # TypeError 발생
```

### 딕셔너리

'사전'이라는 이름처럼 **Key-Value(키-값)** 쌍으로 데이터를 저장하는 자료형입니다. 리스트처럼 순서(인덱스)로 값을 찾는 게 아니라 고유한 키로 값을 찾습니다. 키는 중복될 수 없습니다.

```python
# 딕셔너리 선언하기
my_dict = {
    'name': '홍길동',
    'age': 25,
    'city': '서울'
}

# Key를 이용해 Value 불러오기
print(my_dict['name'])
# 결과: '홍길동'

# 새로운 Key-Value 쌍 추가하기
my_dict['job'] = '개발자'
print(my_dict)
# 결과: {'name': '홍길동', 'age': 25, 'city': '서울', 'job': '개발자'}

# 기존 값 수정하기
my_dict['age'] = 26
print(my_dict['age'])
# 결과: 26
```

### 셋

'집합'을 다루는 자료형으로, 큰 특징이 두 가지 있습니다.

1. **중복된 값을 허용하지 않습니다.**
2. **순서가 없습니다.**

그래서 데이터의 중복을 없애거나 합집합·교집합 같은 집합 연산을 할 때 유용합니다.

```python
# 셋 선언하기 (중복된 2와 3은 하나만 남습니다)
my_set = {1, 2, 3, 2, 3, 4}
print(my_set)
# 결과: {1, 2, 3, 4} (순서는 다를 수 있습니다)

# 셋의 유용한 기능: 리스트의 중복 값 제거
my_list = ['A', 'B', 'A', 'C', 'B', 'D']
unique_list = list(set(my_list))
print(unique_list)
# 결과: ['A', 'B', 'C', 'D'] (순서는 다를 수 있습니다)

# 집합 연산
set1 = {1, 2, 3, 4}
set2 = {3, 4, 5, 6}

# 합집합 (Union)
print(set1 | set2)
# 결과: {1, 2, 3, 4, 5, 6}

# 교집합 (Intersection)
print(set1 & set2)
# 결과: {3, 4}
```

## 7. 반복문

파이썬에는 같은 작업을 반복해서 수행하게 해 주는 반복문이 있습니다. 대표적으로 `for`와 `while`이 있고, 각자 역할이 다릅니다.

### for

`for` 문은 리스트, 튜플, 문자열처럼 순회 가능한(iterable) 객체의 요소를 하나씩 꺼내 반복 실행할 때 씁니다. "배열에 있는 모든 요소에 대해 한 번씩 실행해 줘!"라는 뜻으로 이해하면 쉽습니다.

```python
# 리스트의 모든 요소를 하나씩 출력하기
fruits = ['사과', '바나나', '딸기']

for fruit in fruits:
    print(f"나는 {fruit}를 좋아합니다!")

# 결과:
# 나는 사과를 좋아합니다!
# 나는 바나나를 좋아합니다!
# 나는 딸기를 좋아합니다!

# range() 함수와 함께 사용하기
# 0부터 4까지의 숫자에 대해 반복합니다.
for i in range(5):
    print(f"현재 숫자는 {i} 입니다.")

# 결과:
# 현재 숫자는 0 입니다.
# 현재 숫자는 1 입니다.
# 현재 숫자는 2 입니다.
# 현재 숫자는 3 입니다.
# 현재 숫자는 4 입니다.
```

### 컴프리헨션

컴프리헨션은 **파이썬만의 특별한 기능**입니다. 어떤 패턴에 따라 반복되는 수열로 리스트를 만들고 싶을 때 씁니다. 리스트, 셋, 딕셔너리 안에 한 줄로 압축해서 쓸 수 있어 코드가 아주 간결해집니다.

```python
def my_function(x):
    return x**3 + x*x*3 - x + 1

arr1 = [my_function(num) for num in range(2, 5)]

# random은 난수(랜덤한 수)를 만드는 걸 도와주는 모듈입니다.
# 나중에 numpy를 하면서 다른 모듈도 사용하겠습니다.
import random
arr = [random.randint(1, 20) for i in range(1, 20)]
# 1부터 20 사이의 랜덤한 정수 리스트 만들기
```

### break와 continue

반복문을 돌다가 특정 조건에서 반복을 멈추거나, 아래 과정을 건너뛰고 다음 반복으로 넘어갈 때 씁니다.

- **break**: 반복문을 즉시 완전히 멈추고 빠져나옵니다.
- **continue**: 현재 반복을 건너뛰고 바로 다음 반복을 실행합니다.

```python
# break 예시: 5를 만나면 반복 중단
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
for num in numbers:
    if num == 5:
        print("5를 찾았으니 중단합니다.")
        break
    print(num)
# 결과:
# 1
# 2
# 3
# 4
# 5를 찾았으니 중단합니다.

# continue 예시: 짝수만 건너뛰기
for num in numbers:
    if num % 2 == 0:  # 짝수이면
        continue      # 아래 코드를 실행하지 않고 다음 반복으로 넘어감
    print(f"홀수: {num}")
# 결과:
# 홀수: 1
# 홀수: 3
# 홀수: 5
# 홀수: 7
# ...
# 홀수: 13
```

### while

`while` 문은 조건이 `True`인 동안 코드를 계속 반복합니다. `if` 문이 `True`일 때 아래 코드를 실행하는 것과 비슷하죠. `for` 문이 정해진 횟수만큼 반복한다면, `while`은 조건이 만족되는 동안 끝없이 반복할 수 있습니다.

아주 주의할 점이 있습니다. `while` 문 안에서 조건의 상태가 변하지 않으면 무한 루프에 빠집니다.

```python
# 숫자가 5보다 작은 동안 1씩 더하며 출력
count = 1
while count < 5:
    print(f"현재 숫자는 {count} 입니다.")
    count = count + 1  # count 값을 1씩 늘려 언젠가 루프가 끝나게 함

print("반복문이 종료되었습니다.")

# 결과:
# 현재 숫자는 1 입니다.
# 현재 숫자는 2 입니다.
# 현재 숫자는 3 입니다.
# 현재 숫자는 4 입니다.
# 반복문이 종료되었습니다.
```

```python
# 의도적인 무한 루프로 계속해서 입력받기
while True:
    val = input("입력: ")

    # 무한 루프를 끝내는 조건 설정
    if val == "exit":
        break  # break로 현재 반복문 한 개를 빠져나옵니다.

    print(float(val) * 2 + 3)
```

# 세 번째, 학점 계산기 만들기

파이썬의 예외 처리와 유연한 일급함수를 이용해 학점을 계산하는 프로그램을 만들어 보겠습니다. 예외 처리와 일급함수는 코드 아래에서 정리합니다.

<details>
<summary>코드</summary>

```python
import math
import logging
import random

# 로그 설정
logging.basicConfig(level=logging.INFO)

# 특정 문자를 특정 숫자로 바꾸는 딕셔너리를 미리 만들어 놓습니다.
GRADE_TO_SCORE = {
    'a+': 4.5, 'a': 4.0, 'b+': 3.5, 'b': 3.0,
    'c+': 2.5, 'c': 2.0, 'd+': 1.5, 'd': 1.0,
    'f': 0.0
}

# 값을 전처리하면서 동시에 예외 처리도 하려고 함수로 분리합니다.
# 특정 문자가 들어오면 이를 특정 점수로 반환합니다.
def grade_to_score_converter(grade: str) -> float:
    grade = grade.strip().lower()
    if grade not in GRADE_TO_SCORE:
        raise ValueError(f"잘못된 성적 입력: {grade}")
    return GRADE_TO_SCORE[grade]

# 한 학생의 평균 평점을 계산하는 함수입니다.
def calc_gpa(grades: list) -> float:
    try:
        # 전체 점수
        # sum은 리스트나 튜플에 있는 모든 숫자의 합계를 구합니다.
        # 여기서 grades는 2차원 배열이므로 각 배열을 하나씩 꺼내어 계산합니다
        total_points = sum(grade_to_score_converter(grade.strip()) * credit for grade, credit in grades)

        # 전체 학점
        total_credits = sum(credit for _, credit in grades)

        # 평균 반환
        return total_points / total_credits if total_credits > 0 else 0.0

    except Exception as e:
        logging.error(f"평균 계산 중 오류: {e}")
        return 0.0

# 통계 함수입니다.
def calc_class_avg(scores):
    # len은 배열의 길이를 반환합니다
    return sum(scores) / len(scores)

def calc_class_std(scores):
    class_avg = calc_class_avg(scores)
    return math.sqrt(sum((x - class_avg) ** 2 for x in scores) / len(scores))

# 성적과 학점을 콘솔에서 입력받는 함수입니다.
# 이렇게 분리해 두면, 나중에 파일에서 데이터를 가져올 때처럼 입력이 필요 없는 경우 생략하기 쉽습니다.
def input_grades() -> list:
    grades = []
    print("성적과 학점을 입력해주세요 (예: A 3). 종료하려면 'end'를 입력하세요.")
    while True:
        try:
            raw = input().strip()
            if raw.lower() == 'end':
                break

            grade, credit = raw.split()
            credit = int(credit)

            # 함수에 입력을 넣어 입력 값이 올바른지 검사 (예외 처리 기능 재사용)
            score = grade_to_score_converter(grade)
            grades.append((grade, credit))

        except ValueError as e:
            print(f"입력 오류: {e}")
        except Exception as e:
            print(f"알 수 없는 오류: {e}")
    return grades

# 위의 함수는 한 학생의 성적을, 이 함수는 여러 학생의 성적을 입력받도록 설계했습니다.
def userInputScore() -> list:
    """ 다수 학생 입력 받아 전체 평균과 표준편차 계산 """
    all_scores = []
    while True:
        print("\n--- 학생 성적 입력 ---")
        grades = input_grades()
        if not grades:
            print("입력된 성적이 없습니다.")
            continue

        avg = calc_gpa(grades)
        all_scores.append(avg)
        print(f"학생의 평균 평점(GPA): {avg:.2f}")

        cont = input("다음 학생을 입력하시겠습니까? (Y/n): ").strip().lower()
        if cont == 'n':
            break

    if all_scores:
        return all_scores
    else:
        print("입력된 학생이 없습니다.")
        return []

# 미리 만들어 둔 데이터입니다.
# 원하는 조건대로 가짜 데이터를 만듭니다.
def make_dummies(n=20, num_lecture: range = range(5, 7)):
    """
    n: 학생의 수
    num_lecture: 한 학생당 강의 개수
    """
    # 컴프리헨션을 이용해서 키와 값을 뒤집습니다.
    # 꽤 자주 쓰는 형식이니 기억해 둘 만합니다.
    # value를 key로, key를 value로 사용하는 모습이 보입니다.
    score_to_grade = {v: k for k, v in GRADE_TO_SCORE.items()}

    dummies = []
    for _ in range(n):
        dummy = []
        for _ in num_lecture:
            score = score_to_grade[random.choice(list(score_to_grade.keys()))]
            credit = random.randint(2, 3)
            dummy.append([score, credit])
        dummies.append(dummy)

    return dummies

# 가짜로 만든 데이터 무더기의 점수를 구합니다.
def dummyScore(dummies):
    all_scores = []
    for dummy in dummies:
        avg = calc_gpa(dummy)
        all_scores.append(avg)
    return all_scores

def main():
    # 일급함수의 사용!
    # 나중에 통계를 추가하고 싶을 때, 다른 곳은 손댈 필요 없이 여기에만 추가하면
    # 콘솔에 자동으로 추가되고 사용자가 쓸 수 있습니다.
    tech_stat = {'조회': len, '평균': calc_class_avg, '표준편차': calc_class_std, '최소': min, '최대': max}
    # 숙제: 인터넷에서 통계 함수 하나를 찾아 구현하고, 이를 추가해 보자.

    # 전체 학점을 구합니다
    dummy = make_dummies(n=100)
    dummy_score = dummyScore(dummy)
    user_input_scores = userInputScore()
    all_scores = dummy_score + user_input_scores

    if not all_scores:
        print("통계를 낼 데이터가 없습니다. 프로그램을 종료합니다.")
        return

    print("\n입력이 완료되었습니다.\n통계를 확인할 수 있습니다.\n종료하시려면 종료 를 입력해주세요.")
    print("조회 가능한 통계: ", ', '.join(tech_stat.keys()))

    while True:
        selector = input("어떤 통계를 보고 싶으신가요: ").strip()
        if selector.strip() in list(tech_stat.keys()):
            stat = tech_stat[selector](all_scores)
            print(f"{selector}: {stat:.4f}")

        elif selector.strip() == "종료":
            print("프로그램을 종료합니다.")
            break
        else:
            print("유효하지 않은 입력입니다")
            print("조회 가능한 통계: ", ', '.join(tech_stat.keys()))
    return

if __name__ == "__main__":
    main()
```

</details>

## 8. 오류 처리하기

프로그램을 만들다 보면 다양한 오류를 만나게 됩니다. 이를 고치는 과정을 디버깅이라고 하죠.

하지만 웹사이트 같은 곳에서 오류 하나 때문에 프로그램이 멈춰 버리면 큰 손해로 이어지기 쉽습니다. 그래서 예상되는 오류는 미리 로직으로 막고, 예상하지 못한 오류가 나더라도 자연스럽게 다음 동작을 이어 가는 방법이 필요합니다. 파이썬에서는 이를 `try-except` 문으로 쉽게 구현할 수 있습니다.

**1. 오류 발생시키기**

```python
def divider(num1, num2):
    # raise 문으로 뒤에 있는 오류를 일으킬 수 있습니다.
    # 수를 0으로 나누려 하면 파이썬 안에서도 같은 오류가 발생할 겁니다.
    if num2 == 0:
        raise ZeroDivisionError("0으로 나눌 수 없습니다")
    return num1 / num2
```

**2. 발생한 오류 처리하기**

```python
num1 = [1, 3, 4, 2, 0, 9, 8, 3]
num2 = [3, 2, 0, 3, 2, 0, 10, 2]
result = []

for n1 in num1:
    for n2 in num2:
        try:
            result.append(divider(n1, n2))

        # try 블록에서 오류가 발생하면 except가 잡아 옵니다.
        # 위에서부터 어떤 종류의 오류인지 비교합니다.
        # 어느 곳에도 해당하지 않으면 Exception에서 잡힙니다.
        except ZeroDivisionError as e:
            print(f"0으로 나눌 수 없습니다. {e}")
            print("값을 None으로 저장합니다")
            result.append(None)

        except Exception as e:
            print(f"예상치 못한 오류 발생: {e}")

        # finally는 무슨 일이 있든 실행되는 블록입니다.
        # try에서 오류가 발생해서 멈춰도 finally 블록은 실행됩니다.
        finally:
            print(result[-1])

print(result)
```

### 예외 처리 실제 예제 살펴보기

```python
def print_user_info(user_dict):
    try:
        name = user_dict['name']
        age = user_dict['age']
        city = user_dict['city']
        return f"{city}에 사는 {name}님은 {age}살입니다."
    except KeyError as e:
        return f"{e} 정보가 없습니다."

user1 = {'name': '홍길동', 'age': 25, 'city': '서울'}
user2 = {'name': '이몽룡', 'city': '남원'}

print(print_user_info(user1))
print(print_user_info(user2))
```

## 9. 파이썬의 일급함수

파이썬은 함수를 변수에 담아 놓을 수 있습니다. (정말 특별합니다.) 즉 `fn = myFunction`처럼 함수를 변수에 담았다가 나중에 `print(fn(2, 3))`처럼 쓸 수 있습니다.

```python
import math

def myFunction(p1: list | tuple, p2: list | tuple):
    """
    두 점 사이의 거리를 계산하는 함수입니다.

    args:
        p1 : list or tuple (x, y)
        p2 : list or tuple (x, y)
    """
    x = p1[0] - p2[0]
    y = p1[1] - p2[1]
    distance = math.sqrt(x**2 + y**2)
    return distance

point1 = (2, 5)
point2 = (10, 11)
distance = myFunction  # 함수에 다른 이름을 쥐여 주다

print(distance(point1, point2))
```

단순히 새 이름을 붙이는 건 별로 유용해 보이지 않을 수 있습니다. 하지만 함수를 리스트나 딕셔너리에 담을 수 있게 되는 순간부터 쓰임이 무궁무진해집니다.

```python
def to_uppercase(text):
    return text.upper()

def to_lowercase(text):
    return text.lower()

def reverse_text(text):
    return text[::-1]

if __name__ == "__main__":
    # 각 명령(Key)과 실행할 함수(Value)를 연결했습니다.
    # 이렇게 해 두면 나중에 내용을 고칠 때 편합니다
    TRANSFORMATIONS = {
        '대문자': to_uppercase,
        '소문자': to_lowercase,
        '거꾸로': reverse_text
    }

    my_text = "Hello Python World"
    command = input("어떤 변환을 원하세요? (대문자, 소문자, 거꾸로): ")

    try:
        # 딕셔너리에서 명령에 맞는 함수를 찾아 실행합니다.
        # input의 값을 '키'로 딕셔너리에서 함수를 꺼내고,
        # 그 함수에 ()를 붙여 실행합니다.

        # 일급함수로 쓸 때는 함수 이름만 씁니다.
        # ()를 붙이면 바로 실행되니 주의하세요!
        result = TRANSFORMATIONS[command](my_text)
        print(f"변환 결과: {result}")
    except KeyError:
        print("지원하지 않는 명령입니다.")
```

# 최종 목표, 계산기

지금까지 배운 함수, 딕셔너리, 일급함수, 예외 처리를 모두 써서 계산기를 완성합니다. `2+3`처럼 한 줄로 식을 입력하고, 직전 결과를 `ans`로 다시 쓸 수 있습니다.

```python
# 사칙연산 및 기타 연산을 위한 함수들 정의
def adder(num1, num2):
    """더하기 함수"""
    return num1 + num2

def subber(num1, num2):
    """빼기 함수"""
    return num1 - num2

def multiculator(num1, num2):
    """곱하기 함수"""
    return num1 * num2

def divider(num1, num2):
    """나누기 함수"""
    if num2 == 0:
        raise ValueError("0으로 나눌 수 없습니다")
    return num1 / num2

def remainder(num1, num2):
    """나머지 연산 (%)"""
    if num2 == 0:
        raise ValueError("0으로 나눌 수 없습니다 (나머지 연산)")
    return num1 % num2

def floor_divider(num1, num2):
    """몫 연산 (//, 정수 나누기)"""
    if num2 == 0:
        raise ValueError("0으로 나눌 수 없습니다 (몫 연산)")
    return num1 // num2

def power(num1, num2):
    """거듭제곱 연산 (**)"""
    return num1 ** num2

# 함수를 동적으로 호출하는 계산기 함수
def calculator(operator, num1, num2):
    # 연산 기호(키)와 해당 연산을 수행하는 함수(값)를 연결한 딕셔너리
    # 파이썬에서는 '함수 이름' 자체가 그 함수를 가리키는 변수처럼 쓰입니다.
    OPERATOR = {
        '+': adder,
        '-': subber,
        '*': multiculator,
        '/': divider,
        '%': remainder,
        '//': floor_divider,
        '**': power
    }

    # 딕셔너리에 해당 연산자가 있는지 확인
    if operator in OPERATOR:
        # 연산자 기호에 해당하는 함수를 찾아 (num1, num2)로 호출하고 결과 반환
        return OPERATOR[operator](num1, num2)
    else:
        # 지원하지 않는 연산 기호면 예외 발생
        # 구현되지 않은 부분을 실행하려고 하면 종종 큰 문제가 일어납니다.
        # 그러니 미리 에러를 내서 오류를 안전하게 처리하세요
        raise ValueError(f"지원하지 않는 연산자입니다: {operator}")

if __name__ == "__main__":
    # 여기서 //와 **는 /와 *보다 먼저 확인해야 합니다.
    # 거의 모든 프로그램이 문자를 앞에서부터 읽기 때문입니다.
    # /를 먼저 찾으면 5//2는 5와 /2로 나뉘어 오류가 날 겁니다
    OPERATOR_SYMBOLS = ['//', '**', '+', '-', '*', '/', '%']
    ans = 0

    print("계산기 시작!")

    while True:
        # 입력
        order = input("입력: ").strip()

        # 종료하기, exit 말고 Ctrl+C도 가능
        if order.lower() == 'exit':
            break

        found_operator = None

        # 문자열 안에서 처음으로 나오는 연산자 찾기
        for op in OPERATOR_SYMBOLS:
            if op in order:
                found_operator = op
                break

        # 예외 처리를 위한 try-except 구문
        try:
            if not found_operator:
                if order.lower() == 'ans':
                    print(f'현재 ans 값: {ans}')
                    continue
                raise ValueError("연산자를 찾지 못했습니다.")

            # 문자열을 연산자 기준 좌, 우로 나누기
            numbers = order.split(found_operator)

            # 우리는 한 번에 두 숫자만 계산할 것이다
            if len(numbers) != 2:
                raise ValueError("너무 많은 값이 주어졌습니다")

            # 특별한 기능 ans를 위해 해당 값을 검사한다.
            # 숙제: 아래 ans인지 검사하고 값을 할당하는 로직을 함수로 만들어 오기
            pos1 = numbers[0].strip().lower()
            if pos1 == 'ans':
                num1 = ans
            elif pos1 == '':
                raise ValueError("연산 가능한 형식이 아닙니다")
            else:
                num1 = float(pos1.strip())

            pos2 = numbers[1].strip().lower()
            if pos2 == 'ans':
                num2 = ans
            elif pos2 == '':
                raise ValueError("연산 가능한 형식이 아닙니다")
            else:
                num2 = float(pos2.strip())

            result = calculator(found_operator, num1, num2)
            ans = result
            print(f'계산 결과: {result}')

        except ValueError as e:
            # calculator 함수에서 발생한 0으로 나누기 오류나 float 변환 오류 등을 처리합니다.
            print(f"오류 발생: {e}")

        except Exception as e:
            print(f"예상치 못한 오류 발생: {e}")
```

---

이전 글: [Python으로 만들어보는 프로젝트 0 - 환경 설정](/posts/2025/python-projects-0-setup/) · 다음 글: [Python으로 만들어보는 프로젝트 2 - 자동차 판매하기](/posts/2025/python-projects-2-car-sales/)
