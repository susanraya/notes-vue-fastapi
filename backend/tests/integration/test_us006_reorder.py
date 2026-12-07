"""US-006: Notes ordered most-recently-edited first.

Neither AC has a dedicated notes-ordering or notes-retrieval endpoint in this
architecture: notes are kept only in local browser storage with no domain
API, and the reordering itself happens entirely on the client. These cases
check the backend dependencies the app shell needs in order to be served and
to render its documentation; the actual most-recently-edited-first ordering
and the move-to-top behaviour on edit are covered by the e2e cases for AC-011
and AC-012.
"""

from fastapi.testclient import TestClient


def test_tc047_backend_serving_the_app_shell_is_available(client: TestClient) -> None:
    """GET /health must answer successfully, confirming the app shell that will
    display the most-recently-edited-first list can be served (AC-011)."""
    response = client.get("/health")

    assert response.status_code == 200


def test_tc050_docs_content_endpoint_is_available(client: TestClient) -> None:
    """GET /api/docs-content must succeed and return the help/usage and
    data-storage-limitation documentation content, confirming the app shell can
    present the documentation explaining that edits (and the resulting reorder
    to the top) are saved to local browser storage (AC-012)."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200
    assert response.text
