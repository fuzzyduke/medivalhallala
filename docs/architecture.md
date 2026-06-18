# Architecture

## Frontend/Backend Structure
- **Backend:** Node.js with Express.js acting as a proxy layer to external APIs (OpenFDA, ClinicalTrials, NCBI, OpenAI/Agent Zero).
- **Frontend:** Vanilla HTML5, CSS3, and ES6 JavaScript. No heavy frontend frameworks to maximize performance.

## Deployment Model
- Containerized via Docker (`Dockerfile` + `docker-compose.yml`).
- Port mapped internally (8094) and exposed via Traefik reverse proxy to `medi.valhallala.com`.

## APIs/Integrations
- **ClinicalTrials.gov API v2:** For trial queries.
- **OpenFDA:** For adverse events and drug labeling.
- **NCBI E-Utilities:** For PubMed literature.
- **OpenAI Compatible API:** For the Agent Zero chat functionality.
