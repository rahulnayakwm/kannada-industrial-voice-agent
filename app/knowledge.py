from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any, Protocol

from google import genai
from google.genai import types


@dataclass(frozen=True)
class Evidence:
    text: str
    source_name: str
    source_type: str
    location: str
    authority: str


@dataclass(frozen=True)
class SearchResult:
    status: str
    evidence: list[Evidence]


class KnowledgeAdapter(Protocol):
    def search(self, question: str, machine_context: dict[str, str]) -> SearchResult:
        ...


class FileSearchKnowledgeAdapter:
    def __init__(
        self,
        api_key: str,
        store_name: str,
        model: str = "gemini-2.5-flash",
        client: genai.Client | None = None,
    ) -> None:
        self._client = client or genai.Client(api_key=api_key)
        self._store_name = store_name
        self._model = model

    def search(
        self,
        question: str,
        machine_context: dict[str, str],
    ) -> SearchResult:
        context = ", ".join(
            f"{key}={value}" for key, value in machine_context.items() if value
        )
        prompt = (
            "Retrieve only evidence relevant to this industrial maintenance "
            "question. Return a concise answer grounded in the retrieved "
            "documents. Do not invent missing procedures.\n"
            f"Machine context: {context or 'not provided'}\n"
            f"Question: {question}"
        )
        response = self._client.models.generate_content(
            model=self._model,
            contents=prompt,
            config=types.GenerateContentConfig(
                tools=[
                    types.Tool(
                        file_search=types.FileSearch(
                            file_search_store_names=[self._store_name],
                            top_k=5,
                        )
                    )
                ]
            ),
        )
        evidence = _extract_evidence(response)
        return SearchResult(
            status="found" if evidence else "no_match",
            evidence=evidence,
        )


class FakeKnowledgeAdapter:
    def __init__(self, result: SearchResult) -> None:
        self.result = result

    def search(
        self,
        question: str,
        machine_context: dict[str, str],
    ) -> SearchResult:
        return self.result


def build_knowledge_adapter() -> FileSearchKnowledgeAdapter:
    api_key = os.environ.get("GEMINI_API_KEY")
    store_name = os.environ.get("FILE_SEARCH_STORE_ID")
    if not api_key or not store_name:
        raise RuntimeError(
            "GEMINI_API_KEY and FILE_SEARCH_STORE_ID must be configured"
        )
    return FileSearchKnowledgeAdapter(api_key=api_key, store_name=store_name)


def _extract_evidence(response: Any) -> list[Evidence]:
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return []
    metadata = getattr(candidates[0], "grounding_metadata", None)
    chunks = getattr(metadata, "grounding_chunks", None) or []
    evidence: list[Evidence] = []
    for chunk in chunks[:5]:
        context = getattr(chunk, "retrieved_context", None)
        if context is None:
            continue
        source_name = getattr(context, "title", None) or "File Search result"
        source_type = (
            "ticket_report"
            if "ticket" in source_name.lower() or "summary" in source_name.lower()
            else "manual"
        )
        evidence.append(
            Evidence(
                text=getattr(context, "text", None) or "",
                source_name=source_name,
                source_type=source_type,
                location=_location(context),
                authority=(
                    "historical" if source_type == "ticket_report"
                    else "authoritative"
                ),
            )
        )
    return [item for item in evidence if item.text]


def _location(context: Any) -> str:
    page_number = getattr(context, "page_number", None)
    uri = getattr(context, "uri", None)
    if page_number is not None:
        return f"page {page_number}"
    return uri or "retrieved passage"
