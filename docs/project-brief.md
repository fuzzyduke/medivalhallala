# Project Brief: MediValhalla

## Project Overview
**What the project is:** A high-performance medical intelligence dashboard that aggregates data from clinical trials, FDA records, and medical literature.
**Who it is for:** Researchers and users looking for public medical data aggregation.
**Why it exists:** To provide a unified portal for searching across multiple authoritative medical databases (ClinicalTrials.gov, OpenFDA, PubMed) while integrating LLM diagnostic analysis.

## Current Implementation
- **Data Integrations:** Active integrations with ClinicalTrials.gov (API v2), OpenFDA (drug safety/labels), and PubMed (NCBI Entrez E-Utilities).
- **Agent Zero Diagnostic Chat (RAG):** LLM integration for parsing medical datasets.
- **Unified Global Search:** Autodetection of condition/drug inputs.

## Planned / Wishlist
- **Personal Medical Consultation:** Exploring features that allow users to input personal medical history or biometric data for tailored consultation. *(Note: This is strictly a future concept and requires heavy regulatory and safety guardrails.)*
- **EHR Integration:** Exploring future connections to Electronic Health Records.

## Functional Specs
- **Main User Flows:** User enters condition/drug -> Dashboard aggregates trials, FDA warnings, and PubMed articles -> User asks Agent Zero follow-up questions.
- **Core Modules:** Express.js Backend, Vanilla JS Frontend, Docker Deployment.
