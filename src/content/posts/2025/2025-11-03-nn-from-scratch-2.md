---
title: "밑바닥부터 신경망 2 - 다층 신경망과 활성화 함수"
category: ai
folder: "밑바닥부터 신경망"
order: 2
tags: [딥러닝, 신경망, numpy, python, 활성화함수, 밑바닥부터-신경망]
summary: "층을 여러 개 쌓고 Layer_Dense 클래스로 묶은 뒤, ReLU·Sigmoid·tanh 활성화 함수를 붙여 봅니다."
---

이전 글: [밑바닥부터 신경망 1 - 가중치, 편향, 내적, 배치](/posts/2025/nn-from-scratch-1/)

## 5. 다층 신경망

앞에서는 층 하나짜리 신경망을 만들었습니다. 이번에는 층을 늘려 보겠습니다. 입력도 샘플 3개를 한 번에 넣는 배치 형태로 바꿉니다.

```python
import numpy as np

inputs = [[1, 2, 3, 2.5],
          [2.0, 5.0, -1.0, 2.0],
          [-1.5, 2.7, 3.3, -0.8]]  # 입력 3x4 (샘플 3개)

# 첫 번째 층: 뉴런 3개, 3x4
weights = [[0.2, 0.8, -0.5, 1.0],
           [0.5, -0.91, 0.26, -0.5],
           [-0.26, -0.27, 0.17, 0.87]]
biases = [2, 3, 0.5]

layer1_outputs = np.dot(inputs, np.transpose(weights)) + biases  # 3x3 출력

# 두 번째 층: 3x4 (뉴런 4개)
weights2 = [[0.48789064, 0.24623084, 0.86051531, 0.31557652],
            [0.59714474, 0.58694089, 0.5176955,  0.42377769],
            [0.46649698, 0.57938212, 0.98543915, 0.31784067]]
biases2 = [-1, 2, -0.5, 1.5]

# 내적 결과가 3x4가 되므로, 더하는 벡터도 크기가 4여야 합니다
layer2_outputs = np.dot(layer1_outputs, weights2) + biases2

print(layer2_outputs)
```

여기서 행렬의 기초가 왜 중요한지 드러납니다. n×k 행렬과 k×m 행렬을 내적하면 n×m 행렬이 나옵니다. NumPy에서 1차원 리스트를 더하면 마지막 축(열)을 따라 더해지므로, bias의 크기는 m이어야 합니다.

이렇게 내적한 값을 다음 층으로 넘겨주는 것을 **forward(순전파)**라고 합니다.

### Layer_Dense 클래스

단 두 번 했을 뿐인데 벌써 패턴이 보입니다. 입력 크기에 맞춰 weights와 bias를 만들고, 내적해서 내보내는 일을 자동으로 할 수 있을 것 같습니다. 클래스로 간단히 구현해 봅시다.

```python
import numpy as np

np.random.seed(2025)

inputs = [[1, 2, 3, 2.5],
          [2.0, 5.0, -1.0, 2.0],
          [-1.5, 2.7, 3.3, -0.8]]
```

먼저 seed로 난수가 고정되게 합니다. seed를 정해 두면 여러 번 실행해도 항상 같은 값을 얻습니다.

```python
class Layer_Dense:
    def __init__(self, input_size, output_size, bias=True):
        pass

    def forward(self):
        pass
```

클래스의 뼈대를 잡습니다. 가중치 행렬은 (input_size) × (output_size)가 됩니다. 지금 inputs가 3x4이니 input_size에는 4를 넣으면 됩니다. output_size는 행렬의 열 수이기도 하지만, 다르게 말하면 **뉴런의 개수**입니다. 입력이 몇 개의 가중치 묶음과 각각 대응할 것인가 하는 뜻입니다.

```python
class Layer_Dense:
    def __init__(self, input_size, output_size, bias=True):
        self.weights = np.random.randn(input_size, output_size)
        if bias:
            self.bias = np.zeros((1, output_size))

    def forward(self, inputs):
        pass
```

`np.random.randn`으로 표준정규분포(가우시안)를 따르는 무작위 가중치를 만듭니다. bias는 0으로 두었다가 나중에 학습하면서 업데이트됩니다. bias를 켜고 끌 수 있도록 bool 인자로 받았습니다.

```python
class Layer_Dense:
    def __init__(self, input_size, output_size, bias=True):
        self.weights = np.random.randn(input_size, output_size)
        if bias:
            self.bias = np.zeros((1, output_size))

    def forward(self, inputs):
        self.output = np.dot(inputs, self.weights) + self.bias
        return self.output
```

forward는 내적해서 다음 층으로 넘겨주는 과정입니다. 나중에 할 역전파를 위해 `self.output`에 결과를 저장해 둡니다.

이제 객체를 만들어 실행해 볼 수 있습니다.

```python
layer1 = Layer_Dense(4, 5)
layer2 = Layer_Dense(5, 2)
layer1.forward(inputs)
layer2.forward(layer1.output)
print(layer2.output)
```

## 6. 활성화 함수

활성화 함수의 개념은 [인공신경망2 - XOR문제와 활성화 함수](/posts/2026/nn2/)를 먼저 읽고 오기를 권합니다. 간단히 말하면, 너무 선형적으로만 동작하는 신경망에 곡선을 표현할 방법을 주는 것입니다. 각 층의 출력에 활성화 함수를 적용하면 선형이 아닌 값을 얻을 수 있습니다.

