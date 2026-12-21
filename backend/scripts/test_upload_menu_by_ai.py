# Manual check that reads a sample menu image with Gemini and saves the items.
# Uses the real services, so run it by hand only.
# Standard library imports
import os
import sys

# Make the backend folder importable when run as a script
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, project_root)

# Project imports
from database.supabase_function import SupabaseFunction
from database.supabase_client import SupabaseClient
from ai_analysist.gemini_service import GenAIService
from helpers.clean_ai_res import clean_json_from_ai

if __name__ == "__main__":
    SUPABASE_CLIENT_ANON = SupabaseClient.get_supabase_anon()
    image_url = "images/drink_menu.png"
    
    res = GenAIService.generate_image_to_json(image_url, 1)
    item = clean_json_from_ai(res)
    print(SupabaseFunction.upload_item(SUPABASE_CLIENT_ANON, item))