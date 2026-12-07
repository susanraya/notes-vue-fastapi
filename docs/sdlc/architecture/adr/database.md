<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Provisioned as the standard approved database for the environment via Amazon RDS; kept ready for non-notes needs.

## Consequences

Holds no note data this release (notes are browser-local per NFR-003), so it adds operational cost without storing user data until a server-backed feature is approved.
<!-- sdlc:auto:end adr -->