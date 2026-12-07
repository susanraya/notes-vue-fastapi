# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK · approved · source: requirements:stack

Technology stack approved by the product owner for this project.

Backend: FastAPI 0.115. Frontend: Vue 3. Database: PostgreSQL 16. Cloud: AWS. The product owner specified these exactly and instructed that design/build must not substitute other technologies.

### REQ-SERVICES · approved · source: requirements:scope

Platform capabilities marked in scope for delivery: Authentication, Basic Project Structure, Dashboard, CRUD Screens, REST APIs, Database Integration, Basic Documentation.

Capabilities in scope per requirements: Authentication, Basic Project Structure, Dashboard, CRUD Screens, REST APIs, Database Integration, Basic Documentation. Conflict to flag: the functional requirements, NFR-005, NFR-007 and planning epics (EPIC-004, EPIC-005) state explicitly that the app has no login, no accounts, no authentication, no server-side storage and no REST API -- notes are stored only in the local browser store with the local store as the only data layer. This directly conflicts with 'Authentication', 'REST APIs' and 'Database Integration' being listed as in-scope capabilities here. Both versions are recorded for human review.

### REQ-SCOPE · approved · source: requirements:scope

Delivery scope is lightweight (requirements version 1); cross-device sync/cloud backup is explicitly excluded.

Delivery scope: lightweight. Requirements version: 1. Out of scope -- do not design or build: cross-device sync / cloud backup of notes. In-scope capabilities: Authentication, Basic Project Structure, Dashboard, CRUD Screens, REST APIs, Database Integration, Basic Documentation (see REQ-SERVICES for a noted conflict with the no-login/no-REST-API functional requirements).

### FR-WRITING · approved · source: requirements:Writing notes

Users can create, edit, view and delete plain-text notes.

- Create a new note: plain-text only, stored and shown exactly as typed; markdown/formatting characters kept literal; an empty note is not saved.
- Edit an existing note: open a saved note, change its text, updated text persists on reopen; editing makes it the most recently edited note.
- View a note's full text: select a note from the list to read its full content beyond the list preview.
- Delete a note: removes it from the list permanently; it does not reappear on reload.

### FR-LIST · approved · source: requirements:Notes list

Main screen shows all notes in one flat list, most-recently-edited first, with an empty state for first-time use.

- See all notes in one list: single flat list, no folders/tags/groupings; each note shows a title/first line and short preview.
- Most recently edited first: list order puts most recently edited note at top; editing a lower note moves it to the top.
- Empty list state: when no notes exist, a clear empty state invites the user to create their first note.

### FR-SEARCH · approved · source: requirements:Searching notes

Users can filter the notes list live by typing search text.

- Search notes by text: typing in a search field live-filters the list to matching notes.
- No matches: app indicates no results.
- Clearing the field restores the full list in most-recently-edited order.

### FR-STORAGE · approved · source: requirements:Saving your notes

Notes are saved locally in the browser on the user's device, with no network dependency, and the app communicates this storage model clearly.

- Save notes in the browser: notes persist in the local browser store, content and order preserved across close/reopen on the same device/browser; every create/edit/delete saves without needing a network connection.
- Explain where notes are stored: app makes clear notes live only in this browser/device, with no backup, export or cross-device sync, and that clearing browser data or switching device makes notes unavailable.

### FR-HELP · approved · source: requirements:Help & documentation

Short in-app documentation explains core usage and the local-only storage limitation.

- Help and usage documentation: explains how to create, edit, delete and search notes.
- States notes are stored only in this browser on this device, with no backup, export or sync, and that clearing browser data erases them.

### NFR-001 · approved · source: requirements:NFR-001

Performance: search must filter the notes list live as the user types.

When the user types in the search field, the notes list filters live to show only matching notes; clearing the field restores the full list.

### NFR-002 · approved · source: requirements:NFR-002

Availability: all core operations must work with no network connection.

Creating, viewing, editing, deleting and searching notes all work with no network connection, because every change is saved straight to the local browser store on the device.

### NFR-003 · approved · source: requirements:NFR-003

Privacy: notes must stay only on the user's own device with no server-side storage or sync.

Notes are kept only in the user's own browser on their own device, with no server-side storage and no cross-device sync, so notes are not sent anywhere or made available to anyone else.

