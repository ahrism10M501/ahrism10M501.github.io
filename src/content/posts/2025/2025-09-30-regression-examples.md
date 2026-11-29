---
title: "회귀 예제 - NumPy, PyTorch로 구현하기"
category: study
tags: [머신러닝, 회귀, NumPy, PyTorch, Python]
summary: "경사하강법 선형 회귀를 NumPy와 PyTorch로 직접 짜 보고, 실제 데이터 전처리와 손글씨 숫자 분류까지 해 봅니다"
---

[회귀 정리](/posts/2025/regression/)에서 다룬 내용을 코드로 옮겨 봅니다. Jupyter나 Colab 환경에서 셀 단위로 실행하는 것을 추천합니다.

## 예시 1. NumPy로 선형 회귀 구현하기

먼저 $y = 0.5x + 13$에 노이즈를 섞은 데이터를 만들고 저장했다가 다시 불러옵니다.

```python
import pickle
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

X = np.arange(-200, 200)

delta = np.random.uniform(-50, 50, size=(400,))
gamma = np.random.uniform(-30, 30, size=(400,))

y = 0.5*X + 13 + delta - gamma # 특성 분산의 데이터 만들기

with open('./data/linear_regression.pickle', 'wb') as f:
    pickle.dump([X, y], f)

with open('./data/linear_regression.pickle', 'rb') as f:
    X, y = pickle.load(f)

plt.scatter(X, y)
plt.show()
```

학습용과 테스트용 데이터를 8:2로 나눕니다.

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42) # train:test = 8:2
plt.scatter(X_train, y_train)
plt.show()
```

경사하강법을 직접 구현합니다. 손실은 MSE이고, $w$와 $b$에 대한 기울기를 구해 학습률만큼 반대 방향으로 옮깁니다.

$$
L = \frac{1}{n}\sum (y - (wx + b))^2, \quad
\frac{\partial L}{\partial w} = -\frac{2}{n}\sum (y - (wx + b))x, \quad
\frac{\partial L}{\partial b} = -\frac{2}{n}\sum (y - (wx + b))
$$

```python
def gd_numpy(X, y, epochs, lr):
    w = 0.0 # 가중치 1
    b = 0.0 # bias 가중치
    w_list, b_list, loss_list = [], [], []

    for i in range(epochs):
        loss = np.mean((y - (w*X + b))**2) # MSE loss
        dw = -2 * np.mean((y - (w*X + b)) * X)
        db = -2 * np.mean(y - (w*X + b))

        w = w - lr * dw # update w
        b = b - lr * db # update b

        w_list.append(w)
        b_list.append(b)
        loss_list.append(loss)

    print('Trained model weights : %.4f' % w)
    print('Trained model bias : %.4f' % b)

    return w, b, w_list, b_list, loss_list
```

```python
epochs = 1000
learning_rate = 1e-7

w, b, w_list, b_list, loss_list = gd_numpy(X_train, y_train, epochs, learning_rate)
y_pred = w * X_train + b

train_loss = np.mean((y_train - y_pred)**2)

print('Train Loss for LinearRegression model : %.4f' % train_loss)
```

테스트 데이터 위에 학습한 직선을 그려 보고 테스트 손실을 구합니다.

```python
plt.scatter(X_test, y_test)

y_pred = w * X_test + b
plt.plot(X_test, y_pred, color='red')
plt.show()

test_loss = np.mean((y_test - y_pred)**2)
print('Test Loss for LinearRegression model : %.4f' % test_loss)
```

학습 중간중간의 직선을 그려 보면 직선이 데이터에 맞춰 가는 과정을 볼 수 있습니다.

```python
nums = 6
epochs_list = [round(epochs / (nums-1) * n) for n in range(nums)]

for i in range(len(epochs_list)):
    plt.scatter(X_train, y_train)
    epoch = max(epochs_list[i] - 1, 0)
    w = w_list[epoch]
    b = b_list[epoch]

    y_pred = w * X_train + b
    plt.plot(X_train, y_pred, color='red')
    plt.show()
```

```python
plt.plot(loss_list)
plt.show()
```

## 예시 2. PyTorch로 단순 선형 회귀

```python
import torch
# 다양한 함수가 들어있는 라이브러리. Linear, CNN 및 활성화 함수, 손실 함수 등
import torch.nn as nn
# optimizer가 정의된 라이브러리
import torch.optim as optim
import matplotlib.pyplot as plt
torch.manual_seed(2025)
```

```python
x_train = torch.FloatTensor([[1], [2], [3]])
y_train = torch.FloatTensor([[2], [4], [6]])
# 이산적이지만 연속적으로 보이는 점들을 만들었다.
# 이는 f(x) = 2x 로 보이며, 우리 모델은 x의 계수를 자동으로 찾는 것이다

