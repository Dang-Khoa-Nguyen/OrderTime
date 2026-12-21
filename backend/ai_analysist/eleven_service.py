# ElevenLabs text-to-speech service. The app currently uses the browser's voice instead.
# Standard library imports
import base64
import os

# Voice service imports
from elevenlabs.client import ElevenLabs
from elevenlabs import VoiceSettings

# Environment settings imports
from dotenv import load_dotenv

class ElevenService:
    load_dotenv()
    
    # ===== Text to speech =====
    # Turns the order text into ElevenLabs audio and returns it as a base64 string.
    # tone sets similarity_boost and speed sets the speaking rate.
    def generate_voice(user_text, speed, tone):    
        # Get the API KEY from Eleven labs
        client = ElevenLabs(api_key=os.getenv("ELEVEN_LABS_API_KEY"))
        audio = client.text_to_speech.convert(
            voice_id="ieVlOqXMeMVyCmIEzKAd",
            text=user_text['text'],
            model_id="eleven_multilingual_v2",
            voice_settings=VoiceSettings(
                stability=0.5,
                similarity_boost=tone,
                speed=speed, 
            )
        )
        
        # Convert stream → bytes
        audio_bytes = b"".join(audio)

        # Encode to base64
        audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")
        
        return audio_base64