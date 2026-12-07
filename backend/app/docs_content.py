"""Static content for GET /api/docs-content (US-013).

Plain, user-facing documentation describing how to create, edit, delete and
search notes (AC-024), and stating the data-storage limitation: notes live
only in this browser on this device, with no backup/export or cross-device
sync, and clearing browser data erases them (AC-025).

Kept as plain data (a list, not route logic) so the handler stays a thin
pass-through and this text can be reviewed/edited on its own.
"""

from app.schemas import DocsSection

DOCS_SECTIONS: list[DocsSection] = [
    DocsSection(
        title="Creating a note",
        body=(
            "Choose the option to start a new note and begin typing. The note is "
            "created as soon as you start writing; there is no separate save step."
        ),
    ),
    DocsSection(
        title="Editing a note",
        body=(
            "Open a note from your list and change its text. Your edits are kept as "
            "you type, so there is no explicit save button to press."
        ),
    ),
    DocsSection(
        title="Deleting a note",
        body=(
            "Open the note you no longer want, or select it from the list, and choose "
            "delete to remove it. Deleting a note removes it from your list."
        ),
    ),
    DocsSection(
        title="Searching notes",
        body=(
            "Type into the search field to filter your list of notes to the ones that "
            "match your search text. Clearing the search field restores the full list."
        ),
    ),
    DocsSection(
        title="Viewing a note",
        body=(
            "Select a note in your list to open it. Opening a note displays its full, "
            "complete plain text, exactly as you wrote it, not just the short preview "
            "shown in the list."
        ),
    ),
    DocsSection(
        title="What the list shows",
        body=(
            "Each note in the list shows a title (its first line) and a short preview of "
            "the note's text, so you can scan many notes at a glance. The preview is only "
            "an excerpt; selecting the note is what reveals its full text."
        ),
    ),
    DocsSection(
        title="Where your notes live",
        body=(
            "Notes are stored only in local storage in this browser on this device. "
            "There is no account, no backup or export, and no cross-device sync: a note "
            "you create here will not appear in another browser or on another device. "
            "Clearing this browser's data (its cache, storage or history) erases your "
            "notes, so there is no copy to recover them from."
        ),
    ),
]