plt.figure(figsize=(6, 4))
plt.scatter(x_train, y_train)
```

학습하기 전의 모델이 내놓는 직선을 먼저 그려 봅니다.

```python
model = nn.Linear(in_features=1, out_features=1)
pred = model(x_train)

plt.figure(figsize=(6, 4))
plt.scatter(x_train, y_train)
# 기울기가 붙은 tensor는 그대로 쓸 수 없으므로 detach 후 numpy로 변환한다
plt.plot(x_train, pred.detach().numpy(), 'r')
```

```python
loss = nn.MSELoss()(pred, y_train) # 예측값과 정답을 비교한다
loss_custom = ((pred - y_train)**2).mean() # 위 MSELoss는 이와 같다
```

```python
# optimizer를 정의하고, model의 가중치를 넣어준다.
# 그 이후 하이퍼 파라미터를 조정한다
optimizer = optim.SGD(model.parameters(), lr=0.01)
```

가중치 한 번 업데이트는 이 세 줄입니다.

```python
optimizer.zero_grad() # gradient 초기화
loss.backward()       # 역전파
optimizer.step()      # 가중치 업데이트
```

### Train Loop

```python
import torch
import torch.nn as nn
import torch.optim as optim
import matplotlib.pyplot as plt
from IPython import display

epochs = 100
x_train = torch.FloatTensor([[1], [2], [3]])
y_train = torch.FloatTensor([[2], [4], [6]])

model = nn.Linear(in_features=1, out_features=1)
optimizer = optim.SGD(model.parameters(), lr=0.01)

for epoch in range(epochs+1):
    y_pred = model(x_train)
    loss = nn.MSELoss()(y_pred, y_train)

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    # epoch가 n*100 일 때마다 현재 epoch와 loss 출력
    if epoch % 100 == 0:
        print(f'Epoch: {epoch}/{epochs} Loss: {loss.item()}')

    plt.scatter(x_train, y_train)
    plt.plot(x_train, y_pred.detach().numpy(), 'b')
    plt.show()
    # 움직이는 애니메이션처럼 보이기 위한 설정
    display.clear_output(wait=True)
```

```python
print(list(model.parameters())) # w가 대략 2, b가 대략 0이 나옴을 확인할 수 있다
```

```python
print(model(torch.FloatTensor([[1.51]]))) # 학습 데이터에 없는 값을 넣어도 잘 출력해준다
```

## 예시 3. 다중 다항 회귀를 위한 데이터 전처리

실제 데이터로 회귀를 하려면 먼저 데이터를 회귀에 맞는 모양으로 다듬어야 합니다. 예시로 Kaggle의 상추 생장 과정 데이터셋을 씁니다.

```python
# 예시용 데이터 다운로드
# dependencies: kagglehub
import kagglehub
import os

# Download latest version
# https://www.kaggle.com/datasets/jurijsruko/lettuce
path = kagglehub.dataset_download("jurijsruko/lettuce")

print("Path to dataset files:", path)

file_list = os.listdir(path)
print("Files in the dataset folder:", file_list)
```

```python
import pandas as pd

file_path = os.path.join(str(path), "lettuce_dataset.csv")
df = pd.read_csv(file_path, encoding='latin-1') # 기본 인코딩으로는 안 열려서 latin-1로 열기
```

```python
df.info()
"""
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 3169 entries, 0 to 3168
Data columns (total 7 columns):
 #   Column            Non-Null Count  Dtype
---  ------            --------------  -----
 0   Plant_ID          3169 non-null   int64
 1   Date              3169 non-null   object
 2   Temperature (°C)  3169 non-null   float64
 3   Humidity (%)      3169 non-null   int64
 4   TDS Value (ppm)   3169 non-null   int64
 5   pH Level          3169 non-null   float64
 6   Growth Days       3169 non-null   int64
dtypes: float64(2), int64(4), object(1)
memory usage: 173.4+ KB
"""
# 매우 깔끔한 시계열 데이터
```

```python
df.head()     # 실제 값 확인
df.describe() # 이상한 값 없고, Plant_ID에 따른 시계열 데이터임을 확인
df['Plant_ID'].unique()
"""
array([ 1,  2,  3, ..., 68, 69, 70])
"""
# 총 70개의 식물이 생장한 과정을 보여줌을 알 수 있음
```

70개의 식물이 대략 45일 동안 자라면서 그때그때의 정보를 담아 놓은 데이터입니다. 이걸 일반적인 회귀로 다루려면 어떻게 해야 할까요? 이번 예제를 위해 생각해 본 방법은 이렇습니다. 더 실용적인 방법이 있을 수도 있습니다.

1. 식물별 통계치(평균)를 쓴다.
2. 각 통계치의 분산으로 열을 추가한다.
3. 결과적으로 70행짜리 데이터가 된다.

```python
df = df.drop("Date", axis=1) # 날짜 데이터 사용 안 함

