from flask import Flask, render_template, request, redirect, url_for, session, jsonify, send_from_directory
import random

from data.main import calculate_result

app = Flask(__name__)
app.secret_key = "earth-after-local-dev-key"

LEVEL_CONTENT = {
    1: {
        "condition": "EARTH CONDITION * 01 GOOD",
        "color": "#6D8F2F",
        "upper_image": "images/upperimages/Level1_object.png",
        "middle_image": "images/middleimages/Level1_backimage.png.png",
        "accent_text": "Are Alive",
        "description": "지금의 생활이 계속된다면, 이런 미래를 만날 수 있어요.",
        "future_description": "당신의 미래는 자연과 함께 숨 쉬고 평화롭게 살아갑니다.",
        "movies": [
            {"title": "The Hills Are Alive", "film": "Sound of Music", "image": "images/movies/Level 1.jpg"},
            {"title": "Life Is A Beach", "film": "Moana", "image": "images/movies/Level 1-1.jpg"},
        ],
    },
    2: {
        "condition": "EARTH CONDITION * 02 STABLE",
        "color": "#9C9A45",
        "upper_image": "images/upperimages/Level2_object.png",
        "middle_image": "images/middleimages/Level2_backimage.png.png",
        "accent_text": "For Spring",
        "description": "지금의 생활이 이어진다면, 이런 미래와 가까워져요.",
        "future_description": "당신의 미래는 선택과 소비의 의미를 다시 돌아보는 곳입니다.",
        "movies": [
            {"title": "Florals? For Spring?", "film": "The Devil Wears Prada", "image": "images/movies/Level 2.jpg"},
            {"title": "Good Morning Good Afternoon Good Evening", "film": "The Truman Show", "image": "images/movies/Level 2-1.jpg"},
        ],
    },
    3: {
        "condition": "EARTH CONDITION * 03 CHANGING",
        "color": "#000000",
        "upper_image": "images/upperimages/Level3_object.png.png",
        "middle_image": "images/middleimages/Level3_backimage.png.png",
        "accent_text": "Want To Live",
        "description": "지금보다 조금 더 달라진 선택이 필요한 시점이에요.",
        "future_description": "인류가 태어난 지구가 더 이상 안전한 보금자리가 아니게 된다면, 우리는 어디로 가야 할까요?",
        "movies": [
            {"title": "I Don’t Want To Survive I Want To Live", "film": "WALL-E", "image": "images/movies/Level 3.jpg"},
            {"title": "Mankind Was Born On Earth", "film": "Interstellar", "image": "images/movies/Level 3-1.jpg"},
        ],
    },
    4: {
        "condition": "EARTH CONDITION * 04 WARNING",
        "color": "#000000",
        "upper_image": "images/upperimages/Level4_object.png",
        "middle_image": "images/middleimages/Level4_backimage.png.png",
        "accent_text": "Cannot Prevent",
        "description": "지금의 생활이 계속된다면, 미래의 환경은 크게 달라질 수 있어요.",
        "future_description": "기후의 변화가 도시를 덮치는 거대한 재난으로 모습을 드러내기 시작했습니다.",
        "movies": [
            {"title": "We Cannot Prevent The Coming Destruction", "film": "2012", "image": "images/movies/Level 4.jpg"},
            {"title": "We’ll Be In A New Ice Age", "film": "The Day After Tomorrow", "image": "images/movies/Level 4-1.jpg"},
        ],
    },
    5: {
        "condition": "EARTH CONDITION * 05 CRITICAL",
        "color": "#000000",
        "upper_image": "images/upperimages/Level5_object.png",
        "middle_image": "images/middleimages/Level5_backimage.png.png",
        "accent_text": "ME",
        "description": "지금의 생활을 바꾸면, 가장 어려운 미래도 멈출 수 있어요.",
        "future_description": "당신의 미래는 한 사람의 작은 선택이 바꿀 수 있습니다.",
        "movies": [
            {"title": "Witness ME", "film": "Mad Max: Fury Road", "image": "images/movies/Level 5.jpg"},
            {"title": "Welcome To The Desert Of The Real.", "film": "The Matrix", "image": "images/movies/Level 5-1.jpg"},
        ],
    },
}

