---
title: "Python으로 만들어보는 프로젝트 2 - 자동차 판매하기"
category: programming
folder: "Python 프로젝트"
order: 2
tags: [python, 클래스, 상속, 컴포지션, 객체지향]
summary: "클래스와 상속으로 자동차를 만들고, 컴포지션과 클래스 변수로 자동차 대리점의 판매·통계 기능까지 만들어 봅니다"
---

이전 글: [Python으로 만들어보는 프로젝트 1 - 계산기 만들기](/posts/2025/python-projects-1-calculator/)

---

이번 장에서는 클래스를 이용해 자동차 정보를 관리하고, 자동차를 판매하는 방법을 알아보겠습니다. 판매한 자동차들의 통계도 같이 보겠습니다.

<details>
<summary>복습을 위한 유튜브 강의 링크</summary>

- [기본 자료형과 문자열](https://youtu.be/DbIR9h-9CiQ)
- [콜렉션(리스트, 튜플, 셋, 딕셔너리)](https://youtu.be/KXjZmsY7u74)
- [제어문(if, elif, else, 중첩, while)](https://youtu.be/SRvp2_MRkds)
- [제어문에서 유용한 기능들(range(), enumerate(), 컴프리헨션)](https://youtu.be/Q6CzalxvfI8)

</details>

# 첫 번째, 클래스에 대하여

클래스는 함수들(과 데이터)을 한데 모아 놓고 사용하는 방법입니다.

앞에서 함수는 여러 기능을 자동으로 실행해 주는 절차라고 배웠습니다. 예를 들어 보겠습니다.

```python
def adder(a, b):
    if isinstance(a, str) or isinstance(b, str):
        raise ValueError
    a = float(a)
    b = float(b)
    return a + b
```

이 함수는 들어온 `a`와 `b`가 문자열이 아닌지 검사한 뒤, 실수 자료형(`float`)으로 바꿔 두 값을 더해 반환하는 절차를 담고 있습니다.

계산기를 만들 때 우리는 `adder`, `subber` 등을 만들고 `calculator`로 묶어서 사용했습니다. 그런데 이 `calculator`가 여러 개라면 어떻게 할까요? 계산기마다 동작이 조금씩 다르다면, 그에 해당하는 코드를 전부 복사해 붙여 넣어 함수를 여러 개 만들어야 할까요?

## 1. 클래스

클래스를 이해하기 위해 고양이를 예로 들어 보겠습니다. 고양이는 어떤 특징이 있나요?

1. 귀엽다
2. 발이 4개다
3. 먕~ 하고 운다
4. 귀가 쫑긋 뾰족하다
5. 액체이다

이런 특성은 거의 모든 고양이가 가지고 있습니다.

![여러 고양이](/images/2025/python-projects-2-car-sales/cats.png)

아시다시피 고양이는 생김새나 사는 곳, 크기 같은 특성에 따라 종이 나뉩니다. 어떤 종은 줄무늬가 있고, 어떤 종은 삼색이고, 어떤 종은 아주 작습니다. 그래도 여전히 모든 고양이는 귀엽고, 발이 4개에, 먕~ 하고 울고, 귀가 쫑긋 뾰족하면서도 액체입니다.

![고양이 종 분류](/images/2025/python-projects-2-car-sales/cat-breeds.png)

- (고양이)는 (고양이 종)의 **대분류**입니다.
- (고양이 종)은 (고양이)의 **소분류**입니다.

고양이 종 아래에는 각자 이름을 가진 고양이들이 있겠네요. 같은 샴 고양이라도 이름과 크기, 몸무게가 다르고 그 밖에도 여러 부분이 다릅니다. 같은 숏헤어라도 고양이마다 서로 다르죠.

그림으로 정리해 보면 다음과 같습니다.

![고양이 → 삼색이·치즈냥이 → 각 고양이](/images/2025/python-projects-2-car-sales/cat-classes.png)

이처럼 (고양이) → {(삼색냥이), (치즈냥이)} → [얼룩이, 나비, 호박이, 치즈, 귤이]로 분류할 수 있습니다.

**클래스**는 이런 분류를 만들고, **같은 특성**을 가지되 **세부 내용(몸무게, 크기, 이름 등)은 조금씩 다른** 각각의 **객체(고양이)**를 만들고 관리할 때 아주 유용한 기능입니다.

고양이는 삼색냥이와 치즈냥이에게 귀여움, 액체, 먕~ 등을 물려줍니다. 얼룩이와 나비는 삼색냥이이고, 치즈와 귤이는 치즈냥이입니다.

- 고양이는 삼색냥이와 치즈냥이의 **부모 클래스**입니다.
- 삼색냥이와 치즈냥이는 고양이의 **자식 클래스**입니다.

"나비는 삼색냥이다", "삼색냥이는 고양이다". 이런 관계를 **`is-a` 관계**라고 합니다.

```python
# 부모 클래스
class Cat:
    pass

# 자식 클래스, Cat을 상속받음
class ThreeColorCat(Cat):
    def __init__(self, name):
        self.name = name

class CheeseCat(Cat):
    def __init__(self, name):
        self.name = name

# 객체
얼룩이 = ThreeColorCat("얼룩이")
나비 = ThreeColorCat("나비")

치즈 = CheeseCat("치즈")
귤이 = CheeseCat("귤이")
```

---

이번에는 이 글의 목표인 자동차에 접목해 생각해 보겠습니다.

```python
class Car:
    def __init__(self, price, color):
        self.price = price
        self.color = color
```

먼저 자동차라는 클래스를 만들었습니다. 이 자동차는 각자 가격과 색깔을 가지고 있습니다.

```python
my_first_car = Car(100, 'red')  # 첫 번째 객체 생성
```

자동차 클래스로 객체를 하나 생성하는 코드입니다. 함수와 마찬가지로 매개변수로 가격과 색을 넣어 줍니다.

```python
my_second_car = Car(200, 'blue')  # 두 번째 객체 생성
```

이번에는 두 번째 자동차를 만들었습니다. 두 객체의 차이를 알아보겠습니다.

```python
print(my_first_car.price)
print(my_second_car.price)

# 100
# 200
```

분명히 우리가 만든 클래스는 단 하나인데, 값은 다 다르네요.

그래서 클래스를 **설계도**라고 합니다. 수많은 것들이 각기 다른 상태를 가지고 있지만 공통점이 있다면, 그 공통점을 묶어서 표현하는 것이죠.

예를 들어 사람은 대부분 얼굴, 몸통, 팔, 다리가 있고 말을 합니다. 그런데 가만히 생각해 보면 피부색과 언어, 키와 몸무게 등은 다 서로 다릅니다. 이 모든 정보를 어딘가에 적어 두어야 하는데, 매번 하나하나 따로 고쳐 가며 쓴다면 문제가 생기겠죠.

---

```python
class Car:
    def __init__(self, price, color):
        self.price = price
        self.color = color

    def forward(self):
        print(f"{self.price}짜리 {self.color}차가 앞으로 움직인다!")

my_first_car = Car(100, 'red')
my_second_car = Car(190, 'blue')
```

`Car`에 `forward`라는 함수가 새로 생겼습니다. 이렇게 클래스 안에 정의한 함수를 인스턴스 메서드, 줄여서 메서드라고 합니다.

`self`는 객체 자기 자신을 가리킵니다. `self.price`는 "이 객체가 가지고 있는 `price`"라는 뜻입니다.

```python
my_first_car = Car(100, 'red')
```

이 줄을 객체 생성, 또는 인스턴스 초기화라고 합니다. 객체를 만들 때 파이썬은 위의 `__init__`을 자동으로 호출해서 실행합니다. 그래서 `my_first_car`는 매개변수로 받은 `price`와 `color`를 자기 값으로 가지게 됩니다.

만약 클래스가 없었다면 어떻게 써야 했을까요?

```python
def forward(data):
    print(f"{data[0]}짜리 {data[1]}차가 앞으로 움직인다!")

my_first_car = (100, 'red')
my_second_car = (190, 'blue')

forward(my_first_car)
forward(my_second_car)
```

모든 데이터를 직접 옮기고, 검사하고, 함수에 넣어 주어야 할 겁니다. 데이터가 100개가 넘는다면, 한 객체의 값이 계속 변한다면? 그때부터 유지보수의 지옥이 시작됩니다.

## 2. 상속

자동차는 어떤 특성을 가지고 있나요? 바퀴와 창문이 네 개 있고, 앞뒤로 움직이고, 핸들로 방향을 조절합니다. 이건 자동차라는 대분류의 특성이라고 할 수 있습니다.

그 아래 소분류에는 무엇이 있을까요? 대형 화물차, 승용차, 경차는 같은 자동차의 기능을 가지지만 서로 다른 기준과 능력을 가지고 있습니다.

여기서 **대분류(자동차)**를 부모 클래스로 두고, 부모의 특성을 공통으로 가지는 **소분류(경차 등)**를 자식 클래스로 나눌 수 있습니다.

```python
class Car:
    def __init__(self, price, color):
        self.price = price
        self.color = color

    def forward(self):
        print(f"{self.price}짜리 {self.color}차가 앞으로 움직인다!")

class BigCar(Car):
    def __init__(self, price, color, load):
        super().__init__(price, color)
        self.load = load

    def getWeightOfLoad(self):
        print(f"현재 짐은 {self.load}kg 적재되어있습니다")

class Poclain(Car):
    def __init__(self, price, color):
        super().__init__(price, color)

    def dig(self):
        print("땅을 팝니다")
```

간단하게 상속을 표현해 보았습니다. 대분류인 `Car` 클래스를 소분류인 `BigCar`와 `Poclain`(포크레인)이 상속받습니다. 자식 클래스는 부모 클래스의 기능인 `forward`를 그대로 쓸 수 있습니다.

```python
big1 = BigCar(2483, "Blue", 500)
poc1 = Poclain(12000, "Yellow")

big1.forward()
poc1.forward()
```

# 두 번째, 자동차 대리점 만들기 (판매와 통계)

`Car`라는 **설계도(클래스)**를 만들고, `BigCar`와 `Poclain`처럼 이를 상속받는 자식 클래스들을 만들어 봤습니다. 이제 자동차를 얼마든지 생산할 수 있게 되었습니다.

하지만 자동차를 만들기만 해서는 안 되겠죠. 이 차들을 판매하고 관리해야 합니다. 이번에는 우리가 만든 `Car` 객체들을 관리하고 판매하는 **자동차 대리점** 클래스를 만들어 보겠습니다. 이 과정에서 **컴포지션(Composition)**과 **클래스 변수**라는 중요한 개념 두 가지를 배웁니다.

## 1. 자동차는 스스로를 팔 수 없다

앞에서 만든 `Car` 클래스는 `price`, `color` 같은 **상태**와 `forward()`라는 **행동**을 가집니다.

```python
# 앞에서 만든 Car 클래스 (복습)
class Car:
    def __init__(self, price, color):
        self.price = price
        self.color = color

    def forward(self):
        print(f"{self.price}짜리 {self.color}차가 앞으로 움직인다!")
```

질문이 하나 있습니다. "자동차를 판매한다"는 기능은 어디에 추가해야 할까요? `Car` 클래스 안에 `sell()` 메서드를 만들면 될까요?

얼핏 그럴듯하지만 이상합니다. 자동차(객체)가 스스로 "나 팔렸어!"라고 말하는 것도 어색하고, 재고 관리나 총매출 계산 같은 일을 자동차 한 대 한 대가 알 필요도 없습니다. 이런 관리 기능은 자동차가 아니라, 자동차들을 모아 놓고 파는 **대리점**이 가져야 할 기능입니다.

<details>
<summary>이해를 위한 또 다른 예시</summary>

책을 예로 들어 보겠습니다. 책은 스스로 이름과 내용, 장르와 쪽수를 가질 수 있습니다. 원하는 페이지를 펼쳐서 내용을 가져올 수도 있습니다.

```python
import math

class Book:
    def __init__(self, name, contents, tag):
        self.name = name
        self.contents = contents  # 어떤 문자열
        self.tag = tag
        self.total_page = math.ceil(len(contents) / 200)  # 한 페이지당 200글자씩 있다

    def getPage(self, page):
        content = self.contents[200 * page:200 * (page + 1)]
        return content

    def read(self):
        pass  # 책이... 책을 읽는다?
```

그런데 `read`라는 함수를 추가하면 뭔가 이상해집니다. 책이… 책을 읽나요? 사람이나 어떤 기계가 책을 읽지, 책은 책을 읽을 수 없습니다.

마찬가지로 자동차는 자동차를 판매할 수 없습니다. 앞으로 다룰 자동차 대리점은 책장의 역할과 판매자의 역할을 함께 가질 겁니다.

책에 "책을 읽는다"는 함수를 넣어도 기능상 문제는 없습니다. 하지만 내용을 모르는 사람이나, 나중에 내용을 까먹은 내가 이 기능을 쓰려고 할 때 헷갈리고 해석하기 어렵습니다. 그래서 클래스는 **맥락과 상황에 맞는 구조**로 설계합니다.

</details>

## 2. `is-a`와 `has-a` (상속과 컴포지션)

앞에서 `is-a` 관계를 배웠습니다.

- `BigCar` **is a** `Car` (큰 차**는** 자동차**이다**)
- `Poclain` **is a** `Car` (포크레인**은** 자동차**이다**)

이럴 때는 **상속(Inheritance)**을 사용했죠. 그렇다면 대리점과 자동차의 관계는 어떨까요?

- `CarSalesManager` **is a** `Car` (대리점**은** 자동차**이다**) → **틀렸습니다.**
- `CarSalesManager` **has a** `Car` (대리점**은** 자동차를 **가지고 있다**) → **맞습니다.**

대리점은 자동차의 한 종류가 아니라 자동차를 포함하고 소유합니다. 이처럼 한 객체가 다른 객체를 속성(변수)으로 가지는 관계를 **컴포지션(Composition, 구성)**, 또는 **`has-a` 관계**라고 합니다.

`is-a` 관계가 아니므로 상속은 쓰지 않습니다. 대신 `CarSalesManager` 클래스의 `__init__`에서 자동차를 담을 빈 리스트를 가지게 하겠습니다.

## 3. `CarSalesManager` 클래스 만들기

본격적으로 대리점 클래스를 만들어 봅시다. 대리점은 처음 문을 열 때 재고 리스트와 총매출 현황판이 필요합니다.

```python
class CarSalesManager:
    def __init__(self):
        # 1. 'has-a' 관계: 자동차(Car 객체)들을 담을 리스트 (재고)
        self.inventory = []
        # 2. 총 매출액 (처음엔 0)
        self.total_revenue = 0

    # 1. 재고 추가 (차량 입고)
    def add_car(self, car_object):
        self.inventory.append(car_object)
        # car_object.__class__.__name__ 으로 클래스 이름 얻기
        print(f"[{car_object.color} {car_object.__class__.__name__}]가 입고되었습니다.")

    # 2. 현재 재고 확인
    # 클래스를 이용하는 가장 대표적인 이유!
    # 다 다른 객체인데, for문에서 다 똑같이 쓸 수 있다
    def show_inventory(self):
        print(f"--- 대리점 재고 현황 (총 {len(self.inventory)}대) ---")
        for car in self.inventory:
            print(f"  - 종류: {car.__class__.__name__}, 색상: {car.color}, 가격: {car.price}원")
        print("---------------------------------------")
```

- `__init__(self)`: 대리점이 생성될 때 빈 `inventory` 리스트와 `total_revenue = 0`을 가집니다.
- `add_car(self, car_object)`: **`Car` 클래스로 만든 객체(`car_object`)**를 받아서 `inventory` 리스트에 추가합니다.
- `show_inventory(self)`: `inventory` 리스트를 돌며 각 자동차의 정보를 출력합니다.
  - `car.__class__.__name__`은 객체가 어떤 클래스(설계도)로 만들어졌는지, 그 이름(`Car`, `BigCar` 등)을 알려 주는 파이썬 기능입니다.

## 4. 통계를 위한 클래스 변수

방금 대리점의 총매출(`self.total_revenue`)을 만들었습니다. 이 값은 **대리점(객체)마다** 따로 계산됩니다. A 대리점 매출, B 대리점 매출처럼요.

그런데 "A, B 대리점 상관없이 우리 공장에서 **지금까지 생산한 자동차가 총 몇 대**지?"라는 통계가 필요하다면 어떻게 할까요? 이 정보는 `Car` 객체 하나하나(`self.price`)나 대리점 객체 하나하나(`self.total_revenue`)에 속한 정보가 아닙니다. **`Car` 클래스(설계도) 자체**가 공유해야 하는 정보입니다. 이것이 **클래스 변수(Class Variable)**입니다.

- **인스턴스 변수 (Instance Variable)**: `self.price`처럼 **객체마다** 고유하게 가지는 값
- **클래스 변수 (Class Variable)**: `total_cars_created`처럼 그 클래스로 만든 **모든 객체가 공유**하는 값

`Car` 클래스를 고쳐서 이 기능을 추가해 봅시다.

```python
class Car:
    # 1. 클래스 변수 선언 (클래스 정의 바로 아래)
    total_cars_created = 0

    def __init__(self, price, color):
        self.price = price
        self.color = color
        self.is_sold = False  # 2. 판매 상태 추가

        # 3. 객체가 생성될 때마다 클래스 변수의 값을 1 증가시킴
        Car.total_cars_created += 1

    def forward(self):
        print(f"{self.price}짜리 {self.color}차가 앞으로 움직인다!")

# --- 앞에서 만든 자식 클래스들은 그대로 둡니다 ---
class BigCar(Car):
    def __init__(self, price, color, load):
        super().__init__(price, color)
        self.load = load

    def getWeightOfLoad(self):
        print(f"현재 짐은 {self.load}kg 적재되어있습니다")

class Poclain(Car):
    def __init__(self, price, color):
        super().__init__(price, color)

    def dig(self):
        print("땅을 팝니다")
```

1. `total_cars_created = 0`을 `__init__` **밖**, 클래스 정의 바로 아래에 선언했습니다.
2. `self.is_sold = False`라는 인스턴스 변수를 추가했습니다. 차가 팔렸는지 추적하기 위해서입니다.
3. `__init__`이 실행될 때마다, 즉 객체가 생성될 때마다 `Car.total_cars_created += 1`로 공용 카운터를 1 올립니다. 이때 `self.`이 아니라 `Car.`로 접근한다는 점에 주목하세요.

## 5. 판매 기능 완성하기

판매 상태(`is_sold`)와 클래스 변수가 생겼으니 `CarSalesManager`의 판매 기능을 완성해 봅시다. `sell_car`와 `show_statistics` 메서드를 추가합니다.

```python
class CarSalesManager:
    def __init__(self):
        self.inventory = []
        self.total_revenue = 0

    def add_car(self, car_object):
        self.inventory.append(car_object)
        print(f"[{car_object.color} {car_object.__class__.__name__}]가 입고되었습니다.")

    def show_inventory(self):
        print(f"--- 대리점 재고 현황 (총 {len(self.inventory)}대) ---")
        for car in self.inventory:
            # 판매 상태(is_sold)도 같이 표시
            status = "판매 완료" if car.is_sold else "판매 중"
            print(f"  - 종류: {car.__class__.__name__}, 색상: {car.color}, 가격: {car.price}원 [{status}]")
        print("---------------------------------------")

    # 3. 자동차 판매
    def sell_car(self, car_to_sell):
        if car_to_sell in self.inventory:
            if car_to_sell.is_sold:
                print(f"[판매 실패] {car_to_sell.color} {car_to_sell.__class__.__name__}는 이미 판매된 차량입니다.")
            else:
                car_to_sell.is_sold = True  # 1. 차의 상태를 '판매 완료'로 변경
                self.total_revenue += car_to_sell.price  # 2. 대리점 매출에 추가
                print(f"[판매 성공] {car_to_sell.color} {car_to_sell.__class__.__name__}가 {car_to_sell.price}원에 판매되었습니다!")
        else:
            print(f"[판매 실패] {car_to_sell.color} {car_to_sell.__class__.__name__}는 재고에 없는 차량입니다.")

    # 4. 통계 보기
    def show_statistics(self):
        print("--- 대리점 통계 ---")
        print(f" 1. 총 매출액: {self.total_revenue}원")
        # Car 클래스 변수에 접근하여 공장 총 생산량 표시
        print(f" 2. 공장 총 생산 차량: {Car.total_cars_created}대")
        print("--------------------------")
```

`sell_car`는 판매할 `car_to_sell` 객체를 받아 재고에 있는지, 이미 팔린 건 아닌지 확인한 다음

1. 객체의 `is_sold` 상태를 `True`로 바꾸고,
2. 대리점의 `self.total_revenue`에 차의 가격(`car_to_sell.price`)을 더합니다.

`show_statistics`는 대리점의 총매출(인스턴스 변수)과 공장의 총생산량(클래스 변수)을 함께 보여 줍니다.

## 6. 모두 합쳐서 실행해 보기

이제 만든 클래스들을 함께 사용해 봅시다. 아래 코드는 위에서 정의한 `Car`, `BigCar`, `Poclain`, `CarSalesManager`가 먼저 있다고 가정합니다.

```python
# (주)젬코 대리점 오픈!
gemco_dealer = CarSalesManager()

# 공장에서 차를 생산합니다.
car1 = Car(3000, "빨간색")
car2 = Car(4000, "파란색")
truck1 = BigCar(12000, "검은색", 5000)
poc1 = Poclain(20000, "노란색")

# 생산된 차를 대리점에 입고합니다.
gemco_dealer.add_car(car1)
gemco_dealer.add_car(car2)
gemco_dealer.add_car(truck1)
gemco_dealer.add_car(poc1)

# 현재 재고를 확인합니다.
gemco_dealer.show_inventory()

# 차를 판매해 봅니다.
gemco_dealer.sell_car(car1)
gemco_dealer.sell_car(truck1)

# 다시 재고를 확인합니다. (car1과 truck1이 "판매 완료"로 바뀌었을 겁니다)
gemco_dealer.show_inventory()

# 이미 판 차를 또 팔려고 해 봅니다.
gemco_dealer.sell_car(car1)

# 재고에 없는 차를 팔려고 해 봅니다.
car3 = Car(5000, "은색")  # car3는 공장에서 만들었지만
# gemco_dealer.add_car(car3)  # 대리점에 입고하지 않았습니다.
gemco_dealer.sell_car(car3)

# 최종 통계를 봅니다.
gemco_dealer.show_statistics()

# 클래스 변수는 객체 없이도 클래스 이름으로 바로 접근할 수 있습니다.
print(f"\n[공장 최종 확인] 총 생산 차량: {Car.total_cars_created}대")
```

실행 결과는 다음과 같습니다.

```text
[빨간색 Car]가 입고되었습니다.
[파란색 Car]가 입고되었습니다.
[검은색 BigCar]가 입고되었습니다.
[노란색 Poclain]가 입고되었습니다.
--- 대리점 재고 현황 (총 4대) ---
  - 종류: Car, 색상: 빨간색, 가격: 3000원 [판매 중]
  - 종류: Car, 색상: 파란색, 가격: 4000원 [판매 중]
  - 종류: BigCar, 색상: 검은색, 가격: 12000원 [판매 중]
  - 종류: Poclain, 색상: 노란색, 가격: 20000원 [판매 중]
---------------------------------------
[판매 성공] 빨간색 Car가 3000원에 판매되었습니다!
[판매 성공] 검은색 BigCar가 12000원에 판매되었습니다!
--- 대리점 재고 현황 (총 4대) ---
  - 종류: Car, 색상: 빨간색, 가격: 3000원 [판매 완료]
  - 종류: Car, 색상: 파란색, 가격: 4000원 [판매 중]
  - 종류: BigCar, 색상: 검은색, 가격: 12000원 [판매 완료]
  - 종류: Poclain, 색상: 노란색, 가격: 20000원 [판매 중]
---------------------------------------
[판매 실패] 빨간색 Car는 이미 판매된 차량입니다.
[판매 실패] 은색 Car는 재고에 없는 차량입니다.
--- 대리점 통계 ---
 1. 총 매출액: 15000원
 2. 공장 총 생산 차량: 5대
--------------------------

[공장 최종 확인] 총 생산 차량: 5대
```

## 7. 정리하기

이번 장에서는 많은 것을 배웠습니다.

1. **`is-a` (상속)**: `BigCar` **is a** `Car` → 부모의 기능을 물려받습니다.
2. **`has-a` (컴포지션)**: `CarSalesManager` **has a** `Car` → 다른 객체를 자신의 속성(변수)으로 가집니다. 우리는 `self.inventory` 리스트에 `Car` 객체들을 담았습니다.
3. **인스턴스 변수**: `self.price`, `self.total_revenue`처럼 **객체마다** 독립적으로 가지는 값입니다.
4. **클래스 변수**: `Car.total_cars_created`처럼 클래스(설계도) 자체에 저장되어, 그 클래스로 만든 **모든 객체가 공유**하는 값입니다.

자동차 판매 프로그램이 제법 그럴듯하게 돌아가기 시작했습니다. 하지만 아직 부족한 점이 있습니다. 누군가 실수로 `car1.price = -5000`이라고 코드를 짜면 어떻게 될까요? 가격이 음수가 되는 끔찍한 버그가 생깁니다.

다음 장에서는 `price` 같은 중요한 데이터를 외부의 실수로부터 **보호하는 방법(캡슐화)**과, 자식 클래스가 부모의 메서드를 **자신에게 맞게 재정의하는 방법(오버라이딩)**을 알아보겠습니다.

---

이전 글: [Python으로 만들어보는 프로젝트 1 - 계산기 만들기](/posts/2025/python-projects-1-calculator/)
