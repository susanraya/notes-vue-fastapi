# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Notes SPA (static hosting) | Amazon S3 + CloudFront | Vue 3 built static assets | CDN edge-cached, serverless | dev |
| App & Docs Backend | AWS App Runner (container) | FastAPI 0.115 on Python 3.12 / Uvicorn | 1 instance, scale-to-low for dev | dev |
| Application Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | single db.t-class instance, dev | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
_Not deployed yet._
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Notes_SPA__static_hosting_["Notes SPA (static hosting)<br/>Amazon S3 + CloudFront"]
  n_App___Docs_Backend["App & Docs Backend<br/>AWS App Runner (container)"]
  n_Application_Database["Application Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Notes_SPA__static_hosting_ -->|"HTTPS"| n_App___Docs_Backend
  n_App___Docs_Backend -->|"TCP/TLS (PostgreSQL)"| n_Application_Database
```
<!-- sdlc:auto:end topology -->