여기서는 이것을 구현하고 적용하는 방법을 다룹니다. 앞에서 만든 코드는 입력층 하나와 층 2개로 이루어진 간단한 신경망이었습니다. 여기에 어려운 활성화 함수 말고, 간단한 ReLU를 만들어 붙여 보겠습니다.

### ReLU

입력값 $x$가 $x \le 0$이면 0을, $x > 0$이면 $x$를 그대로 돌려주는 함수입니다. $x = 0$에서 꺾이는 부분이 생기므로 비선형 함수가 됩니다.

$$
\text{ReLU}(x) = \max(0, x)
$$

```python
# 행렬의 각 요소를 돌면서 0보다 작으면 0, 크면 자기 자신을 반환
# for i in data:
#     output.append(max(0, i))
# 위 코드의 역할을 np.maximum이 해 줍니다.

ReLU = lambda matrix: np.maximum(0, matrix)
```

### 적용

적용은 간단합니다. 이전 층의 값이 다음 층으로 넘어가기 전에 활성화 함수를 거치게 하면 됩니다.

```python
layer1 = Layer_Dense(4, 5)
layer2 = Layer_Dense(5, 2)
layer1.forward(inputs)
layer2.forward(ReLU(layer1.output))
```

이제 layer1의 출력이 ReLU를 지난 뒤 layer2에 전달됩니다. 나중에 다시 쓰기 위해 이것도 클래스로 묶습니다.

```python
class ReLU_Fn:
    def forward(self, matrix):
        self.output = np.maximum(0, matrix)

layer1 = Layer_Dense(4, 5)
layer2 = Layer_Dense(5, 2)
ReLU1 = ReLU_Fn()

layer1.forward(inputs)
ReLU1.forward(layer1.output)
layer2.forward(ReLU1.output)
print(layer2.output)
```

이제 층과 활성화 함수를 같은 양식(`forward` 호출 후 `.output`을 넘기기)으로 다룰 수 있습니다. 지금까지를 한 파일로 정리하면 다음과 같습니다. bias를 끈 경우에는 0을 더하도록 했습니다.

```python
import numpy as np

np.random.seed(2025)

inputs = [[1, 2, 3, 2.5],
          [2.0, 5.0, -1.0, 2.0],
          [-1.5, 2.7, 3.3, -0.8]]

class Layer_Dense:
    def __init__(self, input_size, output_size, bias=True):
        self.weights = np.random.randn(input_size, output_size)
        if bias:
            self.bias = np.zeros((1, output_size))
        else:
            self.bias = 0

    def forward(self, inputs):
        self.output = np.dot(inputs, self.weights) + self.bias
        return self.output

class ReLU_Fn:
    def forward(self, matrix):
        self.output = np.maximum(0, matrix)

layer1 = Layer_Dense(4, 5)
layer2 = Layer_Dense(5, 2)
ReLU1 = ReLU_Fn()

layer1.forward(inputs)
ReLU1.forward(layer1.output)
layer2.forward(ReLU1.output)
print(layer2.output)
```

## 7. 다른 활성화 함수들

이번에는 다른 활성화 함수도 만들어 봅시다. 먼저 기존 ReLU를 조금 옮겨 적습니다.

```python
import numpy as np
import abc

class ActivationFn(abc.ABC):
    @abc.abstractmethod
    def forward(self, inputs):
        pass

class ReLU(ActivationFn):
    def forward(self, inputs):
        self.output = np.maximum(0, inputs)
```

`ActivationFn`은 활성화 함수의 추상 클래스입니다. "활성화 함수라면 이런 것을 갖춰야 한다"는 틀을 정의합니다.

### Sigmoid

$$
f(x) = \frac{1}{1 + e^{-x}}
$$

입력값을 0에서 1 사이로 눌러 주는 함수입니다. 확률(0~1)을 표현하기에 좋습니다.

```python
class Sigmoid(ActivationFn):
    def forward(self, inputs):
        self.output = 1 / (1 + np.exp(-inputs))
```

### tanh

$$
f(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
$$

입력값을 -1에서 1 사이로 눌러 줍니다. Sigmoid와 달리 출력의 중심이 0이라 학습이 조금 더 잘 됩니다.

```python
class Tanh(ActivationFn):
    def forward(self, inputs):
        self.output = (np.exp(inputs) - np.exp(-inputs)) / (np.exp(inputs) + np.exp(-inputs))
```

다음 글에서 import해서 쓸 수 있도록, 활성화 함수는 파일 하나(`ml_8_moreActivationFn.py`)에 모아 둡니다.

```python
import numpy as np
import abc

class ActivationFn(abc.ABC):
    @abc.abstractmethod
    def forward(self, inputs):
        pass

class ReLU(ActivationFn):
    def forward(self, inputs):
        self.output = np.maximum(0, inputs)

class Sigmoid(ActivationFn):
    def forward(self, inputs):
        self.output = 1 / (1 + np.exp(-inputs))

class Tanh(ActivationFn):
    def forward(self, inputs):
        self.output = (np.exp(inputs) - np.exp(-inputs)) / (np.exp(inputs) + np.exp(-inputs))
```

---

- 이전 글: [밑바닥부터 신경망 1 - 가중치, 편향, 내적, 배치](/posts/2025/nn-from-scratch-1/)
- 다음 글: [밑바닥부터 신경망 3 - 데이터 만들기와 Softmax](/posts/2025/nn-from-scratch-3/)
