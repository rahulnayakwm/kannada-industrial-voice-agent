from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.knowledge import (
    Evidence,
    FileSearchKnowledgeAdapter,
    FakeKnowledgeAdapter,
    SearchResult,
    _extract_evidence,
)
from app.main import create_app


def test_file_search_grounding_is_normalized_to_traceable_evidence():
    response = SimpleNamespace(
        candidates=[
            SimpleNamespace(
                grounding_metadata=SimpleNamespace(
                    grounding_chunks=[
                        SimpleNamespace(
                            retrieved_context=SimpleNamespace(
                                text="Inspect the inlet filter before restarting.",
                                title="Machine Manual",
                                page_number=12,
                            )
                        )
                    ]
                )
            )
        ]
    )

    assert _extract_evidence(response) == [
        Evidence(
            text="Inspect the inlet filter before restarting.",
            source_name="Machine Manual",
            source_type="manual",
            location="page 12",
            authority="authoritative",
        )
    ]


def test_knowledge_endpoint_returns_fake_adapter_evidence(monkeypatch):
    monkeypatch.setenv("APP_SESSION_TOKEN", "session")
    adapter = FakeKnowledgeAdapter(
        SearchResult(
            status="found",
            evidence=[
                Evidence(
                    text="Check the guard switch.",
                    source_name="Monthly Ticket Summary",
                    source_type="ticket_report",
                    location="April 2026 summary",
                    authority="historical",
                )
            ],
        )
    )
    client = TestClient(create_app(knowledge_adapter=adapter))

    response = client.post(
        "/api/knowledge/search",
        headers={"X-Session-Token": "session"},
        json={"question": "Why did the machine stop?"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "found"
    assert response.json()["evidence"][0]["authority"] == "historical"


def test_file_search_adapter_uses_semantic_store_and_normalizes_results():
    class FakeModels:
        def generate_content(self, **kwargs):
            self.kwargs = kwargs
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        grounding_metadata=SimpleNamespace(
                            grounding_chunks=[
                                SimpleNamespace(
                                    retrieved_context=SimpleNamespace(
                                        text="Use the approved shutdown check.",
                                        title="Machine Manual",
                                        page_number=4,
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    client = SimpleNamespace(models=FakeModels())
    adapter = FileSearchKnowledgeAdapter(
        api_key="not-used-in-test",
        store_name="fileSearchStores/demo",
        client=client,
    )

    result = adapter.search("What should I inspect?", {"machine_model": "MX-1"})

    assert result.status == "found"
    assert result.evidence[0].source_name == "Machine Manual"
    tool = client.models.kwargs["config"].tools[0].file_search
    assert tool.file_search_store_names == ["fileSearchStores/demo"]
    assert "machine_model=MX-1" in client.models.kwargs["contents"]
