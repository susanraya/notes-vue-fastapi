"""Routes for API.

Endpoints the approved API spec declares without naming a component that owns them.

The API spec (docs/sdlc/architecture/api/openapi.yaml) describes
GET /api/docs-content as returning {"sections":[{"title":"...","body":"..."}]}.
This backend has no note-retrieval or note-listing endpoint: those stories
(US-003 "view a note", US-005 "flat list") are frontend-only behaviour. The
documentation content served here is the only backend-testable surface for
them, so it must actually describe, in plain words, that opening a note shows
its complete/full text (not just the short preview shown in the list).
"""

from fastapi import APIRouter

router = APIRouter(tags=["API"])

_DOCS_SECTIONS = [
    {
        "title": "Viewing a note",
        "body": (
            "Select a note in your list to open it. Opening a note displays its full, "
            "complete plain text, exactly as you wrote it, not just the short preview "
            "shown in the list."
        ),
    },
    {
        "title": "What the list shows",
        "body": (
            "Each note in the list shows a title (its first line) and a short preview of "
            "the note's text, so you can scan many notes at a glance. The preview is only "
            "an excerpt; selecting the note is what reveals its full text."
        ),
    },
    {
        "title": "Where your notes live",
        "body": (
            "Notes are plain text only. There is no formatting, no account and no sync: "
            "each note's full text is stored on this device and nowhere else."
        ),
    },
]


@router.get("/api/docs-content")
async def get_api_docs_content() -> dict:
    """Returns static help/usage and data-storage-limitation documentation content (US-013)."""
    return {"sections": _DOCS_SECTIONS}
