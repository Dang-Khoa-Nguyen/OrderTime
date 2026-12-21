# Manual check that sends a sample menu image to Gemini and prints the parsed items.
# Uses the real services, so run it by hand only.
# Standard library imports
import os
import sys
from pathlib import Path

# Make the backend folder importable when run as a script
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, project_root)

# Project imports
from ai_analysist.gemini_service import GenAIService
from helpers.clean_ai_res import clean_json_from_ai

if __name__ == "__main__":
    image_url = "images/drink_menu.png"
    
    res = GenAIService.generate_image_to_json(image_url,1)
    new_res = clean_json_from_ai(res)
    print(new_res)