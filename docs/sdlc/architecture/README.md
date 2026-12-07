# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-SUMMARY · approved · source: architecture:summary

Approved architecture (v1) for a lightweight, single-user, offline-first notes app: Vue 3 SPA on AWS, FastAPI 0.115 backend, PostgreSQL 16 provisioned per standard stack.

Per the approved requirements, all notes live only in the user's browser (IndexedDB) on one device, with no server-side storage, no notes REST API, and no cross-device sync (AC-017, NFR-002, NFR-003). Every notes capability -- create, edit, view, delete, flat most-recently-edited list, and live client-side search -- is placed entirely in the Vue 3 SPA backed by IndexedDB. The FastAPI backend's role is reduced to serving the app shell/help documentation and a health check; PostgreSQL 16 is provisioned per the approved stack but, to honour AC-017, holds no note data. There is no login, accounts or payments (NFR-005, NFR-007).

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013

### ARCH-SPA · approved · source: architecture:component:spa

Notes Web App (SPA), built in Vue 3, is a responsive single-page app rendering the flat notes list, editor, live search, empty state, and help documentation.

Component type: SPA. Renders the flat notes list ordered most-recently-edited first, the note editor, live search, an empty state, and help documentation. Performs all create/edit/view/delete and search logic entirely client-side -- no server round-trip for notes operations.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012

### ARCH-LOCALSTORE · approved · source: architecture:component:local_store

Local Browser Store (IndexedDB) provides on-device persistence for all notes and their order, with no network call, enabling full offline operation.

Component type: local_store, technology: IndexedDB (browser). Every create/edit/delete is written here without any network call so the app works fully offline and data never leaves the device. This component is the sole persistence layer for notes, directly implementing the local-only data constraint in AC-017, NFR-002, and NFR-003.

**Related:** AC-017, NFR-002, NFR-003

### ARCH-API · approved · source: architecture:component:api

App & Docs Backend (FastAPI 0.115) serves the built SPA assets and static help/documentation content plus a health endpoint; it exposes no notes CRUD API.

Component type: api, technology: FastAPI 0.115. Intentionally exposes no notes CRUD API because notes are local-only per AC-017. Its only responsibilities are serving SPA static assets, static help/documentation content, and a health check.

**Related:** AC-017, US-013

### ARCH-DB · approved · source: architecture:component:db

Application Database (PostgreSQL 16) is provisioned as part of the standard approved environment but holds no note data in this release.

Component type: db, technology: PostgreSQL 16. Reserved for future non-notes needs; holds no note data in this release because notes are stored only in the browser (AC-017, NFR-003).

**Related:** AC-017, NFR-003

### ARCH-CRITPATH-1 · approved · source: architecture:critical_path:create_persist

Critical path for creating and persisting a note entirely on-device, with no network call.

User creates a plain-text note; text is stored and shown exactly as typed (markdown symbols kept literal). An empty note is not saved. The change is written to IndexedDB with no network call, keeping the note fully local to the device.

**Related:** ARCH-SPA, ARCH-LOCALSTORE

### ARCH-CRITPATH-2 · approved · source: architecture:critical_path:search_order

Critical path for live search and most-recently-edited ordering of the notes list.

As the user types, the in-memory list filters live to notes whose text matches the query. Clearing the search field restores the full list ordered most-recently-edited first. Editing a note moves it to the top of the list.

**Related:** ARCH-SPA, ARCH-LOCALSTORE

### ARCH-ENTITY-NOTE · approved · source: architecture:entity:note

The note entity defines the data shape persisted client-side in IndexedDB.

Fields: id, title, content, created_at, updated_at. This entity exists only within the browser's local store; it has no server-side or database representation (AC-017).

**Related:** AC-017

### ARCH-ENDPOINTS · approved · source: architecture:endpoints

The backend exposes exactly two endpoints: a health check and static docs content -- no notes-related endpoints.

GET /health -- liveness/readiness check for the backend serving the app shell. GET /api/docs-content -- returns static help/usage and data-storage-limitation documentation content (US-013). No notes CRUD endpoints are exposed, consistent with AC-017's local-only data requirement.

**Related:** US-013, AC-017

### ARCH-DEPLOY-SPA · approved · source: architecture:deployment_node:spa

The Notes SPA is deployed as static hosting on Amazon S3 + CloudFront.

Deployment node: Notes SPA (static hosting) using Amazon S3 + CloudFront to serve the Vue 3 built static assets.

**Related:** ARCH-SPA

### ARCH-DEPLOY-API · approved · source: architecture:deployment_node:api

The App & Docs Backend is deployed as a container on AWS App Runner.

Deployment node: App & Docs Backend on AWS App Runner (container), running FastAPI 0.115 on Python 3.12 / Uvicorn.

**Related:** ARCH-API

### ARCH-DEPLOY-DB · approved · source: architecture:deployment_node:db

The Application Database runs on Amazon RDS for PostgreSQL 16.

Deployment node: Application Database on Amazon RDS for PostgreSQL 16, PostgreSQL 16 engine.

**Related:** ARCH-DB

### ARCH-TECH-FRONTEND · approved · source: architecture:technology_decision:frontend

Vue 3 chosen as the frontend framework over React and Svelte alternatives.

Decision: Vue 3 hosts the entire app -- responsive flat list, editor, live search and IndexedDB persistence -- delivered as a static SPA on S3/CloudFront reading VITE_API_BASE_URL at deploy time. Alternatives considered: React, Svelte.

