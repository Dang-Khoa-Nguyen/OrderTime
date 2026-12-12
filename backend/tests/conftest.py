import pytest
from fastapi.testclient import TestClient

from api.auth import AuthContext, require_auth
from main import app
from tests.fakes import FakeSupabase, sample_data

USER_ID = "00000000-0000-0000-0000-000000000001"


@pytest.fixture
def db():
    return FakeSupabase(*sample_data())


@pytest.fixture
def client(db):
    """API client that is 'logged in' as USER_ID and talks to the in-memory database."""
    app.dependency_overrides[require_auth] = lambda: AuthContext(user_id=USER_ID, client=db)
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def anonymous_client():
    """API client with the real login check in place."""
    app.dependency_overrides.clear()
    return TestClient(app)
