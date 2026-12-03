from .q1_transport import calculate_q1
from .q2_food import calculate_q2
from .q3_cafe import calculate_q3
from .q4_clothing import calculate_q4
from .q5_digital import calculate_q5
from .q6_heating import calculate_q6
from .q7_bag import calculate_q7

from .answer_values import (
    transport_types,
    food_orders,
    cafe_cups,
    clothing_purchases,
    digital_hours,
    heating_hours,
    bag_types
)

# 문항별 균등 가중치 70%, 최대 배출량 비중 30%
EMISSION_WEIGHT_RATIO = 0.3

# 각 질문의 계산 함수와 선택지
QUESTION_CALCULATORS = [
    (calculate_q1, transport_types),
    (calculate_q2, food_orders),
    (calculate_q3, cafe_cups),
    (calculate_q4, clothing_purchases),
    (calculate_q5, digital_hours),
    (calculate_q6, heating_hours),
    (calculate_q7, bag_types),
]


# 7개 문항의 실제 탄소배출량 합산
def calculate_total(q1, q2, q3, q4, q5, q6, q7):
    return round(sum([q1, q2, q3, q4, q5, q6, q7]), 4)


# 환경 영향 점수 계산 (0~100점)
def calculate_score(q1, q2, q3, q4, q5, q6, q7):
    emissions = [q1, q2, q3, q4, q5, q6, q7]

    # 각 문항에서 발생할 수 있는 최대 배출량 계산
    maximums = [
        max(calculator(choice) for choice in options)
        for calculator, options in QUESTION_CALCULATORS
    ]

    maximum_total = sum(maximums)

    if maximum_total == 0:
        return 0.0, {f"q{i}": 0.0 for i in range(1, 8)}

    item_scores = {}

    for i, (value, maximum) in enumerate(
        zip(emissions, maximums), start=1
    ):
        # 문항별 균등 가중치 70%
        weight = (1 - EMISSION_WEIGHT_RATIO) / 7

        # 최대 배출량 비중 30%
        weight += EMISSION_WEIGHT_RATIO * maximum / maximum_total

        # 해당 문항의 실제 배출량 비율 반영
        if maximum == 0:
            item_score = 0.0
        else:
            item_score = 100 * weight * value / maximum

        item_scores[f"q{i}"] = round(item_score, 2)

    total_score = sum(item_scores.values())

    # 점수 범위를 0~100으로 제한
    total_score = max(0, min(100, total_score))

    return round(total_score, 2), item_scores


# 환경 영향 등급 결정
def calculate_level(score):
    if score <= 20:
        return 1
    elif score <= 40:
        return 2
    elif score <= 60:
        return 3
    elif score <= 80:
        return 4
    else:
        return 5

