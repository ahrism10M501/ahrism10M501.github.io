---
title: "밑바닥부터 신경망 3 - 데이터 만들기와 Softmax"
category: ai
folder: "밑바닥부터 신경망"
order: 3
tags: [딥러닝, 신경망, numpy, python, softmax, 밑바닥부터-신경망]
summary: "나선형 데이터를 만들어 지금까지 만든 신경망에 넣어 보고, 출력을 확률로 바꾸는 Softmax를 구현합니다."
---

이전 글: [밑바닥부터 신경망 2 - 다층 신경망과 활성화 함수](/posts/2025/nn-from-scratch-2/)

## 8. 데이터 만들기

scikit-learn(사이킷런)은 머신러닝과 데이터 분석에 특화된 파이썬 라이브러리입니다. 랜덤 포레스트, SVM 같은 다양한 전통 머신러닝 알고리즘을 담고 있고, 임의의 데이터셋을 만들어 주는 함수도 제공한다는 점이 인상적입니다.

아래는 Gemini로 만든, scikit-learn의 데이터 생성 함수 다섯 가지(`make_blobs`, `make_moons`, `make_circles`, `make_s_curve`, `make_swiss_roll`)로 데이터를 만들고 시각화해 보는 예제 코드입니다. 어떤 데이터가 나오는지 확인하기 위한 예시일 뿐이니 따라 구현할 필요는 없습니다.

<details>
<summary>코드 보기</summary>

```python
import numpy as np
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D  # 3D 시각화를 위해 필요
from sklearn.datasets import make_blobs, make_moons, make_circles, make_s_curve, make_swiss_roll

# 1. 시각화 영역 설정: 2x3 그리드
fig = plt.figure(figsize=(15, 10))
fig.suptitle("scikit-learn", fontsize=16)

# --- 2D 데이터셋 생성 및 시각화 ---

# 1. Blobs (클러스터링)
X_blobs, y_blobs = make_blobs(n_samples=500, centers=4, random_state=42)
ax1 = fig.add_subplot(2, 3, 1)  # 2행 3열 중 첫 번째 위치
ax1.scatter(X_blobs[:, 0], X_blobs[:, 1], c=y_blobs, cmap='viridis', s=20)
ax1.set_title("1. make_blobs")
ax1.set_xlabel("Feature 1")
ax1.set_ylabel("Feature 2")

# 2. Moons (초승달 모양)
X_moons, y_moons = make_moons(n_samples=500, noise=0.1, random_state=42)
ax2 = fig.add_subplot(2, 3, 2)  # 두 번째 위치
ax2.scatter(X_moons[:, 0], X_moons[:, 1], c=y_moons, cmap='coolwarm', s=20)
ax2.set_title("2. make_moons")
ax2.set_xlabel("Feature 1")
ax2.set_ylabel("Feature 2")

# 3. Circles (동심원)
X_circles, y_circles = make_circles(n_samples=500, factor=0.5, noise=0.05, random_state=42)
ax3 = fig.add_subplot(2, 3, 3)  # 세 번째 위치
ax3.scatter(X_circles[:, 0], X_circles[:, 1], c=y_circles, cmap='plasma', s=20)
ax3.set_title("3. make_circles")
ax3.set_xlabel("Feature 1")
ax3.set_ylabel("Feature 2")

# --- 3D 데이터셋 생성 및 시각화 ---
# make_s_curve와 make_swiss_roll은 기본적으로 3차원 데이터를 생성합니다.

# 4. S-Curve (S자 모양)
X_s_curve, t_s_curve = make_s_curve(n_samples=500, noise=0.1, random_state=42)
ax4 = fig.add_subplot(2, 3, 4, projection='3d')  # 네 번째 위치, 3D 설정
# t_s_curve(색상)로 데이터의 고유한 순서(매니폴드)를 표현
ax4.scatter(X_s_curve[:, 0], X_s_curve[:, 1], X_s_curve[:, 2], c=t_s_curve, cmap='jet', s=20)
ax4.set_title("4. make_s_curve")
ax4.set_xlabel("X")
ax4.set_ylabel("Y")
ax4.set_zlabel("Z")

# 5. Swiss Roll (스위스 롤)
X_swiss_roll, t_swiss_roll = make_swiss_roll(n_samples=500, noise=0.1, random_state=42)
ax5 = fig.add_subplot(2, 3, 5, projection='3d')  # 다섯 번째 위치, 3D 설정
# t_swiss_roll(색상)로 롤의 '펼쳐진' 축을 표현
ax5.scatter(X_swiss_roll[:, 0], X_swiss_roll[:, 1], X_swiss_roll[:, 2], c=t_swiss_roll, cmap='rainbow', s=20)
ax5.set_title("5. make_swiss_roll")
ax5.set_xlabel("X")
ax5.set_ylabel("Y")
ax5.set_zlabel("Z")

# 전체 subplot 간격 조정 (suptitle을 위해 상단 여백 확보)
plt.tight_layout(rect=[0, 0, 1, 0.96])

plt.show()
```