CARD_CONTENT = {
    "transport": {"number": "CARD 01", "title": "이동", "icon": "transport", "description": "자동차나 대중교통 이용을 줄이고 걷는 등 이동 수단의 선택이 탄소 배출에 영향을 줍니다."},
    "food": {"number": "CARD 02", "title": "식생활", "icon": "food", "description": "오늘 주문한 식단과 카페 이용은 일상 속 배출량을 증가시키거나 줄일 수 있습니다."},
    "consumption": {"number": "CARD 03", "title": "소비", "icon": "consumption", "description": "충동구매와 의류 구매는 자원의 생산과 폐기 과정에서 불필요한 탄소를 남깁니다."},
    "energy": {"number": "CARD 04", "title": "에너지", "icon": "energy", "description": "디지털 사용과 난방은 보이지 않는 에너지 소비로 이어지며 온실가스 배출에 영향을 줍니다."},
}

TIPS = [
    {"number": "01", "title": "가까운 거리는 걸어보기", "description": "자동차 대신 걷거나 자전거를 이용할 수 있는 거리라면 친환경 이동수단을 선택해 보세요.", "saving": "줄일 수 있는 온실가스·약 0.5 kg CO₂e / 2 km"},
    {"number": "02", "title": "일회용 컵 대신 텀블러", "description": "카페 이용 시 개인 텀블러를 사용하면 종이컵과 플라스틱 뚜껑의 생산을 줄일 수 있습니다.", "saving": "줄일 수 있는 온실가스·약 0.02 kg CO₂e / 1회"},
    {"number": "03", "title": "구매 전 한 번 생각하기", "description": "필요한 물건을 구매하기 전에 이미 가진 물건이 있는지 확인하고 재사용을 먼저 생각해 보세요.", "saving": "줄일 수 있는 온실가스·약 6 kg CO₂e / 1벌"},
]

@app.route("/")
def index():
    return render_template("main.html")

@app.route("/question")
def question():
    return render_template("question.html")

@app.route("/submit", methods=["POST"])
def submit():
    payload = request.get_json(silent=True)
    answers = payload.get("answers") if payload else None

    if not isinstance(answers, dict) or not answers:
        return jsonify({"ok": False, "error": "답변이 없습니다."}), 400

    required = {f"Q{i}" for i in range(1, 8)}
    if not required.issubset(answers):
        return jsonify({"ok": False, "error": "7개 문항에 모두 답변해야 합니다."}), 400

    result = calculate_result(answers)

    level = max(1, min(5, int(result["level"])))
    result["level"] = level

    session["result"] = result

    return jsonify({"ok": True, "redirect": url_for("result")})

@app.route("/result")
def result():
    result = session.get("result")
    if not result:
        return redirect(url_for("question"))

    level = int(result["level"])
    content = LEVEL_CONTENT[level]
    movie = random.choice(content["movies"])

    cards = [
        {**CARD_CONTENT["transport"], "value": round(float(result["q1"]), 2)},
        {**CARD_CONTENT["food"], "value": round(float(result["q2"] + result["q3"]), 2)},
        {**CARD_CONTENT["consumption"], "value": round(float(result["q4"] + result["q7"]), 2)},
        {**CARD_CONTENT["energy"], "value": round(float(result["q5"] + result["q6"]), 2)},
    ]

    return render_template(
        "result.html",
        result=result,
        level=level,
        content=content,
        movie=movie,
        cards=cards,
        tips=TIPS,
    )


@app.route("/feature/earth")
@app.route("/feature/earth/")
def feature_earth():
    return send_from_directory("dist", "index.html")


@app.route("/feature/earth/<path:filename>")
def feature_earth_static(filename):
    return send_from_directory("dist", filename)

if __name__ == "__main__":
    app.run(debug=True)
