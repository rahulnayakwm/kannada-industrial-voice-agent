from __future__ import annotations

import hmac
import os
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.knowledge import KnowledgeAdapter, SearchResult, build_knowledge_adapter
from app.token_service import TokenIssuer, build_token_issuer


class LiveTokenResponse(BaseModel):
    token: str
    expires_at: str
    model: str


class KnowledgeSearchRequest(BaseModel):
    question: str
    machine_context: dict[str, str] = Field(default_factory=dict)


class EvidenceResponse(BaseModel):
    text: str
    source_name: str
    source_type: str
    location: str
    authority: str


class KnowledgeSearchResponse(BaseModel):
    status: str
    evidence: list[EvidenceResponse]


def create_app(
    token_issuer: TokenIssuer | None = None,
    knowledge_adapter: KnowledgeAdapter | None = None,
) -> FastAPI:
    app = FastAPI(title="Kannada Industrial Voice Agent")
    issuer = token_issuer
    adapter = knowledge_adapter
    static_index = Path(__file__).parent / "static" / "index.html"

    def require_session(
        session_token: Annotated[
            str | None, Header(alias="X-Session-Token")
        ] = None,
    ) -> None:
        expected = os.environ.get("APP_SESSION_TOKEN")
        if (
            not expected
            or not session_token
            or not hmac.compare_digest(session_token, expected)
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="A valid session token is required",
            )

    @app.get("/")
    def serve_index() -> FileResponse:
        return FileResponse(static_index)

    @app.post(
        "/api/live/token",
        response_model=LiveTokenResponse,
        dependencies=[Depends(require_session)],
    )
    def issue_live_token() -> LiveTokenResponse:
        nonlocal issuer
        if issuer is None:
            issuer = build_token_issuer()
        try:
            return LiveTokenResponse(**issuer.issue())
        except RuntimeError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Unable to issue a Live session token",
            ) from exc

    @app.post(
        "/api/knowledge/search",
        response_model=KnowledgeSearchResponse,
        dependencies=[Depends(require_session)],
    )
    def search_knowledge(
        request: KnowledgeSearchRequest,
    ) -> KnowledgeSearchResponse:
        nonlocal adapter
        if adapter is None:
            adapter = build_knowledge_adapter()
        try:
            result: SearchResult = adapter.search(
                request.question,
                request.machine_context,
            )
        except RuntimeError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Unable to search machine knowledge",
            ) from exc
        return KnowledgeSearchResponse(
            status=result.status,
            evidence=[
                EvidenceResponse(**item.__dict__) for item in result.evidence
            ],
        )

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
