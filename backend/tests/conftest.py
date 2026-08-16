import os
import sys
import pytest
from fastapi.testclient import TestClient

# Ensure backend directory is in python import path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app.db.database import init_db
from app.main import app


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    """Ensure DB schema tables are created before running tests."""
    init_db()


@pytest.fixture
def client():
    """Provide a TestClient with full FastAPI lifespan context."""
    with TestClient(app) as test_client:
        yield test_client
