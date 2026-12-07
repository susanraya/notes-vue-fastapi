<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Express
- Spring Boot

## Decision Outcome

Chosen option: FastAPI 0.115, because Serves the app shell / help documentation and a health endpoint; deliberately exposes no notes API because AC-017 forbids server-side notes storage.

## Consequences

In this release the backend is thin; much of FastAPI's data/API strength is unused given the local-only requirement.
<!-- sdlc:auto:end adr -->