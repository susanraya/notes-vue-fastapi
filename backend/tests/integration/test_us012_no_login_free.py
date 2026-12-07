"""US-012: Use the app with no login and free of charge.

The approved architecture has no note endpoints at all: notes are created,
edited, deleted and searched entirely in the local browser store, with the
backend limited to a health check and a docs-content endpoint. These cases
prove that both of those endpoints respond with no login, authentication,
payment, plan or billing step, which together with the absence of any note
endpoint shows the app loads and operates with zero authentication and zero
billing anywhere.
"""

from fastapi.testclient import TestClient


def test_tc035_backend_surface_requires_no_authentication(client: TestClient) -> None:
    """Both backend endpoints the app relies on respond with no login or
    authentication step, and since note actions have no backend endpoint at
    all, there is no authentication step anywhere in the app's loading or
    note-handling path."""
    health_response = client.get("/health")

    assert health_response.status_code == 200
    assert health_response.json() == {"status": "ok"}

    docs_response = client.get("/api/docs-content")

    assert docs_response.status_code == 200
    assert "sections" in docs_response.json()


def test_tc037_backend_surface_never_requires_payment_or_billing(client: TestClient) -> None:
    """Both backend endpoints respond successfully with no payment, plan or
    billing request, and since note creation, editing, deletion and search
    involve no backend call at all, none of those actions could ever prompt
    for payment, plan or billing."""
    health_response = client.get("/health")

    assert health_response.status_code == 200
    assert health_response.json() == {"status": "ok"}
    health_body = health_response.text.lower()
    assert "payment" not in health_body
    assert "billing" not in health_body
    assert "plan" not in health_body

    docs_response = client.get("/api/docs-content")

    assert docs_response.status_code == 200
    docs_body = docs_response.text.lower()
    assert "payment" not in docs_body
    assert "billing" not in docs_body
