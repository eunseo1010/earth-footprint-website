# 🌍 Earth Footprint - 탄소발자국 웹사이트

## 1. 프로젝트 소개

일상생활 속 탄소 배출 요인을 분석하고, 개인의 탄소 배출 수준을 시각적으로 확인할 수 있는 웹사이트입니다.

사용자가 일상생활과 관련된 질문에 답변하면 탄소 배출량을 계산하고, 결과를 레벨과 이미지로 제공하여 자신의 생활 습관이 환경에 미치는 영향을 직관적으로 이해할 수 있도록 돕습니다.

또한 Three.js를 활용한 3D 지구 시각화 기능을 통해 환경 문제에 대한 관심과 친환경 행동 실천을 유도합니다.

## 2. 주요 기능

### ① 일상생활 기반 탄소 배출량 계산
- 교통, 식생활, 카페 이용, 의류 소비, 디지털 기기, 에너지 사용 등 일상생활 관련 문항 제공
- 사용자 답변을 기반으로 영역별 탄소 배출량 계산
- 계산 결과를 종합하여 개인별 탄소 배출 수준 분석

### ② 레벨별 결과 제공
- 탄소 배출 수준에 따라 결과를 5단계로 구분
- 레벨별 이미지와 설명 제공
- 레벨에 해당하는 영화 콘텐츠를 무작위로 제공

### ③ 탄소 저감 실천 방법 안내
- 생활 영역별 탄소 저감 실천 방법 제공
- 일상에서 실천할 수 있는 친환경 행동 제안

### ④ 3D 지구 시각화
- Three.js를 활용한 3D 지구 구현
- 별도의 시각화 페이지를 통해 지구를 입체적으로 확인할 수 있는 기능 제공
- Flask 결과 페이지와 3D 지구 페이지 연결

## 3. 개발 환경 및 사용 기술

| 구분 | 기술 | 활용 목적 |
|---|---|---|
| Backend | Python, Flask | 웹 서버 및 페이지 연결, 탄소 배출량 계산 |
| Frontend | HTML, CSS, JavaScript | 웹페이지 구성 및 사용자 인터페이스 구현 |
| 3D Visualization | Three.js | 3D 지구 시각화 |
| Build Tool | Vite | 3D 페이지 개발 및 빌드 환경 구성 |
| Version Control | Git, GitHub | 버전 관리 및 팀원 간 협업 |

## 4. 프로젝트 구조

```text
earth-footprint-website/
│
├── app.py                  # Flask 서버 및 페이지 라우팅
├── data/
│   ├── main.py             # 탄소 배출량 계산 통합
│   ├── q1_transport.py     # 교통 관련 계산
│   ├── q2_food.py          # 식생활 관련 계산
│   ├── q3_cafe.py          # 카페 이용 관련 계산
│   ├── q4_clothing.py      # 의류 소비 관련 계산
│   ├── q5_digital.py       # 디지털 기기 관련 계산
│   ├── q6_heating.py       # 에너지 관련 계산
│   └── q7_bag.py           # 일회용품 관련 계산
│
├── templates/
│   ├── index.html
│   ├── main.html
│   ├── question.html
│   └── result.html
│
├── static/
│   ├── css/
│   ├── images/
│   └── js/
│
├── src/
│   ├── main.js
│   ├── earth.js
│   ├── carbon.js
│   ├── information.js
│   ├── objects.js
│   └── style.css
│
├── public/
│   └── models/
│
├── package.json
├── vite.config.js
├── requirements.txt
└── README.md
```

## 5. 실행 방법

### 1) 저장소 복제

```bash
git clone [GitHub 저장소 주소]
cd earth-footprint-website
```

### 2) Python 가상환경 생성 및 활성화

```bash
python -m venv .venv
source .venv/bin/activate
```

### 3) Python 패키지 설치

```bash
pip install -r requirements.txt
```

### 4) JavaScript 패키지 설치

```bash
npm install
```

### 5) 3D 지구 페이지 빌드

```bash
npm run build
```

### 6) Flask 서버 실행

```bash
python app.py
```

### 7) 웹사이트 접속

- 메인 페이지: http://127.0.0.1:5000
- 질문 페이지: http://127.0.0.1:5000/question
- 3D 지구 페이지: http://127.0.0.1:5000/feature/earth

## 6. GitHub 협업

- Git을 이용한 소스 코드 버전 관리
- 기능별 브랜치를 활용한 독립적인 개발
- GitHub를 통한 코드 공유 및 변경 사항 관리
- 개발한 기능을 develop 브랜치에 통합하여 최종 프로젝트 구성

## 7. 프로젝트 목표

개인의 일상적인 행동과 탄소 배출의 연관성을 쉽게 이해할 수 있도록 돕고, 시각적이고 흥미로운 결과 제공을 통해 환경 보호에 대한 관심과 실천을 유도하는 것을 목표로 함.