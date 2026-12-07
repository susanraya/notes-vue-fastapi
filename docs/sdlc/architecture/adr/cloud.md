<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-07

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Azure
- GCP

## Decision Outcome

Chosen option: AWS, because Hosts the SPA (S3 + CloudFront), the FastAPI backend (App Runner) and PostgreSQL (RDS) as two distinct origins.

## Consequences

Multiple managed services for a very small app; could be collapsed further, but the approved stack and standard two-origin deployment are retained.
<!-- sdlc:auto:end adr -->