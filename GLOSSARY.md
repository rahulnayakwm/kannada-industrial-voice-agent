# Kannada Industrial Voice Agent Glossary

This glossary records the shared vocabulary for the realtime voice and
retrieval architecture.

## Realtime

**Live session**:
A stateful conversation between the client and Gemini over a WebSocket. Audio,
model output, interruptions, and tool calls are messages within the same
session.

**Function call**:
A structured request from the Live model asking the application to perform an
operation, such as searching machine knowledge.

**Function response**:
The application's structured result for a function call, returned to the Live
session so the model can continue its response.

## Retrieval

**Manual**:
The approved operating and troubleshooting guidance for a machine. When it
conflicts with historical experience, the manual is authoritative.

**Ticket report**:
A historical record of a machine symptom, investigation, or resolution. It is
supplementary evidence, not an approved procedure.

**Machine context**:
The machine model and relevant component, error, or event details that frame a
worker's question.

**Support escalation**:
The handoff to a floor manager or company support when evidence is missing,
conflicting, or unsafe to apply.

**RAG (retrieval-augmented generation)**:
A pattern where relevant evidence is retrieved from a knowledge source and
provided to a model before it generates an answer.

**File Search bridge**:
The application-side adapter that receives a Live function call, invokes File
Search through a separate non-Live request, and returns the retrieved evidence
as a function response.

**Metadata filter**:
A structured constraint such as machine model, component, error code, or event
date that narrows retrieval before or alongside semantic search.

**Evidence**:
A traceable passage or ticket result that supports an agent's answer, including
the context needed to apply it safely.

**Grounded answer**:
An answer generated from retrieved evidence rather than unsupported model memory.

**Retrieval interface**:
The small contract through which the Live session requests machine evidence,
without knowing whether the implementation uses File Search, embeddings, or
another index.

**Evidence status**:
An explicit retrieval outcome such as `found`, `no_match`, or `ambiguous` that
lets the agent choose between answering, clarifying, and escalating.
