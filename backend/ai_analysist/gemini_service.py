# Gemini service that reads a menu image and lists the items on it.
# Standard library imports
import base64
import os
import sys

# Make the backend folder importable when this file is used on its own
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, project_root)

# AI service imports
from google import genai
from google.genai import types

# Helper and settings imports
from helpers.category_types import CATEGORY_TYPES
from dotenv import load_dotenv


class GenAIService:
    # ===== Image preparation =====
    # Returns the menu image as base64 text, given raw bytes.
    # The other input types do not work yet, because FileStorage is never imported.
    @staticmethod
    def encode_image(file):
        # Case 1: raw bytes (FastAPI UploadFile already read)
        if isinstance(file, bytes):
            return base64.b64encode(file).decode()

        # Case 2: Flask FileStorage
        elif isinstance(file, FileStorage):
            return base64.b64encode(file.read()).decode()

        # Case 3: file path string
        elif isinstance(file, str):
            with open(file, "rb") as f:
                return base64.b64encode(f.read()).decode()

        else:
            raise ValueError("Unsupported image type")
    
    # ===== AI request =====
    # Sends the menu image to Gemini and asks for its items as JSON.
    # Returns the raw response; clean_json_from_ai parses it.
    @staticmethod
    def generate_image_to_json(file, restaurant_id):
        load_dotenv()

        client = genai.Client(api_key=os.getenv("NEXT_GEMINI_API_KEY"))

        model = "gemini-3-flash-preview"
        
        base64_image = GenAIService.encode_image(file)
        prompt = (
            """
            You have a task to extract menu items. You must only extract exact items in the given image with name, category, price.
            You must not add any extra items that are not in the given image.
            You must return ONLY valid JSON. Format:
            [{"name": string, "category_type": string, "price": number, "restaurant_id": restaurant_id}].
            No explanation text.
            if the name of an item is upcase, you should write it as lowcase.
            """
            f"category_type must be exactly one of: {', '.join(CATEGORY_TYPES)}. "
            f"This is a restaurant_id:{restaurant_id}. Please add it to the JSON."
        )
        
        res = client.models.generate_content(
            model=model,
            contents=[
                types.Part.from_bytes(
                data=base64_image,
                mime_type="image/png"
            ),
            f"{prompt}"],
            config=types.GenerateContentConfig(
                response_mime_type="application/json", 
                temperature=0.1
            )   
        )

        return res