<!-- sdlc:auto:start adr -->
# ADR-0001: Use Vue 3 for Frontend

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Vue 3
- React
- Svelte

## Decision Outcome

Chosen option: Vue 3, because Hosts the entire app: responsive flat list, editor, live search and IndexedDB persistence, delivered as a static SPA on S3/CloudFront reading VITE_API_BASE_URL at deploy time.

## Consequences

As a client-only data owner, correctness of local persistence and search lives in the SPA, so client state handling (Pinia store) must be solid; no server fallback exists for data.
<!-- sdlc:auto:end adr -->