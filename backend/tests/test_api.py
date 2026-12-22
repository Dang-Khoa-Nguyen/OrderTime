"""Tests for the /orders API.

Every test follows the same three steps (Arrange / Act / Assert):
  Arrange - set up any data the test needs
  Act     - call the endpoint once
  Assert  - check the result
"""

# Standard library imports
from http import HTTPStatus
from types import SimpleNamespace

# Test framework imports
import pytest

# App imports. Import the same way the app does (pytest.ini already puts backend/ on the path):
# "backend.database..." would load a second copy of the module, so monkeypatching it
# would not affect the app.
from ai_analysist.gemini_service import GenAIService
from api.auth import AuthContext, require_auth
from database.supabase_client import SupabaseClient
from database.supabase_function import SupabaseFunction
from main import app

# Test data imports
from tests.conftest import USER_ID


# ===== Test data =====

RESTAURANT_ID = 1      # the restaurant the db fixture creates ("Test Cafe")
NEW_RESTAURANT = 0     # posting to /orders/0 creates a new restaurant

PROTECTED_PATHS = [
    "/orders/get_restaurants",
    f"/orders/{RESTAURANT_ID}",
    f"/orders/get_items/{RESTAURANT_ID}",
]


# ===== Helpers =====

# Adds a menu item to the test restaurant and returns the response.
def add_item(client, name="tea", price="2.5", category="Drink"):
    form = {
        "restaurant_id": str(RESTAURANT_ID),
        "name": name,
        "price": price,
        "category_type": category,
    }
    return client.post("/orders/add_item", data=form)


# Builds an object shaped like a Gemini response, so tests need no API key.
def fake_gemini_reply(json_text):
    part = SimpleNamespace(text=f"```json\n{json_text}\n```")
    content = SimpleNamespace(parts=[part])
    return SimpleNamespace(candidates=[SimpleNamespace(content=content)])


# ===== Health check =====

# The health endpoint answers without a login.
def test_health_check_returns_success(anonymous_client):
    response = anonymous_client.get("/orders/")

    assert response.status_code == HTTPStatus.OK
    assert response.json() == {"success": True}


# ===== Authentication =====

# Protected routes refuse requests that have no token.
@pytest.mark.parametrize("path", PROTECTED_PATHS)
def test_protected_route_without_token_is_rejected(anonymous_client, path):
    response = anonymous_client.get(path)

    assert response.status_code in (HTTPStatus.UNAUTHORIZED, HTTPStatus.FORBIDDEN)


