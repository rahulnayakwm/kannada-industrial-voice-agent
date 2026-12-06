# Retrieval tool interface

The user designed a `search_machine_knowledge` call for a CG-machine rejection
question, passing the question, machine, component, and event date, then
returning evidence text, section, page, confidence, and a `found` status. This
shows understanding that the Live model should receive a small retrieval
interface and traceable evidence rather than File Search implementation
details.

## Implications

Future implementation lessons can focus on validating the function-call schema,
retrieval results, and no-match behavior. Event dates must describe the
relevant maintenance or machine event, not default automatically to today.
