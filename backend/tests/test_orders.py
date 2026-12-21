# Tests for random order generation.
# Database imports
from database.supabase_function import SupabaseFunction

# Test double imports
from tests.fakes import FakeSupabase


# ===== Helpers =====
# Builds a fake database whose restaurant has `size` dishes.
def menu(size):
    items = [{"id": i, "restaurant_id": 1, "name": f"dish {i}", "price": 1.0} for i in range(1, size + 1)]
    return FakeSupabase(menu_items=items)


# ===== Tests: order generation =====
# By default an order has 1-3 different dishes with quantities 1-3.
def test_default_order_has_one_to_three_different_dishes():
    db = menu(8)
    for _ in range(100):
        answers = SupabaseFunction.generate_random_order(db, 1)["answers"]
        assert 1 <= len(answers) <= 3
        assert len({a["item"] for a in answers}) == len(answers)
        assert all(1 <= a["qty"] <= 3 for a in answers)


# Asking for 5-6 dishes returns that many.
def test_level_three_orders_five_or_six_dishes():
    db = menu(8)
    for _ in range(100):
        assert 5 <= len(SupabaseFunction.generate_random_order(db, 1, 5, 6)["answers"]) <= 6


# An order cannot contain more dishes than the menu has.
def test_order_never_exceeds_the_menu():
    assert len(SupabaseFunction.generate_random_order(menu(2), 1, 5, 6)["answers"]) == 2


# The spoken sentence mentions every expected dish and quantity.
def test_spoken_sentence_contains_every_dish():
    order = SupabaseFunction.generate_random_order(menu(5), 1)
    for answer in order["answers"]:
        assert f"{answer['qty']} {answer['item']}" in order["text"]


# A restaurant without items produces no answers.
def test_empty_menu_has_no_answers():
    assert "answers" not in SupabaseFunction.generate_random_order(menu(0), 1)
