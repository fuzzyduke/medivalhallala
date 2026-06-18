# Agent Guidelines (DOX)

Welcome to the MediValhalla repository.

Before making modifications:
1. Review `DOX.md` and the documents in `docs/` to understand the overarching infrastructure goals.
2. **MEDICAL SAFETY:** All Agent logic must strictly adhere to the rule that this app provides informational data, NOT medical advice.
3. The RAG architecture utilizes `OPENAI_API_KEY`, but the prompt system must never bypass the safety disclaimer.
4. Follow standard Node/Express structures. Keep the frontend vanilla HTML/JS unless instructed otherwise.
