from fastapi.testclient import TestClient

from app.main import create_app


class FakeTokenIssuer:
    def issue(self):
        return {
            "token": "ephemeral-live-token",
            "expires_at": "2026-11-24T13:42:08+05:30",
            "model": "gemini-2.5-flash-native-audio-preview-09-2025",
        }


def make_client(monkeypatch, session_token="browser-session-token"):
    monkeypatch.setenv("APP_SESSION_TOKEN", session_token)
    app = create_app(token_issuer=FakeTokenIssuer())
    return TestClient(app)


def test_authorized_request_returns_only_ephemeral_token_metadata(monkeypatch):
    client = make_client(monkeypatch)

    response = client.post(
        "/api/live/token",
        headers={"X-Session-Token": "browser-session-token"},
    )

    assert response.status_code == 200
    assert response.json() == {
        "token": "ephemeral-live-token",
        "expires_at": "2026-11-24T13:42:08+05:30",
        "model": "gemini-2.5-flash-native-audio-preview-09-2025",
    }


def test_missing_or_invalid_session_token_is_denied_without_a_live_token(
    monkeypatch,
):
    client = make_client(monkeypatch)

    missing_response = client.post("/api/live/token")
    invalid_response = client.post(
        "/api/live/token",
        headers={"X-Session-Token": "wrong-token"},
    )

    assert missing_response.status_code == 401
    assert invalid_response.status_code == 401
    assert "token" not in missing_response.json()
    assert "token" not in invalid_response.json()


def test_backend_credential_is_never_returned_to_the_browser(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "long-lived-backend-key")
    client = make_client(monkeypatch)

    response = client.post(
        "/api/live/token",
        headers={"X-Session-Token": "browser-session-token"},
    )

    assert response.status_code == 200
    assert "long-lived-backend-key" not in response.text