df_mean = df.groupby("Plant_ID").mean() # Plant_ID 기준으로 각 통계치의 평균 구하기
mean_columns = ("temp", "humidity", "tds", "pH", "days")
df_mean.columns = mean_columns # 컬럼 이름 바꾸기

df_var = df.groupby("Plant_ID").var() # 마찬가지로 분산 구하기
# 왜 표준편차가 아니라 분산?
# - 이상치 파악에 좋음
# - 선형성 (표준편차는 제곱근이라 덧셈 불가, 분산은 덧셈 가능)

var_columns = ("temp_var", "humidity_var", "tds_var", "pH_var", "days_var")
df_var.columns = var_columns

# 이너 조인, 인덱스상 겹치는 값만 보여주기(교집합)
data = pd.concat([df_mean, df_var], axis=1, join='inner')
```

상관관계를 히트맵으로 확인합니다.

```python
import matplotlib.pyplot as plt
import seaborn as sns

def showCorr(data):
    plt.figure()
    sns.heatmap(data.corr(), cmap='coolwarm', annot=True, fmt='.2f', linewidths=.5)
    plt.title("Correlation")
    plt.tight_layout()
    plt.show()

showCorr(data) # 상관관계 파악하기
```

![상관관계 히트맵](/images/2025-regression-examples-lettuce-corr.png)

`days_var`는 `days`와 상관계수가 1이라 없애도 되겠습니다. `days`만으로 충분히 설명됩니다. `temp_var`도 `temp`와의 상관이 좀 높으니 없애기로 합니다.

컬럼 대 컬럼으로 어떤 분포인지도 확인해 봅니다. 대각선에는 각 컬럼의 히스토그램을, 나머지 칸에는 두 컬럼의 산점도를 그립니다.

```python
def showCxC(data):
    num_features = len(data.columns)
    columns = data.columns

    fig, axes = plt.subplots(num_features, num_features, figsize=(num_features*2.5, num_features*2.5))

    for i in range(num_features):
        for j in range(num_features):
            ax = axes[i, j]

            if i == j:
                sns.histplot(data[columns[i]], kde=True, ax=ax, element="poly")
                ax.set_ylabel('')
                ax.set_xlabel('')

            else:
                ax.scatter(data[columns[i]], data[columns[j]], alpha=0.4, s=10, c="b")

                if i == num_features - 1:
                    ax.set_xlabel(columns[j], fontsize=10)
                else:
                    ax.set_xlabel('')

                if j == 0:
                    ax.set_ylabel(columns[i], fontsize=10)
                else:
                    ax.set_ylabel('')

                ax.tick_params(axis='both', which='both', bottom=False, top=False, left=False, right=False, labelbottom=False, labelleft=False)
    plt.show()

showCxC(data) # 컬럼 대 컬럼으로 어떤 분포인지 확인하기
```

![컬럼 쌍별 분포](/images/2025-regression-examples-lettuce-pairs.png)

```python
# 상관관계가 높은 두 컬럼 제거
data = data.drop(columns=["temp_var", "days_var"])
```

피처마다 값의 크기가 너무 들쭉날쭉하면 모델 학습에 불리합니다. 값이 큰 쪽으로 모델이 치우칠 수 있으니 평균 0, 표준편차 1로 정규화합니다.

```python
import numpy as np

