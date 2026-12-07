"""US-010: Understand that clearing browser data erases notes.

Notes are kept only in local browser storage with no server-side storage and
no cross-device sync (AC-019). There is no notes-domain endpoint to exercise
here: this case checks the backend's static documentation endpoint, which
serves the help/usage text explaining this limitation to the user, and
confirms it never returns any note content.
"""

from fastapi.testclient import TestClient


def test_tc039_docs_content_returns_local_storage_limitation_text(client: TestClient) -> None:
    """GET /api/docs-content must succeed and its body must explain that notes
    are stored only in the local browser on the user's device, with no
    backup, export, or cross-device sync, and must contain no note data
    (AC-019)."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200
    body = response.json()

    sections = body.get("sections", [])
    assert sections, "expected docs-content to have at least one section"

    combined_text = " ".join(
        f"{section.get('title', '')} {section.get('body', '')}" for section in sections
    ).lower()

    assert "local" in combined_text
    assert "browser" in combined_text
    assert "device" in combined_text
    assert any(word in combined_text for word in ("backup", "export"))
    assert "sync" in combined_text

    for section in sections:
        assert "title" in section
        assert "body" in section
        assert set(section.keys()) == {"title", "body"}
