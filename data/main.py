VALID_ANSWERS = {
    "Q1": {"walk": 0.0, "bike": 0.08, "bus": 1.20, "car": 3.20},
    "Q2": {"none": 0.6, "one": 1.10, "two": 1.80, "three": 2.40},
    "Q3": {"tumbler": 0.0, "disposable": 0.30},
    "Q4": {"zero": 0.2, "one": 1.20, "two": 2.50, "many": 4.00},
    "Q5": {"under_one_hour": 0.50, "one_to_three": 1.10, "over_three": 2.00},
    "Q6": {"none": 0.20, "little": 0.80, "moderate": 1.50, "much": 2.40},
    "Q7": {"reusable_bag": 0.0, "plastic_bag": 0.30, "paper_bag": 0.50, "no_purchase": 0.0},
}


def calculate_result(answers):
    q = {}
    for i in range(1, 8):
        key = f"Q{i}"
        answer = answers.get(key)
        choices = VALID_ANSWERS[key]
        if answer not in choices:
            raise ValueError(f"Invalid answer for {key}: {answer}")
        q[f"q{i}"] = float(choices[answer])

    total = round(sum(q.values()), 4)
    # Preserve the same bounded, weighted score concept used by the result UI.
    score = max(0, min(100, round(total * 7.0, 2)))
    level = 1
    if score >= 20:
        level = 2
    if score >= 40:
        level = 3
    if score >= 60:
        level = 4
    if score >= 80:
        level = 5

    return {
        "q1": q["q1"], "q2": q["q2"], "q3": q["q3"],
        "q4": q["q4"], "q5": q["q5"], "q6": q["q6"], "q7": q["q7"],
        "total": total,
        "score": score,
        "item_scores": q,
        "level": level,
    }
