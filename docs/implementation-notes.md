# Implementation Notes

- **MEDICAL SAFETY DISCLAIMER:** This dashboard is an aggregation tool for informational purposes only. It is **NOT** a diagnostic tool and does **NOT** provide medical advice. Any UI changes or LLM prompts must explicitly reinforce this disclaimer.
- **Secrets:** API keys (OpenAI, etc.) must be injected via the host VPS (e.g., `/srv/secrets/medical.env`) and never committed.
- **Performance:** External API calls to NCBI and OpenFDA can be slow; ensure the frontend implements loading states and graceful error handling if those public APIs timeout.
