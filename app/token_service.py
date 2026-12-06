from __future__ import annotations

import datetime as dt
import os
from typing import Protocol

from google import genai
from google.genai import types


class TokenIssuer(Protocol):
    def issue(self) -> dict[str, str]:
        ...


class GeminiTokenIssuer:
    def __init__(
        self,
        api_key: str,
        model: str,
        client: genai.Client | None = None,
    ) -> None:
        self._client = client or genai.Client(api_key=api_key)
        self._model = model

    def issue(self) -> dict[str, str]:
        expires_at = dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=30)
        token = self._client.auth_tokens.create(
            config=types.CreateAuthTokenConfig(
                expire_time=expires_at,
                new_session_expire_time=dt.datetime.now(dt.timezone.utc)
                + dt.timedelta(minutes=1),
                uses=1,
                live_connect_constraints=types.LiveConnectConstraints(
                    model=self._model,
                ),
            )
        )
        if not token.name:
            raise RuntimeError("Gemini did not return an ephemeral token")
        return {
            "token": token.name,
            "expires_at": expires_at.isoformat(),
            "model": self._model,
        }


def build_token_issuer() -> GeminiTokenIssuer:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    return GeminiTokenIssuer(
        api_key=api_key,
        model=os.environ.get(
            "GEMINI_LIVE_MODEL",
            "gemini-2.5-flash-native-audio-preview-09-2025",
        ),
    )