mean = data.mean()
std = data.std()
epsilon = np.finfo(float).eps
normalize = lambda x: (x - mean) / (std + epsilon) # 평균 0, 표준편차 1로 정규화
norm_data = normalize(data)
showCxC(norm_data) # 정규화 이후 분포가 바뀌었는지 체크
```

![정규화 후 컬럼 쌍별 분포](/images/2025-regression-examples-lettuce-pairs-norm.png)

정규화 뒤에도 분포 모양은 그대로라 문제없습니다. 처리한 데이터를 저장합니다.

```python
save_path = "processed_lettuce.csv"
norm_data.to_csv(save_path, encoding="utf-8")
```

사실 이상치 처리를 깜빡했습니다. 박스 플롯과 사분위수로 이상치를 처리하거나 Z-score 95% 기준으로 없앨 계획이었는데, 이번에는 이대로 진행했습니다.

## 예시 4. 다항 로지스틱 회귀 (Multinomial Logistic Regression)

손글씨 숫자를 인식하는 문제를 회귀로 풀어 봅니다. MNIST처럼 손글씨 숫자 이미지지만 크기가 8×8로 작은 scikit-learn의 `load_digits` 데이터셋을 씁니다.

```python
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
import numpy as np
import pandas as pd
from sklearn.datasets import load_digits
import matplotlib.pyplot as plt

digits = load_digits()

len_data = len(digits['data'])
split = int(len_data * 0.8)

X = digits['data'][:split]
y = digits['target'][:split]

test_X = digits['data'][split:]
test_y = digits['target'][split:]

print(X.shape)
print(y.shape)
```

한 배치를 꺼내 이미지와 정답을 확인합니다.

```python
X_tensor = torch.tensor(X, dtype=torch.float32)
y_tensor = torch.tensor(y, dtype=torch.long)

train_dataset = TensorDataset(X_tensor, y_tensor)

data_loader = DataLoader(dataset=train_dataset, batch_size=64, shuffle=True, drop_last=False)

imgs, labels = next(iter(data_loader))
fig, axes = plt.subplots(nrows=8, ncols=8)

for ax, img, label in zip(axes.flatten(), imgs, labels):
    ax.imshow(img.reshape(8, 8), cmap='gray')
    ax.set_title(str(label.item()))
    ax.axis('off')
```

64개 픽셀을 입력으로 받아 10개 숫자 중 하나를 고르는 모델을 만들고, CrossEntropyLoss와 Adam으로 학습합니다.

```python
model = nn.Sequential(
    nn.Linear(64, 32),
    nn.ReLU(),
    nn.Linear(32, 10)
)
optimizer = optim.Adam(model.parameters(), lr=0.001)
epochs = 100

for epoch in range(epochs+1):
    losses = 0
    acces = 0

    for batch_x, batch_y in data_loader:
        pred = model(batch_x)
        loss = nn.CrossEntropyLoss()(pred, batch_y)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        losses += loss.item()
        prob = nn.Softmax(1)(pred)
        pred_idx = torch.argmax(prob, axis=1)

        acc = (pred_idx == batch_y).float().sum() / len(batch_y) * 100
        acces += acc.item()

    avg_loss = losses / len(data_loader)
    avg_acc = acces / len(data_loader)

    print(f'epoch: {epoch}, loss: {avg_loss}, acc: {avg_acc}')
```

테스트 데이터로 평가합니다.

```python
test_X_tensor = torch.tensor(test_X, dtype=torch.float32)
test_y_tensor = torch.tensor(test_y, dtype=torch.long)
test_dataset = TensorDataset(test_X_tensor, test_y_tensor)
test_loader = DataLoader(dataset=test_dataset, batch_size=64, shuffle=False, drop_last=False)

model.eval()
total_loss = 0
total_acc = 0
pred_idxs = []
count = 0

with torch.no_grad():
    for tx, ty in test_loader:
        pred = model(tx)
        loss = nn.CrossEntropyLoss()(pred, ty)

        prob = nn.Softmax(1)(pred)
        pred_idx = torch.argmax(prob, axis=1)
        pred_idxs.extend(pred_idx.tolist())

        acc = (ty == pred_idx).float().sum() / len(ty) * 100

        total_loss += loss.item()
        total_acc += acc.item()
        count += 1

avg_test_loss = total_loss / count
avg_test_acc = total_acc / count
print(f"loss {avg_test_loss:.4f} / acc {avg_test_acc:.4f}")
```

첫 배치의 이미지에 모델이 예측한 숫자를 제목으로 붙여 확인합니다.

```python
imgs, labels = next(iter(test_loader))
first_batch_pred = pred_idxs[:len(imgs)]
fig, axes = plt.subplots(nrows=8, ncols=8)

for ax, img, label in zip(axes.flatten(), imgs, first_batch_pred):
    ax.imshow(img.reshape(8, 8).numpy(), cmap='gray')
    ax.set_title(str(label))
    ax.axis('off')
plt.show()
```
