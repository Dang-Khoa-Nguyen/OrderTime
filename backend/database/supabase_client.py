from supabase import create_client, Client
from dotenv import load_dotenv
import os
from pathlib import Path

# Load environment variables from backend/.env, by absolute path so it works
# no matter which folder the server is started from.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


class SupabaseClient():
    # Cached clients so we don't rebuild them on every request.
    SUPABASE_CLIENT_SERVICE: Client | None = None

    @classmethod
    def get_supabase_service(cls) -> Client:
        """Service-role client for trusted backend-only work (bypasses RLS)."""
        if cls.SUPABASE_CLIENT_SERVICE is None:
            SUPABASE_URL = os.getenv("SUPABASE_URL")
            SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

            if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
                raise ValueError(
                    "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables"
                )

            cls.SUPABASE_CLIENT_SERVICE = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

        return cls.SUPABASE_CLIENT_SERVICE

    @staticmethod
    def get_supabase_anon() -> Client:
        """Public client using the anon key. Use for data that is safe for anyone
        to read (e.g. the global category list)."""
        SUPABASE_URL = os.getenv("SUPABASE_URL")
        SUPABASE_ANON_KEY = os.getenv("SUPABASE_PUBLIC_KEY")

        if not SUPABASE_URL or not SUPABASE_ANON_KEY:
            raise ValueError(
                "SUPABASE_URL and SUPABASE_PUBLIC_KEY must be set in environment variables"
            )

        return create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

    @staticmethod
    def get_supabase_authed(access_token: str) -> Client:
        """Client that acts *as the logged-in user*.

        We build an anon client and forward the user's access token to PostgREST.
        Every query then runs with that user's identity, so Row-Level Security
        policies (auth.uid()) automatically restrict rows to what the user owns.
        """
        client = SupabaseClient.get_supabase_anon()
        client.postgrest.auth(access_token)
        return client

    @staticmethod
    def get_user_id(access_token: str) -> str | None:
        """Validate the access token with Supabase Auth and return the user's id
        (the UUID from auth.users). Returns None if the token is missing/invalid."""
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