### NFR-004 · approved · source: requirements:NFR-004

Compatibility: the app must remain usable on both desktop and mobile browsers.

The notes list, note editor and search remain usable and well laid out on both large desktop screens and small mobile touch screens, with the layout adapting responsively to screen size.

### NFR-005 · approved · source: requirements:NFR-005

Usability: the user must be able to start using the app immediately with no setup, login or payment.

The user can start capturing notes immediately with no login, account creation or authentication step, and is never asked for any payment, plan or billing.

### NFR-006 · approved · source: requirements:NFR-006

Availability (accepted risk): no backup or export means notes are lost if browser data is cleared or device/browser changes.

The app provides no backup, export or cross-device sync, so notes are lost if the browser data for the app is cleared or a different device/browser is used. This limitation is explicitly accepted and is to be made clear to the user.

### NFR-007 · approved · source: requirements:NFR-007

Security (accepted risk): no accounts or authentication means anyone with device access can read/change notes.

The app has no login, accounts or authentication of any kind, so anyone with access to the device and browser can read and change the notes; this is accepted because it is a single private user on their own device. Note: this accepted-risk requirement conflicts with 'Authentication' being listed as an in-scope capability (see REQ-SERVICES).
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-07

**Capabilities in scope:** Authentication, Basic Project Structure, Dashboard, CRUD Screens, REST APIs, Database Integration, Basic Documentation

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | — |
| cloud | AWS | — |
| database | PostgreSQL | — |
| frontend | Vue | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Note Creation and Editing

The user can create new plain-text notes and edit existing ones. Notes are plain text only — no rich-text/markdown formatting, checklists, tags or folders.

### US-001: Create a new note

**Priority:** critical

> As a user of the notes app, I want to create a new plain-text note, so that I can quickly capture a thought or piece of information.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the app with my notes list showing | I choose to create a new note and type some text | a new note is created containing exactly the text I typed and it appears in my notes list |
| AC-002 | I am creating a new note | I type formatting such as markdown symbols, asterisks or dashes | the characters are stored and shown as literal plain text, because notes are plain text only with no rich-text, markdown, checklists, tags or folders |
| AC-003 | I start a new note but leave it empty | I navigate away without typing any text | no empty note is saved to my list |

### US-002: Edit an existing note

**Priority:** critical

> As a user of the notes app, I want to open and change the text of a note I created earlier, so that I can keep my notes up to date.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have at least one saved note | I open that note and change its text | the updated text is saved and shown when I reopen the note |
| AC-005 | I have edited a note's text | the edit is saved | that note is treated as the most recently edited note for ordering purposes |

### US-003: View a note

**Priority:** high

> As a user of the notes app, I want to open a note and read its full text, so that I can see everything I wrote beyond the preview.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I have a saved note shown in the list | I select it | the full plain-text content of that note is displayed |

### US-004: Delete a note

**Priority:** high

> As a user of the notes app, I want to delete a note I no longer need, so that my list stays relevant and uncluttered.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I have a saved note | I delete it | the note is removed from my list and no longer appears anywhere in the app |
| AC-008 | I have deleted a note | the app is reloaded on the same device and browser | the deleted note does not reappear |

## EPIC-002: Notes List and Dashboard

The single flat list of all notes is the app's main screen (dashboard). Notes are shown most-recently-edited first, each with a title/first line and a short preview. This surfaces the open assumption that notes appear in one flat list ordered by most-recently-edited, with no tags or folders.

### US-005: See all notes in one flat list

**Priority:** critical

> As a user of the notes app, I want to see all my notes in a single flat list on the main screen, so that I have one place to browse everything I have written.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I have one or more saved notes | I open the app | all my notes are shown in a single flat list with no folders, tags or groupings |
| AC-010 | each note in the list | it is displayed | it shows a title/first line and a short preview of the note's text |

### US-006: Notes ordered most-recently-edited first

**Priority:** high

> As a user of the notes app, I want my notes ordered with the most recently edited at the top, so that the notes I am working with are easiest to reach.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I have several notes created or edited at different times | I view the list | the notes are ordered with the most recently edited first (open assumption: ordering is by most-recently-edited) |
| AC-012 | I edit a note that was lower in the list | the edit is saved | that note moves to the top of the list |

