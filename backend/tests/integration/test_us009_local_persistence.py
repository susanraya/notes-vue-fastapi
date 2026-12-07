"""US-009: Persist notes locally in the browser.

The backend app shell exposes no endpoint to read or write note data: notes
are kept only in the local browser store on the user's device (AC-017,
AC-018). These tests prove that absence by checking the backend's declared
endpoints against the reachable app shell, rather than by exercising any note
storage the backend does not have.
"""

from fastapi.testclient import TestClient


def test_tc016_no_endpoint_to_store_or_retrieve_notes(client: TestClient) -> None:
    """The backend has no endpoint for fetching or storing note data, so notes
    must persist only in the local browser store for them to survive closing
    and reopening the app (AC-017)."""
    response = client.get("/health")

    assert response.status_code == 200

    paths = client.get("/openapi.json").json()["paths"]
    note_related = [path for path in paths if "note" in path.lower()]
    assert note_related == []


def test_tc020_no_endpoint_to_save_note_changes(client: TestClient) -> None:
    """The backend has no endpoint for creating, editing or deleting notes, so
    saving such a change must happen entirely in the local browser store
    without any network call (AC-018)."""
    response = client.get("/health")

    assert response.status_code == 200

    paths = client.get("/openapi.json").json()["paths"]
    note_related = [path for path in paths if "note" in path.lower()]
    assert note_related == []
