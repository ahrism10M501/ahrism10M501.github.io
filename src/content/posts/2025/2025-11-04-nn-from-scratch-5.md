---
title: "밑바닥부터 신경망 5 - 최적화와 역전파"
category: ai
folder: "밑바닥부터 신경망"
order: 5
tags: [딥러닝, 신경망, numpy, python, 경사하강법, 역전파, 밑바닥부터-신경망]
summary: "SGD와 Momentum 옵티마이저를 만들고, 그 옵티마이저가 쓰는 기울기를 구하는 역전파와 Chain Rule을 살펴봅니다."
---

이전 글: [밑바닥부터 신경망 4 - 손실 함수](/posts/2025/nn-from-scratch-4/)

## 12. 최적화

최적화 방식은 주어진 loss를 어떻게 줄여 나갈지에 대한 설계도입니다. 경사하강법은 그중 대표적이고 가장 많이 쓰이는 방식이며, 이를 실행하는 방법도 여러 가지가 있습니다.

$$
W' = W - \eta \frac{\partial L}{\partial W} = W - \eta \nabla L
\qquad (\eta: \text{학습률},\ L: \text{Loss})
$$

### SGD

대표적인 예로 SGD를 소개합니다. 먼저 틀을 잡습니다.

```python
import abc
import numpy as np

class Optimizer(abc.ABC):
    def __init__(self, params, lr):
        self.params = params
        self.lr = lr

    @abc.abstractmethod
    def step(self):
        pass

    @abc.abstractmethod
    def zero_grad(self):
        pass
```

그리고 SGD를 만듭니다.

```python
class SGD(Optimizer):
    def __init__(self, params, lr):
        super().__init__(params, lr)

    def step(self):
        for layer in self.params:
            if hasattr(layer, 'weights'):
                layer.weights -= self.lr * layer.dweights
            if hasattr(layer, 'bias'):
                layer.bias -= self.lr * layer.dbiases

    def zero_grad(self):
        for layer in self.params:
            if hasattr(layer, 'dweights'):
                layer.dweights = np.zeros_like(layer.weights)
            if hasattr(layer, 'dbiases'):
                layer.dbiases = np.zeros_like(layer.bias)
```

- `step`은 backward 단계에서 계산한 기울기(`dweights`, `dbiases`)를 각 층의 가중치에서 빼 줍니다. SGD는 가중치의 미분값에 learning rate를 곱해 빼기만 합니다.
- `zero_grad`는 그 값들을 다시 0으로 초기화해서 다음 역전파를 할 준비를 합니다.

`dweights`를 실제로 어떻게 구하는지는 아래 13번(Backward)에서 다룹니다.

### Momentum

Momentum은 관성이라는 뜻입니다. 지금까지의 기울기가 쌓여 만들어진 속도를 추정하고, 그 속도를 반영해 가중치를 빼 주는 방식입니다.

보통 프레임워크에서는 SGD에 momentum 옵션이 같이 딸려 있는 경우가 많습니다. 이 아이디어는 현재(2025년 11월) 가장 많이 쓰이는 최적화 알고리즘인 Adam의 바탕이 됩니다.

$$
\begin{aligned}
V_t &= m V_{t-1} + \eta \nabla L \\
W_t &= W_{t-1} - V_t
\end{aligned}
$$

현재 속도는 이전 속도에 관성 계수(momentum term) $m$을 곱한 값에 기울기를 더한 것이고, 새 가중치는 이전 가중치에서 그 속도를 뺀 값입니다. 파이썬으로는 이렇게 될 것 같습니다.

```python
velocity = momentum * velocity + lr * layer.dweights
layer.weights = layer.weights - velocity
```

이전 속도 값을 기억해야 하니 속도를 따로 저장해 둘 공간이 필요하겠네요.

