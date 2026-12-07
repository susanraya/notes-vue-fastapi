"""US-013: Read basic usage and limitation documentation.

GET /api/docs-content returns static help/usage and data-storage-limitation
documentation content. These cases check that the returned text explains how
to create, edit, delete and search notes (AC-024), and that it states notes
are stored only in this browser on this device, with no backup/export or
cross-device sync, and that clearing browser data erases them (AC-025).
"""

from fastapi.testclient import TestClient


def _combined_text(body: dict) -> str:
    sections = body.get("sections", [])
    assert sections, "expected docs-content to have at least one section"
    return " ".join(
        f"{section.get('title', '')} {section.get('body', '')}" for section in sections
    ).lower()


def test_tc031_docs_content_endpoint_returns_usage_instructions(client: TestClient) -> None:
    """GET /api/docs-content must succeed and its text must explain how to
    create, edit, delete and search notes (AC-024)."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200
    combined_text = _combined_text(response.json())

    assert "creat" in combined_text
    assert "edit" in combined_text
    assert "delet" in combined_text
    assert "search" in combined_text


def test_tc033_docs_content_states_local_only_storage_and_limitations(
    client: TestClient,
) -> None:
    """GET /api/docs-content must succeed and its text must state that notes
    are stored only in this browser on this device, that there is no
    backup/export or cross-device sync, and that clearing browser data
    erases them (AC-025)."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200
    combined_text = _combined_text(response.json())

    assert "browser" in combined_text
    assert "device" in combined_text
    assert any(word in combined_text for word in ("backup", "export"))
    assert "sync" in combined_text
    assert "clear" in combined_text
