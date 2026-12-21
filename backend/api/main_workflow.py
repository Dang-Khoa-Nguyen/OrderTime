# HTTP endpoints under /orders: restaurants, menu items, random orders, scoring and AI menu upload.
# Web framework imports
from fastapi import APIRouter, File, UploadFile, Form, Request, Depends, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# Database and login imports
from database.supabase_function import SupabaseFunction, AI_UPLOAD_LIMIT
from api.auth import require_auth, AuthContext

# AI and voice service imports
from ai_analysist.gemini_service import GenAIService
from ai_analysist.eleven_service import ElevenService

# Helper imports
from helpers.clean_ai_res import clean_json_from_ai
from helpers.check_answers import CheckAnswer

# The URL for the api to connect
router = APIRouter(prefix="/orders")

# Body of the /speak request.
class SpeakRequest(BaseModel):
    speed: float
    tone: float

# ===== Status =====
# Health check that confirms the API is running.
@router.get("/")
def init():
    return {"success": True}

# ===== Restaurant and order reads =====
# Lists the restaurants this user is allowed to see.
@router.get("/get_restaurants")
def get_all_restaurants(auth: AuthContext = Depends(require_auth)):
    # RLS on the authed client returns only restaurants this user owns.
    return SupabaseFunction.get_restaurants(auth.client)

# Must stay above "/{restaurant_id}", or "ai_usage" would be read as a restaurant id.
# Says how many AI menu uploads the user has left. Guests always get zero,
# and 503 means the limit has not been set up in the database.
@router.get("/ai_usage")
def ai_usage(auth: AuthContext = Depends(require_auth)):
    if auth.is_anonymous:
        return {"allowed": False, "remaining": 0, "limit": AI_UPLOAD_LIMIT}
    try:
        remaining = SupabaseFunction.ai_uploads_left(auth.client, auth.user_id)
    except Exception as e:
        print(f"ERROR: {e}")
        return JSONResponse({"error": "AI upload limit is not set up"}, status_code=503)
    return {"allowed": remaining > 0, "remaining": remaining, "limit": AI_UPLOAD_LIMIT}

# Returns a random customer order for one restaurant.
# min_items and max_items set how many different dishes are picked.
@router.get("/{restaurant_id}")
def generate_order(
    restaurant_id: int,
    min_items: int = Query(1, ge=1, le=8),
    max_items: int = Query(3, ge=1, le=8),
    auth: AuthContext = Depends(require_auth),
):
    return SupabaseFunction.generate_random_order(
        auth.client, restaurant_id, min_items, max(min_items, max_items)
    )

# Lists the menu items of one restaurant.
@router.get("/get_items/{restaurant_id}")
def get_item(restaurant_id: int, auth: AuthContext = Depends(require_auth)):
    try:
        return SupabaseFunction.get_items(auth.client, restaurant_id)
    except Exception as e:
        print(f"ERROR: {e}")
        return JSONResponse({"message": str(e)}, status_code=500)

# ===== Game =====
# Scores what the player typed against what the customer ordered.
@router.post("/check_answer")
async def check_answer(request: Request):
    data = await request.json()
    user_orders = data.get("answer")
    result_orders = data.get("result")
    print(data)
    result = CheckAnswer.compare_orders(user_orders, result_orders)
    return result

# Meant to return an order with recorded voice audio. It does not work at the moment,
# because ElevenService has no generate_mock_voice; the app uses the browser voice instead.
@router.post("/speak/{restaurant_id}")
async def speak(restaurant_id: int, data: SpeakRequest, auth: AuthContext = Depends(require_auth)):
    text = SupabaseFunction.generate_random_order(auth.client, restaurant_id)
    speed = data.speed
    tone = data.tone
    audio_base64 = ElevenService.generate_mock_voice(text, speed, tone)
    return {"text": text['text'], "audio": audio_base64, "answers": text['answers']}