```python
class Momentum(Optimizer):
    # SGD와 달리 momentum 계수를 받습니다
    def __init__(self, params, lr, momentum):
        super().__init__(params, lr)
        self.momentum = momentum
        # 이전 속도를 저장해 둘 공간을 만들고 초기화합니다
        self.velocities = {}
        self._init_vel()

    # 각 층의 크기에 맞는 속도 행렬을 만듭니다
    def _init_vel(self):
        for i, layer in enumerate(self.params):
            self.velocities[i] = {}
            if hasattr(layer, 'weights'):
                # np.zeros_like는 주어진 행렬과 같은 크기의 영행렬을 만듭니다
                self.velocities[i]['weights'] = np.zeros_like(layer.weights)
            if hasattr(layer, 'bias'):
                self.velocities[i]['bias'] = np.zeros_like(layer.bias)

    def step(self):
        # 주어진 모든 층에 대해 수행합니다
        for i, layer in enumerate(self.params):
            if hasattr(layer, 'weights'):
                # 현재 층의 이전 속도를 불러오고
                vel = self.velocities[i]['weights']
                # 공식에 대입합니다 (layer.dweights는 역전파에서 구합니다)
                vel = self.momentum * vel + self.lr * layer.dweights
                # 이 속도를 저장하고
                self.velocities[i]['weights'] = vel
                # 계산한 변화량을 현재 가중치에서 뺍니다
                layer.weights -= vel

            if hasattr(layer, 'bias'):
                vel = self.velocities[i]['bias']
                vel = self.momentum * vel + self.lr * layer.dbiases
                self.velocities[i]['bias'] = vel
                layer.bias -= vel

    def zero_grad(self):
        # 각 층의 기울기를 초기화해 다음 역전파에 문제가 없게 합니다
        # 속도는 계속 저장해 두고 씁니다
        for layer in self.params:
            if hasattr(layer, 'dweights'):
                layer.dweights = np.zeros_like(layer.weights)
            if hasattr(layer, 'dbiases'):
                layer.dbiases = np.zeros_like(layer.bias)
```

## 13. Backward

Backward는 forward로 나온 모델의 예측과 실제 정답의 차이, 즉 손실이 각 가중치에 따라 어떻게 변하는지를 계산하는 과정입니다.

앞에서 본 SGD 식을 다시 봅시다.

$$
W' = W - \eta \nabla L
$$

여기서 $\nabla L$은 로스의 미분, 즉 지금 로스에서의 기울기입니다. 이 기울기에 학습률을 곱해 빼 주면, 기울기의 반대 방향으로 값이 이동하면서 로스가 줄어드는 쪽으로 가겠죠? 이 $\nabla L$을 구하는 과정을 Backward라고 합니다.

### 왜 거슬러 올라가야 하는가

지금까지 로스는 어떤 상수 하나로 계산했습니다. backward를 넣을 자리를 만들어 손실 함수의 틀을 고치면 이렇습니다.

```python
class LossFn(abc.ABC):
    @abc.abstractmethod
    def forward(self, inputs, labels) -> np.ndarray: pass

    @abc.abstractmethod
    def backward(self, inputs, labels):
        if self.data_loss is None:
            raise ValueError("Loss must call calculate() before backward")
        pass

    def calculate(self, output, y):
        sample_losses = self.forward(output, y)
        self.data_loss = np.mean(sample_losses)
        return self.data_loss
```

여기서 `calculate`는 말 그대로 차이를 종합했을 때 평균 손실이 어느 정도인지 보여 주는 척도일 뿐입니다. 우리가 봐야 할 곳은 Cross Entropy의 `forward`입니다.

```python
class CrossEntropyLoss(LossFn):
    def forward(self, inputs, labels):
        samples = len(inputs)
        max_logit = np.max(inputs, axis=1, keepdims=True)

        log_sum_exp = max_logit + np.log(np.sum(np.exp(inputs - max_logit), axis=1, keepdims=True))
        log_softmax = inputs - log_sum_exp

        if len(labels.shape) == 1:
            correct_logit = log_softmax[range(samples), labels]
        elif len(labels.shape) == 2:
            correct_logit = np.sum(log_softmax * labels, axis=1)
        else:
            raise ValueError("labels must be 1D or 2D")

        negative_log_likelihoods = -correct_logit
        return negative_log_likelihoods.flatten()
```

