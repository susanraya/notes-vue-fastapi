"""Unit tests for the static docs-content payload (US-013)."""

from app.docs_content import DOCS_SECTIONS
from app.schemas import DocsSection


def _combined_text() -> str:
    return " ".join(f"{s.title} {s.body}" for s in DOCS_SECTIONS).lower()


def test_ac024_sections_are_docs_section_instances() -> None:
    assert len(DOCS_SECTIONS) > 0
    assert all(isinstance(section, DocsSection) for section in DOCS_SECTIONS)


def test_ac024_explains_creating_a_note() -> None:
    text = _combined_text()
    assert "new note" in text or "creating a note" in text


def test_ac024_explains_editing_a_note() -> None:
    text = _combined_text()
    assert "edit" in text


def test_ac024_explains_deleting_a_note() -> None:
    text = _combined_text()
    assert "delete" in text


def test_ac024_explains_searching_notes() -> None:
    text = _combined_text()
    assert "search" in text


def test_ac025_states_local_browser_and_device_only() -> None:
    text = _combined_text()
    assert "browser" in text
    assert "device" in text


def test_ac025_states_no_backup_export_or_sync() -> None:
    text = _combined_text()
    assert any(word in text for word in ("backup", "export"))
    assert "sync" in text


def test_ac025_states_clearing_browser_data_erases_notes() -> None:
    text = _combined_text()
    assert "clearing" in text
    assert "erase" in text