</details>

여기서는 만든 신경망을 테스트하기 위해 나선(spiral) 모양 데이터를 직접 만들어 보겠습니다.

```python
import numpy as np
import matplotlib.pyplot as plt

def make_spiral(N_points=100, N_classes=3, noise=0.5):
    X = np.zeros((N_points * N_classes, 2))
    y = np.zeros(N_points * N_classes, dtype='uint8')

    for j in range(N_classes):
        ix = range(N_points * j, N_points * (j + 1))
        r = np.linspace(0.0, 1, N_points)
        # 나선의 회전 및 노이즈 추가
        t = np.linspace(j * 4, (j + 1) * 4, N_points) + np.random.randn(N_points) * noise

        # 극좌표계 -> 직교좌표계 변환
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = j

    return X, y

if __name__ == "__main__":
    X_spiral, y_spiral = make_spiral(N_points=200, N_classes=3, noise=0.3)

    plt.figure(figsize=(6, 6))
    plt.scatter(X_spiral[:, 0], X_spiral[:, 1], c=y_spiral, s=40)
    plt.title("Spiral Data")
    plt.show()
```

솔직히 이 코드는 가져온 것이라 저도 자세히는 모릅니다. 클래스마다 각도를 조금씩 돌려 가며 점을 찍고, 거기에 노이즈를 섞는 정도로 이해하면 됩니다. 데이터는 잘 만들어졌습니다.

![클래스 3개짜리 나선형 데이터](/images/2025-nn-from-scratch-3-spiral.png)

## 9. 신경망에 넣어 보기

이 함수는 `ml_9_makeData.py`, 지난 글의 활성화 함수는 `ml_8_moreActivationFn.py`로 따로 모아 두고 import해서 씁니다.

```python
import numpy as np
# 따로 모아 둔 파일 이름을 적고 import합니다
import ml_8_moreActivationFn as ActiveFn
from ml_9_makeData import make_spiral

np.random.seed(2025)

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

X, y = make_spiral(100, 3)

print(X.shape, y.shape)  # (300, 2) (300,)

layer1 = Layer_Dense(2, 5)
ReLU1 = ActiveFn.ReLU()
layer2 = Layer_Dense(5, 3)

layer1.forward(X)
ReLU1.forward(layer1.output)
layer2.forward(ReLU1.output)
print(layer2.output)
```

점 하나가 (x, y) 좌표 2개이므로 첫 층의 입력 크기는 2, 클래스가 3개이므로 마지막 층의 출력 크기는 3입니다.

## 10. Softmax

이제 출력값을 확률로 바꿔 보겠습니다.

알다시피 확률은 0에서 1 사이의 값입니다. 그런데 가중치를 처리하는 층들은 확률로 정규화되지 않은, 아주 크거나 아주 작은 수를 내보냅니다. 마지막 출력단에서 활성화 함수로 0~1 사이로 정규화해 주면 이 값을 확률로 다룰 수 있겠죠? 이때 쓰는 것이 Sigmoid 또는 Softmax입니다.

