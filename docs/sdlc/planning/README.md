# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers creating new plain-text notes and editing existing ones.

Goal: users can create new plain-text notes and edit existing ones. Notes are plain text only -- no rich-text/markdown formatting, checklists, tags or folders. Stories: US-001, US-002, US-003, US-004.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Covers the single flat notes list that serves as the app's main screen/dashboard.

Goal: the single flat list of all notes is the app's main screen (dashboard), shown most-recently-edited first, each entry with a title/first line and short preview. Surfaces the open assumption that notes appear in one flat list ordered by most-recently-edited, with no tags or folders. Stories: US-005, US-006, US-007.

**Related:** US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Covers live text search across all notes.

Goal: the user can search across all notes by text; search filters the list live as the user types. Surfaces the open assumption that search matches note text and filters the list as the user types. Story: US-008.

**Related:** US-008

### EPIC-004 · approved · source: planning:EPIC-004

Covers local-only browser storage and persistence of notes on one device.

Goal: all notes are stored locally in the user's browser on that one device (e.g. IndexedDB/localStorage); there is no server-side storage, no REST API and no cross-device sync. Surfaces open assumptions that clearing browser data erases notes, that no backup/export is provided, and that the local browser store is the only data layer. Stories: US-009, US-010.

**Related:** US-009, US-010

### EPIC-005 · approved · source: planning:EPIC-005

Covers delivery as a responsive web app usable on desktop and mobile with no login and no accounts.

Goal: the app is delivered as a responsive web app that works on desktop and mobile browsers, with no login and no user accounts. Surfaces open assumptions that it is a responsive web app (not native), that it is free with no payments, and records that authentication does not apply because there are no accounts. Stories: US-011, US-012.

**Related:** US-011, US-012

### EPIC-006 · approved · source: planning:EPIC-006

Covers basic user-facing documentation of app usage and data-storage limitations.

Goal: provide basic user-facing documentation so the single user understands how the app works and its key limitations. Story: US-013. Plan also lists two supporting tasks under this epic not reflected in related_ids (stories only): US-013-T1 (Implement docs-content endpoint, backend-agent) and US-013-T2 (Build help/documentation screen, frontend-agent).

**Related:** US-013

### SPRINT-1 · approved · source: planning:SPRINT-1

First sprint delivers the local-storage foundation plus core note CRUD and the flat notes-list dashboard.

Goal: Local-storage foundation plus core note CRUD and the flat notes-list dashboard. Capacity: 20 points. Planned items (points, role): US-001 Create a new note (3, frontend-agent), US-002 Edit an existing note (3, frontend-agent), US-003 View a note (2, frontend-agent), US-004 Delete a note (2, frontend-agent), US-005 See all notes in one flat list (5, frontend-agent), US-009 Persist notes locally in the browser (5, frontend-agent); EPIC-001, EPIC-002 and EPIC-004 are the parent epics for these stories (epics carry no points, role unassigned). Sprint item-to-sprint grouping is inferred from the sprint goal wording and matches capacity (sum = 20); the plan input did not provide an explicit per-sprint item list.

**Related:** US-001, US-002, US-003, US-004, US-005, US-009, EPIC-001, EPIC-002, EPIC-004

### SPRINT-2 · approved · source: planning:SPRINT-2

Second sprint delivers list ordering, empty state, live search, the responsive shell, no-login confirmation, data-loss messaging, and basic docs.

Goal: List ordering, empty state, live search, responsive shell, no-login confirmation, data-loss messaging and basic docs. Capacity: 20 points. Planned items (points, role): US-006 Notes ordered most-recently-edited first (2, frontend-agent), US-007 See an empty-list state (1, frontend-agent), US-008 Search notes by text (3, frontend-agent), US-010 Understand that clearing browser data erases notes (2, frontend-agent), US-011 Use the app on desktop and mobile browsers (5, frontend-agent), US-012 Use the app with no login and free of charge (1, frontend-agent), US-013 Read basic usage and limitation documentation (5, frontend-agent), plus tasks US-013-T1 Implement docs-content endpoint (backend-agent) and US-013-T2 Build help/documentation screen (frontend-agent), both unpointed; EPIC-002, EPIC-003, EPIC-004, EPIC-005 and EPIC-006 are parent epics (unassigned, no points). Sprint item-to-sprint grouping is inferred from the sprint goal wording (points sum to 19 of 20 capacity, excluding the two unpointed tasks); the plan input did not provide an explicit per-sprint item list.

**Related:** US-006, US-007, US-008, US-010, US-011, US-012, US-013, EPIC-002, EPIC-003, EPIC-004, EPIC-005, EPIC-006
<!-- sdlc:auto:end narrative -->
