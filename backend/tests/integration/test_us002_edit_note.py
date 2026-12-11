"""Integration tests for US-002: Edit an existing note."""

from app import create_app

client = create_app().test_client()


def test_tc019_health_check_confirms_the_backend_service_is_available() -> None:
    """No note or edit data endpoints exist on the server (per NFR-001); the
    actual edit-and-persist behaviour of AC-004 is proven end-to-end in case
    C2, not through this API call. This only confirms the service is healthy.
    """
    response = client.get("/health")

    assert response.status_code == 200
    assert response.get_json() == {"status": "ok"}
