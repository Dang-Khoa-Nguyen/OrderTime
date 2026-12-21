# Tests for answer scoring and category clean-up.
# Helper imports
from helpers.category_types import normalize_category_type
from helpers.check_answers import CheckAnswer

ORDER = [{"qty": 2, "item": "chicken karaage"}, {"qty": 1, "item": "cola"}]


# ===== Helpers =====
# Scores an answer against an order.
def score(answer, result=ORDER):
    return CheckAnswer.compare_orders(answer, result)


# ===== Tests: scoring =====
# Typing the order exactly scores 100.
def test_perfect_order_scores_100():
    assert score(ORDER)["overallScore"] == 100


# Matching ignores upper and lower case.
def test_capital_letters_do_not_matter():
    assert score([{"qty": 2, "item": "Chicken KARAAGE"}, {"qty": 1, "item": "Cola"}])["overallScore"] == 100


# A right name with a wrong quantity earns half.
def test_wrong_quantity_halves_that_item():
    result = score([{"qty": 1, "item": "cola"}], [{"qty": 3, "item": "cola"}])
    assert result["overallScore"] == 50
    assert result["details"][0]["qtyCorrect"] is False


# A name that is nothing alike earns nothing.
def test_unrelated_item_scores_zero():
    assert score([{"qty": 1, "item": "zzz"}], [{"qty": 1, "item": "cola"}])["overallScore"] == 0


# Leaving out one of two items halves the score.
def test_missing_item_lowers_the_score():
    assert score([{"qty": 2, "item": "chicken karaage"}])["overallScore"] == 50


# No answer scores zero.
def test_empty_answer_scores_zero():
    assert score([])["overallScore"] == 0


# ===== Tests: categories =====
# Categories are trimmed and lowercased, and unknown ones become None.
def test_category_type_is_normalised():
    assert normalize_category_type(" Food ") == "food"
    assert normalize_category_type("soup") is None
    assert normalize_category_type(None) is None