# ===== Menu changes =====
# Adds one menu item from the submitted form.
@router.post("/add_item")
async def add_item(request: Request, auth: AuthContext = Depends(require_auth)):
    try:
        item = await request.form()
        print(dict(item))
        success = SupabaseFunction.add_item(auth.client, item)
        return {"success": success}
    except Exception as e:
        print(f"ERROR: {e}")
        return JSONResponse({"error": str(e)}, status_code=500)

# Updates one menu item from the submitted form.
@router.post("/edit_item")
async def edit_item(request: Request, auth: AuthContext = Depends(require_auth)):
    try:
        item = await request.form()
        print(dict(item))
        success = SupabaseFunction.edit_item(auth.client, item)
        return {"success": success}
    except Exception as e:
        print(f"ERROR: {e}")
        return JSONResponse({"error": str(e)}, status_code=500)

# Creates a restaurant (id 0) and/or reads a menu file with AI to add its items.
# A file costs one AI credit, so guests and users with no credits are refused first.
@router.post("/{restaurant_id}")
async def upload_menu(
    restaurant_id: int,
    file: UploadFile | None = File(None),
    name: str = Form(None),
    auth: AuthContext = Depends(require_auth),
):
    try:
        if restaurant_id == 0 and (not name or not name.strip()):
            return JSONResponse({"error": "Missing restaurant name"}, status_code=400)
        if restaurant_id != 0 and not file:
            return JSONResponse({"error": "Missing file"}, status_code=400)

        # A file means a paid Gemini call. Check this BEFORE creating anything.
        if file:
            if auth.is_anonymous:
                return JSONResponse(
                    {"error": "Guests can't use AI menu upload. Sign up first."}, status_code=403
                )
            try:
                has_credit = SupabaseFunction.use_ai_credit(auth.client)
            except Exception as e:
                # Refuse if the limit can't be checked, rather than allow unlimited use.
                print(f"ERROR: {e}")
                return JSONResponse({"error": "AI upload limit is not set up"}, status_code=503)
            if not has_credit:
                return JSONResponse(
                    {"error": f"You have used all {AI_UPLOAD_LIMIT} AI menu uploads."}, status_code=429
                )

        if restaurant_id == 0:
            # New restaurant is owned by the logged-in user.
            target_id = SupabaseFunction.upload_new_restaurant(auth.client, name.strip(), auth.user_id)
            if target_id is None:
                return JSONResponse({"error": "Failed to create restaurant"}, status_code=500)

            # A menu file is optional when creating a restaurant.
            if not file:
                return {"success": True, "restaurant_id": target_id}
        else:
            target_id = restaurant_id

        file_bytes = await file.read()
        try:
            ai_response = GenAIService.generate_image_to_json(file_bytes, target_id)
            clean_json = clean_json_from_ai(ai_response)
        except Exception as e:
            # 502: the AI service (bad key, outage, unreadable reply) failed, not the caller.
            print(f"ERROR: {e}")
            return JSONResponse(
                {"error": f"Could not read the menu file: {e}", "restaurant_id": target_id},
                status_code=502,
            )

        if not SupabaseFunction.upload_item(auth.client, clean_json):
            return JSONResponse(
                {"error": "Failed to save the menu items", "restaurant_id": target_id},
                status_code=500,
            )
        return {"success": True, "restaurant_id": target_id}
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": str(e)}, status_code=500)

# Deletes a restaurant together with its menu items.
@router.delete("/{restaurant_id}")
def delete_table(restaurant_id: int, auth: AuthContext = Depends(require_auth)):
    success = SupabaseFunction.delete_restaurant(auth.client, restaurant_id)
    return {"success": success}

# Deletes one menu item.
@router.delete("/delete_item/{item_id}")
def delete_an_item(item_id: int, auth: AuthContext = Depends(require_auth)):
    success = SupabaseFunction.delete_item(auth.client, item_id)
    return {"success": success}
