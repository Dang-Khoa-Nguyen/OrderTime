from helpers.category_types import normalize_category_type
from helpers.check_answers import CheckAnswer

ORDER = [{"qty": 2, "item": "chicken karaage"}, {"qty": 1, "item": "cola"}]


def score(answer, result=ORDER):
    return CheckAnswer.compare_orders(answer, result)


def test_perfect_order_scores_100():
    assert score(ORDER)["overallScore"] == 100


def test_capital_letters_do_not_matter():
    assert score([{"qty": 2, "item": "Chicken KARAAGE"}, {"qty": 1, "item": "Cola"}])["overallScore"] == 100


def test_wrong_quantity_halves_that_item():
    result = score([{"qty": 1, "item": "cola"}], [{"qty": 3, "item": "cola"}])
    assert result["overallScore"] == 50
    assert result["details"][0]["qtyCorrect"] is False


def test_unrelated_item_scores_zero():
    assert score([{"qty": 1, "item": "zzz"}], [{"qty": 1, "item": "cola"}])["overallScore"] == 0


def test_missing_item_lowers_the_score():
    assert score([{"qty": 2, "item": "chicken karaage"}])["overallScore"] == 50


def test_empty_answer_scores_zero():
    assert score([])["overallScore"] == 0


def test_category_type_is_normalised():
    assert normalize_category_type(" Food ") == "food"
    assert normalize_category_type("soup") is None
    assert normalize_category_type(None) is None