이때 들어오는 `inputs`는 이전 층들의 forward를 거친 값입니다.

```python
layer1.forward(X)
ReLU1.forward(layer1.output)
layer2.forward(ReLU1.output)
ReLU2.forward(layer2.output)
layer3.forward(ReLU2.output)

loss = lossFn.calculate(layer3.output, y)

softmax1.forward(layer3.output)
pred = np.argmax(softmax1.output, axis=1)
```

즉 여러 함수를 거친 값이 손실 함수에 들어옵니다. 가중치에 대한 기울기를 얻으려면 그 이전, 또 그 이전, 첫 번째 함수까지 거슬러 들어가 미분해야 합니다. 위 코드를 식으로 쓰면

$$
L = \text{Loss}(\mathbf{Z}_3), \quad
\mathbf{Z}_3 = \text{ReLU}\big(\text{ReLU}(\mathbf{X}\mathbf{W}_1 + \mathbf{B}_1)\,\mathbf{W}_2 + \mathbf{B}_2\big)\,\mathbf{W}_3 + \mathbf{B}_3
$$

이렇게 되면 수식이 마구 꼬여서 한 번에 미분하는 것은 거의 불가능합니다. 수억 개의 파라미터에 수백 개의 함수를 쓰는 더 깊은 모델이라면 이 계산은 너무 방대하고 어려울 것입니다.

이를 해결하는 방법이 Chain Rule입니다. **하나의 미분을 그와 연관된 여러 미분의 곱으로 표현할 수 있다**는 것입니다.

### Chain Rule

비유로 설명해 보겠습니다.

> 치타는 곰보다 3배 빠르다.
> 곰은 호랑이보다 2배 빠르다.
> 호랑이는 사슴보다 4배 빠르다.
> 사슴은 사람보다 1.5배 빠르다.
>
> 따라서 치타는 사람보다 3 × 2 × 4 × 1.5 = 36배 빠르다.

미분도 같은 방식으로 이어 붙일 수 있습니다.

$$
\frac{\partial L}{\partial W} = \frac{\partial L}{\partial A} \cdot \frac{\partial A}{\partial Z} \cdot \frac{\partial Z}{\partial W}
$$

이게 어떻게 쓰일까요? 먼저 이해해야 할 것은 모델에 쓰이는 모든 값이 함수의 결과라는 점입니다. 그러니 순전파에서 쓴 손실 함수와 활성화 함수, 층의 미분값을 계속 그 이전 함수로 넘겨주면, 위 식처럼 결국 손실의 기울기를 구할 수 있습니다.

```python
lossFn.backward(softmax1.output, y)
layer3.backward(lossFn.dinputs)
ReLU2.backward(layer3.dinputs)
layer2.backward(ReLU2.dinputs)
ReLU1.backward(layer2.dinputs)
layer1.backward(ReLU1.dinputs)
```

바로 이런 형태로, forward의 반대 순서로 미분값을 뒤로 넘겨주며 역전파가 수행됩니다. 각 층의 `backward`가 자기 입력에 대한 미분(`dinputs`)과 가중치에 대한 미분(`dweights`, `dbiases`)을 계산해 두면, 12번에서 만든 옵티마이저가 그 값을 가져다 가중치를 업데이트합니다.

노트는 여기서 멈춰 있습니다. Softmax와 Cross Entropy의 미분부터 각 층의 `backward`를 실제로 구현하는 부분은 아직 정리하지 못했습니다.

---

- 이전 글: [밑바닥부터 신경망 4 - 손실 함수](/posts/2025/nn-from-scratch-4/)
- 처음으로: [밑바닥부터 신경망 1 - 가중치, 편향, 내적, 배치](/posts/2025/nn-from-scratch-1/)
