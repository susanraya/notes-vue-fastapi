"""Integration tests for US-007: See an empty-list state.

AC-013 is satisfied on the frontend by the local notes store showing an
empty-state invitation when there are no saved notes. The only backend
behaviour this story depends on is that the app shell's health check
succeeds so the Notes screen is allowed to render at all.
"""

from fastapi.testclient import TestClient


def test_tc029_app_shell_backend_is_healthy_so_notes_screen_can_load(
    client: TestClient,
) -> None:
    """TC-029: the health endpoint responds successfully, confirming the app
    shell backend is live before the Notes screen (and its empty state) loads."""
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
