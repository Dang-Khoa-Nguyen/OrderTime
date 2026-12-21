# Builds the Supabase clients the backend uses and validates login tokens.
# Standard library imports
import os
from pathlib import Path

# Third-party imports: database and environment settings
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables from backend/.env, by absolute path so it works
# no matter which folder the server is started from.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


class SupabaseClient():
    # Cached clients so we don't rebuild them on every request.
    SUPABASE_CLIENT_SERVICE: Client | None = None

    # ===== Client factories =====
    # Returns a cached service-role client, which bypasses Row-Level Security.
    # Only for trusted backend-only work.
    @classmethod
    def get_supabase_service(cls) -> Client:
        if cls.SUPABASE_CLIENT_SERVICE is None:
            SUPABASE_URL = os.getenv("SUPABASE_URL")
            SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

            if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
                raise ValueError(
                    "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables"
                )

            cls.SUPABASE_CLIENT_SERVICE = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

        return cls.SUPABASE_CLIENT_SERVICE

    # Returns a public client that uses the anon key.
    # It has no user identity, so it only sees what an unauthenticated visitor may see.
    @staticmethod
    def get_supabase_anon() -> Client:
        SUPABASE_URL = os.getenv("SUPABASE_URL")
        SUPABASE_ANON_KEY = os.getenv("SUPABASE_PUBLIC_KEY")

        if not SUPABASE_URL or not SUPABASE_ANON_KEY:
            raise ValueError(
                "SUPABASE_URL and SUPABASE_PUBLIC_KEY must be set in environment variables"
            )

        return create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

    # Returns a client that acts as the logged-in user by forwarding their access token.
    # Row-Level Security then limits every query to what that user may access.
    @staticmethod
    def get_supabase_authed(access_token: str) -> Client:
        client = SupabaseClient.get_supabase_anon()
        client.postgrest.auth(access_token)
        return client

    # ===== Token checks =====
    # Asks Supabase Auth to validate an access token.
    # Returns the user's id, or None if the token is missing or invalid.
    @staticmethod
    def get_user_id(access_token: str) -> str | None:
        if not access_token:
            return None
        try:
            client = SupabaseClient.get_supabase_anon()
            response = client.auth.get_user(access_token)
            if response and response.user:
                return response.user.id
        except Exception as e:
            print(f"get_user_id failed: {e}")
        return None