**Related:** ARCH-SPA

### ARCH-TECH-BACKEND · approved · source: architecture:technology_decision:backend

FastAPI 0.115 chosen as the backend framework over Express and Spring Boot alternatives.

Decision: FastAPI 0.115 serves the app shell/help documentation and a health endpoint; deliberately exposes no notes API because AC-017 forbids server-side notes storage. Alternatives considered: Express, Spring Boot.

**Related:** ARCH-API, AC-017

### ARCH-TECH-DB · approved · source: architecture:technology_decision:database

PostgreSQL 16 chosen as the standard approved database over MySQL and SQLite alternatives.

Decision: PostgreSQL 16 provisioned via Amazon RDS as the standard approved database for the environment; kept ready for non-notes needs. Alternatives considered: MySQL, SQLite.

**Related:** ARCH-DB, NFR-003

### ARCH-TECH-CLOUD · approved · source: architecture:technology_decision:cloud

AWS chosen as the cloud provider over Azure and GCP alternatives.

Decision: AWS hosts the SPA (S3 + CloudFront), the FastAPI backend (App Runner) and PostgreSQL (RDS) as two distinct origins. Alternatives considered: Azure, GCP.

**Related:** ARCH-DEPLOY-SPA, ARCH-DEPLOY-API, ARCH-DEPLOY-DB
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| spa | Notes Web App (SPA) | Vue 3 | Responsive single-page app that renders the flat notes list (most-recently-edited first), the note editor, live search, empty state and help documentation; performs all create/edit/view/delete and search logic client-side. | local_store, api |
| local_store | Local Browser Store | IndexedDB (browser) | On-device persistence of all notes and their order; every create/edit/delete is written here without any network call so the app works fully offline and data never leaves the device. | — |
| api | App & Docs Backend | FastAPI 0.115 | Serves the built SPA assets and static help/documentation content and exposes a health endpoint. Intentionally exposes no notes CRUD API, because notes are local-only (AC-017). | db |
| db | Application Database | PostgreSQL 16 | Approved relational database provisioned as part of the standard environment. Holds no note data in this release because notes are stored only in the browser (AC-017, NFR-003); reserved for future non-notes needs. | — |

```mermaid
graph TD
  c_spa["Notes Web App (SPA)"]
  c_local_store["Local Browser Store"]
  c_api["App & Docs Backend"]
  c_db["Application Database"]
  c_spa --> c_local_store
  c_spa --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Create and persist a note locally

User creates a plain-text note; text is stored and shown exactly as typed (markdown symbols kept literal), an empty note is not saved, and the change is written to IndexedDB with no network call.

- **Components:** spa, local_store
- **Modules:** views/NotesList.vue, views/NoteEditor.vue, stores/notes.ts, services/localStore.ts
- **Key functions:** createNote(text), saveNote(note), isBlank(text), putRecord(note)

```mermaid
sequenceDiagram
  participant U as User
  participant E as NoteEditor
  participant S as NotesStore
  participant L as IndexedDB
  U->>E: Type note text
  U->>E: Navigate away or save
  E->>E: isBlank check - skip save if empty
  E->>S: saveNote(text literal)
  S->>L: putRecord(id, text, updatedAt)
  L-->>S: ok
  S-->>E: note added to list top
```

### Live search and most-recently-edited ordering

As the user types, the in-memory list filters live to notes whose text matches; clearing the field restores the full list ordered most-recently-edited first; editing a note moves it to the top.

- **Components:** spa, local_store
- **Modules:** views/NotesList.vue, components/SearchBar.vue, stores/notes.ts, services/localStore.ts
- **Key functions:** loadAllNotes(), filterNotes(query), sortByUpdatedDesc(notes), clearSearch()

```mermaid
sequenceDiagram
  participant U as User
  participant SB as SearchBar
  participant S as NotesStore
  participant L as IndexedDB
  S->>L: loadAllNotes()
  L-->>S: all notes
  S->>S: sortByUpdatedDesc
  U->>SB: Type query
  SB->>S: filterNotes(query)
  S-->>SB: matches or no-results indicator
  U->>SB: Clear field
  SB->>S: clearSearch
  S-->>SB: full list in recent-first order
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Notes SPA (static hosting) | Amazon S3 + CloudFront | Vue 3 built static assets | CDN edge-cached, serverless | dev |
| App & Docs Backend | AWS App Runner (container) | FastAPI 0.115 on Python 3.12 / Uvicorn | 1 instance, scale-to-low for dev | dev |
| Application Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | single db.t-class instance, dev | dev |

| Source | Target | Protocol |
|---|---|---|
| Notes SPA (static hosting) | App & Docs Backend | HTTPS |
| App & Docs Backend | Application Database | TCP/TLS (PostgreSQL) |

```mermaid
graph LR
  n_Notes_SPA__static_hosting_["Notes SPA (static hosting)<br/>Amazon S3 + CloudFront"]
  n_App___Docs_Backend["App & Docs Backend<br/>AWS App Runner (container)"]
  n_Application_Database["Application Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Notes_SPA__static_hosting_ -->|"HTTPS"| n_App___Docs_Backend
  n_App___Docs_Backend -->|"TCP/TLS (PostgreSQL)"| n_Application_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Vue 3 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
