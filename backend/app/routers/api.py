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

from app.docs_content import DOCS_SECTIONS
from app.schemas import DocsContentResponse

router = APIRouter(tags=["API"])


@router.get("/api/docs-content", response_model=DocsContentResponse)
async def get_api_docs_content() -> DocsContentResponse:
    """Returns static help/usage and data-storage-limitation documentation content (US-013).

    Describes how to create, edit, delete and search notes (AC-024), and states
    that notes are stored only in this browser on this device, with no
    backup/export or cross-device sync, and that clearing browser data erases
    them (AC-025).
    """
    return DocsContentResponse(sections=DOCS_SECTIONS)