### Sigmoid와 Softmax의 차이

Sigmoid는 모든 값을 각각 따로 0~1 사이로 바꿉니다. 예를 들어

```python
Sigmoid([1, 2, 3, 4, 5])
# [0.73105858, 0.88079708, 0.95257413, 0.98201379, 0.99330715]
```

반면 Softmax는 각 행(또는 열)의 합이 1이 되는 행렬(stochastic matrix)을 돌려줍니다. 클래스별로 `[0.1, 0.3, 0.6]`이나 `[0.3, 0.3, 0.4]`처럼 표현되는 것이죠. 마르코프 체인에서 보는 확률 행렬과 같은 형태입니다.

이런 특성 때문에 Sigmoid는 이진 분류에서, Softmax는 다중 분류에서 자주 쓰입니다.

$$
y_i = \frac{e^{x_i}}{\sum_{k=1}^{K} e^{x_k}}
$$

식에서 보듯이 Softmax는 $e^x$들을 그 합으로 나눠 정규화한 것입니다.

```python
class Softmax(ActivationFn):
    def forward(self, inputs):
        self.output = np.exp(inputs) / np.sum(np.exp(inputs))
```

### overflow 막기

하지만 이 함수에는 큰 문제가 있습니다. $e^x$에서 $x$가 1000 가까이 되는 큰 수라면 컴퓨터 자료형의 범위를 넘어 overflow가 발생합니다.

이를 막기 위해 각 행에서 가장 큰 값을 골라 그 행 전체에서 빼 줍니다. 분자와 분모에 같은 $e^{-\max}$가 곱해지는 셈이라 결과는 똑같고, 지수에 들어가는 값은 0 이하가 됩니다. 함께 배치 입력을 고려해 행 단위(`axis=1`)로 계산하도록 고칩니다.

```python
class Softmax(ActivationFn):
    def forward(self, inputs):
        exp_values = np.exp(inputs - np.max(inputs, axis=1, keepdims=True))
        self.output = exp_values / np.sum(exp_values, axis=1, keepdims=True)
```

```python
list1 = [[1, 2, 3], [3, 2, 4], [5, 4, 2]]  # axis=1을 쓰므로 2차원 입력이어야 합니다
sof = Softmax()

sof.forward(list1)
print(np.sum(sof.output, axis=1))
# [1. 1. 1.]
```

각 행의 합이 1이 되는 것을 확인할 수 있습니다.

### 신경망 끝에 붙이기

Softmax를 활성화 함수 파일에 추가하고(`ml_11_softmax.py`), 신경망의 마지막에 붙입니다.

```python
import numpy as np
import ml_11_softmax as ActiveFn
from ml_9_makeData import make_spiral

np.random.seed(2025)

# Layer_Dense는 위와 같습니다

X, y = make_spiral(100, 3)

layer1 = Layer_Dense(2, 3)
ReLU1 = ActiveFn.ReLU()
layer2 = Layer_Dense(3, 3)
Softmax1 = ActiveFn.Softmax()

layer1.forward(X)
ReLU1.forward(layer1.output)
layer2.forward(ReLU1.output)
Softmax1.forward(layer2.output)

print(Softmax1.output)
```

이제 각 점이 세 클래스 중 어디에 속할지를 확률로 내놓습니다. 물론 가중치가 무작위라 아직은 아무 의미 없는 확률입니다. 이 예측이 얼마나 틀렸는지 재는 방법이 다음 글의 손실 함수입니다.

---

- 이전 글: [밑바닥부터 신경망 2 - 다층 신경망과 활성화 함수](/posts/2025/nn-from-scratch-2/)
- 다음 글: [밑바닥부터 신경망 4 - 손실 함수](/posts/2025/nn-from-scratch-4/)
