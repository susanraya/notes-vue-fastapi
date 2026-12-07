# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Local-storage foundation plus core note CRUD and the flat notes-list dashboard

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Create a new note | 3 | frontend-agent | US-009 |
| US-002 | Story | Edit an existing note | 3 | frontend-agent | US-001, US-009 |
| US-003 | Story | View a note | 2 | frontend-agent | US-001 |
| US-004 | Story | Delete a note | 2 | frontend-agent | US-001, US-009 |
| US-005 | Story | See all notes in one flat list | 5 | frontend-agent | US-001, US-009 |
| US-009 | Story | Persist notes locally in the browser | 5 | frontend-agent | — |

## Sprint 2: Sprint 2

List ordering, empty state, live search, responsive shell, no-login confirmation, data-loss messaging and basic docs

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-006 | Story | Notes ordered most-recently-edited first | 2 | frontend-agent | US-005, US-002 |
| US-007 | Story | See an empty-list state | 1 | frontend-agent | US-005 |
| US-008 | Story | Search notes by text | 3 | frontend-agent | US-005 |
| US-010 | Story | Understand that clearing browser data erases notes | 2 | frontend-agent | US-009 |
| US-011 | Story | Use the app on desktop and mobile browsers | 5 | frontend-agent | US-005, US-008 |
| US-012 | Story | Use the app with no login and free of charge | 1 | frontend-agent | — |
| US-013 | Story | Read basic usage and limitation documentation | 5 | frontend-agent | — |
| ↳ US-013-T1 | Task | Implement docs-content endpoint | — | backend-agent | — |
| ↳ US-013-T2 | Task | Build help/documentation screen | — | frontend-agent | — |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
