"""US-003: View a note.

AC-006 is a frontend-only behavior (selecting a note in the list shows its full
plain-text content). No note-specific retrieval endpoint exists in this
architecture, so the only backend-testable surface for this story is the
documentation content endpoint, which is expected to describe that a note's
full plain text is stored and returned in full (not just a preview) when it is
opened.
"""

from fastapi.testclient import TestClient


def test_tc001_docs_content_describes_full_text_retrieval(client: TestClient) -> None:
    """GET /api/docs-content documents that opening a note shows its full text."""
    response = client.get("/api/docs-content")

    assert response.status_code == 200

    content = response.text.lower()
    # The docs must distinguish the full text shown on open from the preview
    # shown in the list, per AC-006.
    assert "preview" in content
    assert "full" in content or "complete" in content
    assert "text" in content
