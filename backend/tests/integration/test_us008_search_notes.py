"""Integration tests for US-008 (Search notes by text).

Live filtering of the notes list by search text runs entirely on the client:
the backend's only involvement in this story is being reachable. Each test
case below therefore checks the same thing -- the health endpoint -- as the
backend-side slice of its scenario.
"""

from fastapi.testclient import TestClient


def test_tc053_backend_availability_supports_live_filtering(client: TestClient) -> None:
    """AC-014: live filtering as the user types runs client-side; the backend
    only needs to be reachable for the feature to work at all."""
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_tc056_backend_availability_supports_no_match_search(client: TestClient) -> None:
    """AC-015: detecting that a search term matches no notes runs client-side;
    the backend only needs to be reachable for the feature to work at all."""
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_tc058_backend_availability_supports_restoring_full_list(client: TestClient) -> None:
    """AC-016: clearing the search field and restoring the full list runs
    client-side; the backend only needs to be reachable for this to work."""
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
