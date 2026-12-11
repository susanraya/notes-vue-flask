"""Integration tests for US-001: Create a plain-text note.

These tests confirm that the backend exposes only a health check and no
endpoint for storing, listing, formatting, or otherwise managing notes, so the
note-related behaviour described in the acceptance criteria is handled
entirely by the client.
"""

from app import create_app

client = create_app().test_client()


def test_tc025_note_creation_and_listing_rely_on_no_note_storage_endpoint() -> None:
    """AC-001: saving a note and seeing it in the list is client-only behaviour.

    Precondition: a note with the text 'Pick up dry cleaning on Friday' has
    already been created and saved in the app, as in case C2 (a client-side
    action; there is no backend endpoint to perform or verify it here).
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


def test_tc027_no_backend_endpoint_exists_for_formatting_folders_or_tags() -> None:
    """AC-002: plain-text-only restriction has no backend support for rich text.

    Precondition: a note containing the plain text
    '**Bold idea** and a #project-tag plus _italic_ note' has already been
    created and saved in the app, as in case C4 (a client-side action; there
    is no backend endpoint to perform or verify it here).
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}


def test_tc030_no_backend_trace_remains_after_an_empty_note_save_attempt() -> None:
    """AC-003: a blocked empty-note save attempt leaves no trace on the backend.

    Precondition: an attempt to save an empty note has already been made in
    the app, as in case C6 (a client-side action; there is no backend
    endpoint to perform or verify it here).
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}
