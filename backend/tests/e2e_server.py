"""The real backend for the browser tests, with login and database faked.
Run from the backend folder:  python -m tests.e2e_server
NEVER use this to serve real users: it accepts any token."""
# Server imports
import uvicorn

# App imports
from api.auth import AuthContext, require_auth
from main import app

# Test double imports
from tests.fakes import FakeSupabase, sample_data

db = FakeSupabase(*sample_data())
app.dependency_overrides[require_auth] = lambda: AuthContext(user_id="e2e-user", client=db)

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8100)
