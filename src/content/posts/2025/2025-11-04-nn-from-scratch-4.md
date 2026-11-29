---
title: "밑바닥부터 신경망 4 - 손실 함수"
category: ai
folder: "밑바닥부터 신경망"
order: 4
tags: [딥러닝, 신경망, numpy, python, 손실함수, 밑바닥부터-신경망]
summary: "예측과 정답 사이의 거리를 재는 손실 함수 BCE, MSE, RMSE, Cross Entropy를 NumPy로 구현합니다."
---

이전 글: [밑바닥부터 신경망 3 - 데이터 만들기와 Softmax](/posts/2025/nn-from-scratch-3/)

## 11. 손실 함수

손실 함수는 모델의 출력과 실제 라벨 사이가 얼마나 차이 나는지를 돌려주는, 일종의 거리 계산 함수입니다. 둘이 비슷할수록 0에 가까워지는 구조입니다. Loss가 무엇인지 개념부터 보고 싶다면 [인공신경망3 - Loss와 경사하강법](/posts/2026/nn3/)을 먼저 읽어도 좋습니다.

### 뼈대 잡기

구현하기 전에 구조부터 잡습니다.

```python
import numpy as np
import abc

class LossFn(abc.ABC):
    @abc.abstractmethod
    def forward(self, inputs, labels) -> np.ndarray: pass

    def calculate(self, output, y):
        sample_losses = self.forward(output, y)
        data_loss = np.mean(sample_losses)
        return data_loss

class BCELoss(LossFn):
    def forward(self, inputs, labels):
        pass

class MSELoss(LossFn):
    def forward(self, inputs, labels):
        pass

class RMSELoss(LossFn):
    def forward(self, inputs, labels):
        pass

class CrossEntropyLoss(LossFn):
    def forward(self, inputs, labels):
        pass
```

`LossFn`이라는 틀을 만들고, 각 손실 함수는 `forward`에서 샘플마다의 손실만 계산합니다. `calculate`를 호출하면 그 평균, 즉 전체 로스가 자동으로 계산됩니다.

### BCE와 MSE

가장 기초적인 두 가지부터 만듭니다.

$$
\text{BCE} = -\frac{1}{N} \sum_{i=1}^{N} \left[ y_i \log(\hat{y}_i) + (1 - y_i) \log(1 - \hat{y}_i) \right]
$$

$$
\text{MSE} = \frac{1}{N} \sum_{i=1}^{N} (y_i - \hat{y}_i)^2
$$

```python
class BCELoss(LossFn):
    def forward(self, inputs, labels):
        epsilon = 1e-12
        inputs = np.clip(inputs, epsilon, 1.0 - epsilon)  # log에 0이 들어가면 오류가 납니다

        term1 = labels * np.log(inputs)
        term2 = (1 - labels) * np.log(1 - inputs)

        loss_total = -(term1 + term2)
        return loss_total.flatten()
```

```python
class MSELoss(LossFn):
    def forward(self, inputs, labels):
        return np.square(inputs - labels).flatten()
```

식의 $\frac{1}{N}\sum$ 부분은 `calculate`의 `np.mean`이 맡습니다.

### RMSE

MSE를 이용하면 RMSE도 만들 수 있습니다.

```python
class RMSELoss(LossFn):
    def forward(self, inputs, labels):
        mse_loss = MSELoss()
        return np.sqrt(mse_loss.forward(inputs, labels)).flatten()
```

다만 이 구조에서는 주의할 점이 있습니다. `forward`에서 샘플마다 제곱근을 씌운 뒤 `calculate`가 평균을 내므로, 위 코드는 실제로는 $\frac{1}{N}\sum|y_i - \hat{y}_i|$(MAE)와 같은 값이 됩니다. RMSE는 평균을 낸 **뒤에** 제곱근을 씌워야 하므로 `calculate`를 덮어쓰는 편이 맞습니다.

```python
class RMSELoss(MSELoss):
    def calculate(self, output, y):
        return np.sqrt(super().calculate(output, y))
```

### Cross Entropy

위 두 로스도 많이 쓰지만, 분류 문제에서 가장 많이 쓰는 것은 Cross Entropy Loss입니다.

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

        negative_log_likelihoods = -correct_logit
        return negative_log_likelihoods.flatten()
```

코드를 조금 풀어 보면 이렇습니다.

- `inputs`는 Softmax를 거치기 전의 마지막 층 출력(logit)입니다. 함수 안에서 직접 log-softmax를 계산합니다.
- `max_logit`을 빼는 것은 3편의 Softmax에서 overflow를 막던 것과 같은 방법입니다. $\log\sum e^{x_k}$를 안전하게 계산하기 위해 씁니다.
- 라벨이 1차원이면(`[0, 2, 1, ...]`처럼 정답 클래스 번호) 각 샘플에서 정답 위치의 값을 골라내고, 2차원이면(one-hot) 라벨을 곱해 더해서 같은 값을 얻습니다.
- 정답 클래스의 log 확률에 마이너스를 붙인 것이 샘플별 손실(negative log likelihood)입니다. 정답일 확률이 1에 가까울수록 0에 가까워집니다.

$$
\text{CE} = -\frac{1}{N} \sum_{i=1}^{N} \log \hat{y}_{i, c_i} \quad (c_i: i\text{번째 샘플의 정답 클래스})
$$

---

- 이전 글: [밑바닥부터 신경망 3 - 데이터 만들기와 Softmax](/posts/2025/nn-from-scratch-3/)
- 다음 글: [밑바닥부터 신경망 5 - 최적화와 역전파](/posts/2025/nn-from-scratch-5/)
