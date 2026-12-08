from dataclasses import dataclass

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database.supabase_client import SupabaseClient

# Reads the "Authorization: Bearer <token>" header for us.
_bearer = HTTPBearer()


@dataclass
class AuthContext:
    """What every protected endpoint gets: the logged-in user's id plus a
    Supabase client that already acts as that user (so RLS applies)."""
    user_id: str
    client: object  # supabase Client authenticated as the user


def require_auth(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
) -> AuthContext:
    """FastAPI dependency. Rejects the request with 401 unless a valid Supabase
    access token is supplied, otherwise hands back the user id + authed client."""
    access_token = credentials.credentials
    user_id = SupabaseClient.get_user_id(access_token)

    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    client = SupabaseClient.get_supabase_authed(access_token)
    return AuthContext(user_id=user_id, client=client)