### US-007: See an empty-list state

**Priority:** low

> As a first-time user of the notes app, I want a clear screen when I have no notes yet, so that I understand how to start creating notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I have no saved notes | I open the app | an empty state is shown that invites me to create my first note |

## EPIC-003: Search Across Notes

The user can search across all notes by text. Search filters the list live as the user types. This surfaces the open assumption that search matches note text and filters the list as the user types.

### US-008: Search notes by text

**Priority:** high

> As a user of the notes app, I want to search across all my notes by typing text, so that I can quickly find a note without scrolling the whole list.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I have several notes with different content | I type text into the search field | the list filters live as I type to show only notes whose text matches what I typed |
| AC-015 | I have typed a search term that matches no notes | no note contains the term | the list shows no results and indicates nothing matched |
| AC-016 | I have an active search filter applied | I clear the search field | the full list of notes is shown again in most-recently-edited order |

## EPIC-004: Local Browser Storage and Data Persistence

All notes are stored locally in the user's browser on that one device (e.g. IndexedDB/localStorage). There is no server-side storage, no REST API and no cross-device sync. This epic surfaces the open assumptions that clearing browser data erases notes, that no backup/export is provided, and that the local browser store is the only data layer (so there is no server database or REST API).

### US-009: Persist notes locally in the browser

**Priority:** critical

> As a user of the notes app, I want my notes saved in my browser on this device, so that they are still there when I come back to the app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | I have created notes on this device and browser | I close and reopen the app on the same device and browser | my notes are still present with their content and order preserved (notes are stored locally in the browser, e.g. IndexedDB/localStorage; this is the only data store — there is no server-side storage or REST API) |
| AC-018 | I am using the app | I create, edit or delete a note | the change is saved to the local browser store without requiring any network connection |

### US-010: Understand that clearing browser data erases notes

**Priority:** medium

> As a user of the notes app, I want to understand that my notes live only in this browser on this device, so that I am not surprised if they disappear after clearing browser data or switching device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | notes are stored only in the local browser store | the browser data for the app is cleared, or a different device or browser is used | the notes are not available there, and the app makes this limitation clear to the user (open assumptions: no backup/export is provided and there is no cross-device sync) |

## EPIC-005: Responsive Web App and App Shell

The app is delivered as a responsive web app that works on desktop and mobile browsers, with no login and no user accounts. Surfaces the open assumptions that it is a responsive web app (not a native app), that it is free with no payments, and records that authentication does not apply because there are no accounts.

### US-011: Use the app on desktop and mobile browsers

**Priority:** high

> As a user of the notes app, I want the app to work and read well on both desktop and mobile browsers, so that I can use my notes wherever I am on whatever device I have to hand.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I open the app in a desktop browser | the main screen loads | the notes list, note editor and search are usable and laid out for a larger screen |
| AC-021 | I open the app in a mobile browser | the main screen loads | the layout adapts responsively so the list, editor and search remain usable on a small touch screen (open assumption: delivered as a responsive web app, not a native iOS/Android app) |

### US-012: Use the app with no login and free of charge

**Priority:** high

> As a single private user of the notes app, I want to use the app immediately without signing in or paying, so that I can capture notes with zero setup or cost.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | I open the app for the first time | the app loads | I can start using it straight away with no login, account creation or authentication step (there are no accounts, so authentication does not apply to this product) |
| AC-023 | I use any feature of the app | I create, edit, delete or search notes | no payment, plan selection or billing is ever requested (open assumption: the app is free with no payments or billing) |

## EPIC-006: Basic Documentation

Basic user-facing documentation so the single user understands how the app works and its key limitations.

### US-013: Read basic usage and limitation documentation

**Priority:** low

> As a user of the notes app, I want short documentation of how to use the app and its key limitations, so that I know how to create, find and manage notes and understand where my data lives.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | I want to understand the app | I open the app's help or documentation | it explains how to create, edit, delete and search notes |
| AC-025 | I read the documentation | I look for how my data is stored | it states that notes are stored only in this browser on this device, that there is no backup/export or cross-device sync, and that clearing browser data erases them |
<!-- sdlc:auto:end epics -->
