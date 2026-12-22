# All database queries for restaurants, menu items, random orders and the AI upload limit.
# Standard library imports
import random

# Helper imports
from helpers.category_types import normalize_category_type

# AI menu uploads per signed-up user. Also set in migrations/0003_ai_upload_limit.sql.
AI_UPLOAD_LIMIT = 2


class SupabaseFunction():
    # ===== AI upload limit =====
    # Takes one AI upload credit through a database function.
    # Returns False if the user has none left.
    def use_ai_credit(SUPABASE_CLIENT_SERVICE):
        return SUPABASE_CLIENT_SERVICE.rpc("use_ai_credit", {}).execute().data is True

    # Counts how many AI uploads this user still has.
    def ai_uploads_left(SUPABASE_CLIENT_SERVICE, user_id):
        response = (
            SUPABASE_CLIENT_SERVICE
            .table("ai_usage")
            .select("id")
            .eq("user_id", user_id)
            .execute()
        )
        return max(0, AI_UPLOAD_LIMIT - len(response.data or []))

    # ===== Order generation =====
    # Picks random dishes and quantities from a restaurant's menu.
    # Returns the sentence the customer says plus the expected {qty, item} answers.
    def generate_random_order(SUPABASE_CLIENT_SERVICE, restaurant_id, min_items=1, max_items=3):
        response = (
            SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .select("id, name, price")
            .eq("restaurant_id", restaurant_id)
            .execute()
        )

        items = response.data

        # Return an announce sentence.
        if not items:
            return {"text": "This restaurant has no menu items."}

        # pick min_items–max_items random dishes (never more than the menu has)
        upper = min(max_items, len(items))
        lower = min(min_items, upper)
        count = random.randint(lower, upper)
        chosen = random.sample(items, count)

        order_parts = []
        answers = []

        # Get random quantity for each item.
        for item in chosen:
            qty = random.randint(1, 3) 
            order_parts.append(f"{qty} {item['name']}")
            answers.append({"qty": qty, "item": item['name'] })

        # Make a whole sentence for the AI customers.
        sentence = "I'd like to order " + ", ".join(order_parts) + ". That's all I need. Thank you!"

        return {"text": sentence, "answers": answers}

    # ===== Database reads =====
    # Returns the id and name of every restaurant the client may see.
    def get_restaurants(SUPABASE_CLIENT_SERVICE):
        # Fetch all restaurant
        response = (
            SUPABASE_CLIENT_SERVICE
            .table("restaurants")
            .select("id, name, user_id")
            .execute()
        )

        return response.data if response.data else []
    
    # Returns the menu items of one restaurant.
    def get_items(SUPABASE_CLIENT_SERVICE, restaurant_id):
        response = (
            SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .select("id,name,price,category_type")
            .eq("restaurant_id", int(restaurant_id))
            .execute()
        )
        return response.data or []
    
    # ===== Menu item writes =====
    # Adds a menu item unless the restaurant already has one with the same name.
    # Returns False if nothing was inserted.
    def add_item(SUPABASE_CLIENT_SERVICE,item):
        # Check if item already exists
        existing = (
            SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .select("*")
            .eq("restaurant_id", int(item["restaurant_id"]))
            .eq("name", item["name"])
            .execute()
        )

         # Already exists, then do NOT insert
        if existing.data:
            return False

        # Insert if not exists
        response = (
                SUPABASE_CLIENT_SERVICE
                .table("menu_items")
                .insert({
                "name": item["name"],
                "category_type": normalize_category_type(item.get("category_type")),
                "price": float(item["price"]),
                "restaurant_id": item["restaurant_id"],
                })
                .execute()
            )
        return bool(response.data)

    # Updates the name, category and price of an existing item.
    # Returns False if the item does not exist or cannot be changed.
    def edit_item(SUPABASE_CLIENT_SERVICE,item):
        # Check if item already exists
        existing = (
            SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .select("*")
            .eq("id", int(item["id"]))
            .execute()
        )
        print(existing.data)
         # If not exists, return false
        if not existing.data:
            return False
        
        # Edit the menu.
        response = (
                SUPABASE_CLIENT_SERVICE
                .table("menu_items")
                .update({
                "name": item["name"],
                "category_type": normalize_category_type(item.get("category_type")),
                "price": float(item["price"]),
                })
                .eq("id", int(item["id"]))
                .execute()
            )
        return bool(response.data)
        
        
    # Adds a list of items, skipping duplicates.
    # Returns False if any insert raises an error.
    def upload_item(SUPABASE_CLIENT_SERVICE, items):
        try:
            for item in items:
                # Check if the item is add or not.
                is_add = SupabaseFunction.add_item(SUPABASE_CLIENT_SERVICE, item)
                
                # Print for checking.
                if not is_add:
                    print("Already have the item", item["name"])
            return True
        except Exception as e:
            print("upload_item failed:", e)
            return False

    # ===== Restaurant writes =====
    # Returns the name unchanged if it is free, otherwise adds a number suffix (name_1, name_2...).
    def get_unique_restaurant_name(SUPABASE_CLIENT_SERVICE, restaurant_name):
        # Check how many restaurants have the same base name
        response = (
            SUPABASE_CLIENT_SERVICE
            .table("restaurants")
            .select("name")
            .ilike("name", f"{restaurant_name}%")  
            .execute()
        )

        # no match, use original name
        if not response.data:
            return restaurant_name

        # Extract existing names
        existing_names = [row["name"] for row in response.data]

        # exact name not taken
        if restaurant_name not in existing_names:
            return restaurant_name  

        # find the next available number suffix
        counter = 1
        while f"{restaurant_name}_{counter}" in existing_names:
            counter += 1

        return f"{restaurant_name}_{counter}"

    # Creates a restaurant owned by the given user and returns its id, or None on failure.
    def upload_new_restaurant(SUPABASE_CLIENT_SERVICE, restaurant_name, user_id=None):
        unique_name = SupabaseFunction.get_unique_restaurant_name(SUPABASE_CLIENT_SERVICE,restaurant_name)

        # Stamp the owner so the restaurant belongs to the logged-in user.
        new_restaurant = {"name": unique_name}
        if user_id is not None:
            new_restaurant["user_id"] = user_id

        response = (
            SUPABASE_CLIENT_SERVICE
            .table("restaurants")
            .insert(new_restaurant)
            .execute()
        )
        
        # ID is returned in insert response
        if response.data:
            return response.data[0]["id"]  
        
        return None
            
    
    # Deletes a restaurant's menu items and then the restaurant itself.
    def delete_restaurant(SUPABASE_CLIENT_SERVICE, restaurant_id):
        # Delete the child menu items first so we don't orphan them / hit a
        # foreign-key error (done here instead of relying on ON DELETE CASCADE).
        (
            SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .delete()
            .eq("restaurant_id", int(restaurant_id))
            .execute()
        )

        response_restaurant = (
            SUPABASE_CLIENT_SERVICE
            .table("restaurants")
            .delete()
            .eq("id", int(restaurant_id))
            .execute()
        )

        return bool(response_restaurant.data)
    
    # ===== Item deletion =====
    # Deletes one menu item and returns False if nothing was deleted.
    def delete_item(SUPABASE_CLIENT_SERVICE, item_id):
        response_items = (
             SUPABASE_CLIENT_SERVICE
            .table("menu_items")
            .delete()
            .eq("id", int(item_id))
            .execute()
        )
        
        if len(response_items.data) == 0:
            return False
        
        return True