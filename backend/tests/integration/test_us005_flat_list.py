"""US-005: See all notes in one flat list.

Neither AC has a dedicated notes-listing or notes-retrieval endpoint in this
architecture. The Notes screen loads inside the app shell, which depends on
the backend being live (/health) and on the documentation content service
(/api/docs-content) for rendering content. These cases check those backend
dependencies; the flat-list layout and preview rendering themselves are
covered by the e2e cases for AC-009 and AC-010.
"""

from fastapi.testclient import TestClient


def test_tc008_backend_is_live(client: TestClient) -> None:
    """GET /health must answer before the Notes screen can load the flat list."""
    response = client.get("/health")

    assert response.status_code == 200


def test_tc011_docs_content_is_reachable(client: TestClient) -> None:
    """GET /api/docs-content must succeed before note title/preview can render."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200
    assert response.text
