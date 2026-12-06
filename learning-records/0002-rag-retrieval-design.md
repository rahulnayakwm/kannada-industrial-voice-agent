# RAG retrieval design for output rejection

For the question “Output rejection has increased on the CG machine. What should
the operator check first?”, the user selected machine and component context,
debugging and sensitivity-adjustment procedures, and similar tickets as
evidence. They also chose a safe fallback: state that the corpus has no
reliable information and direct the worker to a floor manager or company
support.

## Implications

Future lessons can introduce retrieval evaluation and tool interfaces rather
than re-teaching the basic RAG pipeline. Avoid filtering on null values unless
the source system gives them meaning; event date should represent the relevant
machine event, not merely the query date.