# A token Supabase does not accept gets 401.
def test_invalid_token_is_rejected(anonymous_client, monkeypatch):
    # Arrange: make Supabase treat every token as invalid
    monkeypatch.setattr(SupabaseClient, "get_user_id", staticmethod(lambda token: None))

    response = anonymous_client.get(
        "/orders/get_restaurants",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == HTTPStatus.UNAUTHORIZED


# ===== Restaurants =====

# The list contains the restaurants in the database, with their owner so the page can tell demos from your own.
def test_get_restaurants_returns_the_users_restaurants(client):
    response = client.get("/orders/get_restaurants")

    assert response.json() == [{"id": RESTAURANT_ID, "name": "Test Cafe", "user_id": None}]


# A new restaurant is stored with the current user as owner.
def test_create_restaurant_saves_it_for_the_current_user(client, db):
    response = client.post(f"/orders/{NEW_RESTAURANT}", data={"name": "My Place"})

    assert response.json() == {"success": True, "restaurant_id": 2}
    new_restaurant = db.tables["restaurants"][-1]
    assert new_restaurant["user_id"] == USER_ID


# A name made only of spaces is refused.
def test_create_restaurant_with_blank_name_is_rejected(client):
    response = client.post(f"/orders/{NEW_RESTAURANT}", data={"name": "   "})

    assert response.status_code == HTTPStatus.BAD_REQUEST


# A taken name gets a number suffix.
def test_create_restaurant_with_duplicate_name_adds_a_suffix(client, db):
    client.post(f"/orders/{NEW_RESTAURANT}", data={"name": "Test Cafe"})

    assert db.tables["restaurants"][-1]["name"] == "Test Cafe_1"


# Deleting a restaurant removes its menu too.
def test_delete_restaurant_also_deletes_its_items(client, db):
    response = client.delete(f"/orders/{RESTAURANT_ID}")

    assert response.json() == {"success": True}
    assert db.tables["restaurants"] == []
    assert db.tables["menu_items"] == []


# ===== Menu items =====

# Category and price are cleaned up before saving.
def test_add_item_saves_it_with_clean_values(client, db):
    response = add_item(client, category="Drink", price="2.5")

    assert response.json() == {"success": True}
    saved = db.tables["menu_items"][-1]
    assert saved["category_type"] == "drink"   # stored in lowercase
    assert saved["price"] == 2.5               # stored as a number


# The same item name cannot be added twice.
def test_add_the_same_item_twice_is_rejected(client):
    add_item(client)

    response = add_item(client)

    assert response.json() == {"success": False}


# Editing changes the stored item.
def test_edit_item_updates_its_name(client, db):
    add_item(client)
    item = db.tables["menu_items"][-1]
    changes = {"id": str(item["id"]), "name": "green tea", "price": "3", "category_type": "drink"}

    response = client.post("/orders/edit_item", data=changes)

    assert response.json() == {"success": True}
    assert db.tables["menu_items"][-1]["name"] == "green tea"


# Deleting removes exactly one item.
def test_delete_item_removes_it(client, db):
    add_item(client)
    item = db.tables["menu_items"][-1]
    count_before = len(db.tables["menu_items"])

    response = client.delete(f"/orders/delete_item/{item['id']}")

    assert response.json() == {"success": True}
    assert len(db.tables["menu_items"]) == count_before - 1


# The menu of a restaurant is returned in order.
def test_get_items_returns_the_restaurants_menu(client):
    response = client.get(f"/orders/get_items/{RESTAURANT_ID}")

    names = [item["name"] for item in response.json()]
    assert names == ["chicken karaage", "cola", "cheesecake"]


# Deleting an unknown item reports failure.
def test_delete_missing_item_reports_failure(client):
    response = client.delete("/orders/delete_item/999")

    assert response.json() == {"success": False}


# An existing restaurant needs a file to upload.
def test_upload_to_existing_restaurant_without_a_file_is_rejected(client):
    response = client.post(f"/orders/{RESTAURANT_ID}")

    assert response.status_code == HTTPStatus.BAD_REQUEST


# ===== Game =====

# A wrong answer scores zero.
def test_wrong_answer_scores_0(client):
    body = {"answer": [{"qty": 1, "item": "zzz"}], "result": [{"qty": 1, "item": "cola"}]}

    response = client.post("/orders/check_answer", json=body)

    assert response.json()["overallScore"] == 0


# Ordering and then answering correctly scores 100.
def test_full_game_round_with_correct_answers_scores_100(client):
    order = client.get(f"/orders/{RESTAURANT_ID}?min_items=3&max_items=3").json()
    answers = order["answers"]

    response = client.post("/orders/check_answer", json={"answer": answers, "result": answers})

    assert len(answers) == 3
    assert response.json()["overallScore"] == 100


# Item counts outside the allowed range are refused.
@pytest.mark.parametrize("query", ["min_items=0", "max_items=99"])
def test_order_with_invalid_item_count_is_rejected(client, query):
    response = client.get(f"/orders/{RESTAURANT_ID}?{query}")

    assert response.status_code == HTTPStatus.UNPROCESSABLE_ENTITY


# ===== Menu upload (AI) =====

# Items in the AI reply are saved to the menu.
def test_menu_upload_saves_the_items_the_ai_returns(client, db, monkeypatch):
    # Arrange: replace Gemini with a fixed reply, so no API key or credits are used
    reply = fake_gemini_reply(
        '[{"name": "soup", "category_type": "food", "price": 4, "restaurant_id": 1}]'
    )
    monkeypatch.setattr(GenAIService, "generate_image_to_json", staticmethod(lambda file, rid: reply))

    response = client.post(
        f"/orders/{RESTAURANT_ID}",
        files={"file": ("menu.png", b"fake image", "image/png")},
    )

    assert response.json() == {"success": True, "restaurant_id": RESTAURANT_ID}
    assert db.tables["menu_items"][-1]["name"] == "soup"


# An AI failure returns 502 and adds nothing.
def test_menu_upload_reports_an_error_when_the_ai_fails(client, db, monkeypatch):
    # Arrange: Gemini rejects the request, as it does with a bad API key
    # Fails the way Gemini does with a bad API key.
    def broken_gemini(file, restaurant_id):
        raise ValueError("API key not valid")

    monkeypatch.setattr(GenAIService, "generate_image_to_json", staticmethod(broken_gemini))

    response = client.post(
        f"/orders/{RESTAURANT_ID}",
        files={"file": ("menu.png", b"fake image", "image/png")},
    )

    assert response.status_code == HTTPStatus.BAD_GATEWAY
    assert "API key not valid" in response.json()["error"]
    assert len(db.tables["menu_items"]) == 3   # nothing was added


# A failed save returns 500.
def test_menu_upload_reports_an_error_when_saving_fails(client, monkeypatch):
    # Arrange: the AI replies fine, but the database refuses the items
    reply = fake_gemini_reply('[{"name": "soup"}]')
    monkeypatch.setattr(GenAIService, "generate_image_to_json", staticmethod(lambda file, rid: reply))
    monkeypatch.setattr(SupabaseFunction, "upload_item", lambda db, items: False)

    response = client.post(
        f"/orders/{RESTAURANT_ID}",
        files={"file": ("menu.png", b"fake image", "image/png")},
    )

    assert response.status_code == HTTPStatus.INTERNAL_SERVER_ERROR


# ===== AI upload limit =====

MENU_FILE = {"file": ("menu.png", b"fake image", "image/png")}


# Replaces Gemini and records every time it is called.
@pytest.fixture
def gemini_calls(monkeypatch):
    calls = []

    # Notes the call and returns an empty menu.
    def fake(file, restaurant_id):
        calls.append(restaurant_id)
        return fake_gemini_reply("[]")

    monkeypatch.setattr(GenAIService, "generate_image_to_json", staticmethod(fake))
    return calls


# API client logged in as a guest.
@pytest.fixture
def guest_client(client, db):
    app.dependency_overrides[require_auth] = lambda: AuthContext(user_id="guest", client=db, is_anonymous=True)
    return client


# A guest upload is refused before anything is created.
def test_guest_cannot_use_ai_upload(guest_client, db, gemini_calls):
    response = guest_client.post(f"/orders/{NEW_RESTAURANT}", data={"name": "Mine"}, files=MENU_FILE)

    assert response.status_code == HTTPStatus.FORBIDDEN
    assert gemini_calls == []
    assert len(db.tables["restaurants"]) == 1   # nothing half-created


# Guests may create a restaurant by name only.
def test_guest_can_still_create_a_restaurant_by_name(guest_client):
    response = guest_client.post(f"/orders/{NEW_RESTAURANT}", data={"name": "Mine"})

    assert response.json()["success"] is True


# The third upload is refused without calling the AI.
def test_third_ai_upload_is_refused(client, gemini_calls):
    client.post(f"/orders/{RESTAURANT_ID}", files=MENU_FILE)
    client.post(f"/orders/{RESTAURANT_ID}", files=MENU_FILE)

    response = client.post(f"/orders/{RESTAURANT_ID}", files=MENU_FILE)

    assert response.status_code == HTTPStatus.TOO_MANY_REQUESTS
    assert len(gemini_calls) == 2


# If the limit cannot be checked, no upload happens.
def test_upload_is_refused_when_the_limit_cannot_be_checked(client, db, gemini_calls, monkeypatch):
    # Behaves like a database without the limit function.
    def missing_function(name, params):
        raise RuntimeError("function use_ai_credit does not exist")

    monkeypatch.setattr(db, "rpc", missing_function)

    response = client.post(f"/orders/{RESTAURANT_ID}", files=MENU_FILE)

    assert response.status_code == HTTPStatus.SERVICE_UNAVAILABLE
    assert gemini_calls == []


# The usage endpoint reports the remaining uploads.
def test_ai_usage_shows_what_is_left(client, gemini_calls):
    client.post(f"/orders/{RESTAURANT_ID}", files=MENU_FILE)

    response = client.get("/orders/ai_usage")

    assert response.json() == {"allowed": True, "remaining": 1, "limit": 2}

