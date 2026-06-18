# MediValhalla - Medical & Scientific Portal

MediValhalla is a high-performance, containerized medical intelligence dashboard that aggregates real-time data from clinical trials, official FDA records, and medical literature.

It is hosted at the subdomain [medi.valhallala.com](https://medi.valhallala.com).

## 🚀 Features

- **Agent Zero Diagnostic Chat (RAG)**: Integrates an LLM-powered assistant (configured for Agent Zero API) to parse medical datasets and offer deep diagnostic analysis.
- **Clinical Trials Explorer**: Fetches active, recruiting, or completed clinical studies from ClinicalTrials.gov (API v2).
- **FDA Drug Safety Intelligence**: Queries OpenFDA for drug adverse events summaries and official drug labeling sheets.
- **PubMed Research Portal**: Conducts keyword searches across millions of indexed publications via NCBI Entrez E-Utilities.
- **Unified Global Search**: Autodetects condition and drug inputs to route queries dynamically.
- **Premium Interface**: Responsive dashboard styled with modern glassmorphism and subtle animations.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: Vanilla HTML5, CSS3 HSL colors and CSS variables, Modern JS (ES6)
- **Deployment**: Docker, docker-compose, Traefik reverse proxy

## ⚙️ Environment Variables

The application requires specific environment variables for AI functionality:
- `OPENAI_API_KEY`: API Key (Supports Agent Zero / LMStudio / OpenRouter).
- `OPENAI_BASE_URL`: (Optional) Custom endpoint.
- `OPENAI_MODEL`: (Optional) Specify the model to query.

## ⚙️ Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server (with environment variables):
   ```bash
   export OPENAI_API_KEY="your-key"
   npm start
   ```

3. Open your browser and navigate to `http://localhost:3000`.

## 📦 VPS Deployment Structure

This application is deployed on a Contabo VPS. The `docker-compose.yml` file is configured to expose port `8094` locally. 
A host Nginx reverse proxy handles SSL termination (via Cloudflare) and forwards traffic for `medi.valhallala.com` to the container on `127.0.0.1:8094`.

Secrets are injected dynamically into `/srv/secrets/medical.env` on the VPS to prevent API keys from leaking into the repository.

---

## 📚 DOX Methodology Documentation

This repository follows the DOX methodology to ensure that future plans and medical safety boundaries are preserved.

- [DOX Methodology](DOX.md)
- [Project Brief](docs/project-brief.md)
- [Current State](docs/current-state.md)
- [Roadmap](docs/roadmap.md)
- [Architecture](docs/architecture.md)
- [Implementation Notes](docs/implementation-notes.md)
