# Shared pytest fixtures: the fake database and logged-in or anonymous API clients.
# Test framework imports
import pytest
from fastapi.testclient import TestClient

# App imports
from api.auth import AuthContext, require_auth
from main import app

# Test double imports
from tests.fakes import FakeSupabase, sample_data

USER_ID = "00000000-0000-0000-0000-000000000001"


# ===== Fixtures =====
# A fresh in-memory database with the sample restaurant.
@pytest.fixture
def db():
    return FakeSupabase(*sample_data())


# API client that is logged in as USER_ID and talks to the in-memory database.
@pytest.fixture
def client(db):
    app.dependency_overrides[require_auth] = lambda: AuthContext(user_id=USER_ID, client=db)
    yield TestClient(app)
    app.dependency_overrides.clear()


# API client with the real login check in place.
@pytest.fixture
def anonymous_client():
    app.dependency_overrides.clear()
    return TestClient(app)
