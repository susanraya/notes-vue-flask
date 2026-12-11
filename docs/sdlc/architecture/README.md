# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Overall architecture for a single-user, single-device personal notes app with no login and no server-side note storage.

Approved v1 design: all note data (create, view, edit, delete, search, most-recently-edited ordering) lives entirely in the browser via IndexedDB/localStorage. No accounts, no login, no server persistence. Adopts the approved stack exactly: Vue 3 SPA (full product logic), Flask 3.0 API (health endpoint only, per NFR-001 notes never leave the device), and PostgreSQL 16 (present per stack, stays effectively empty). Hosted cheaply on AWS with the SPA and API served from two separate origins.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010

### ARCH-002 · approved · source: architecture:component:spa

Vue 3 single-page app implements the entire product end to end, with no data ever leaving the device.

Component: Notes SPA (Vue 3). Implements create/edit/delete/view notes, a flat list ordered most-recently-edited first, text search, responsive desktop/mobile layout, an in-app storage explanation, and all local persistence. No data is ever sent to a server.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010

### ARCH-003 · approved · source: architecture:component:api

Flask 3.0 API is intentionally minimal, exposing only a health/readiness endpoint since notes never reach the server.

Component: Flask API (Flask 3.0). Because notes are stored only in the browser and never sent to a server (NFR-001), it exposes no note endpoints -- only a health/readiness check for the deployment. Served from its own origin, separate from the SPA.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010

### ARCH-004 · approved · source: architecture:component:db

PostgreSQL 16 is provisioned per the approved stack but holds no product data in this scope.

Component: PostgreSQL (PostgreSQL 16) instance provided per the approved stack. Holds no product data in this scope since notes live on-device, and stays effectively empty. Exists so backup/sync could be added later without a stack change.

### ARCH-005 · approved · source: architecture:critical_path:create_note

Describes the flow for creating and locally persisting a new note.

User starts a new note, types plain text, and saves. Empty notes are rejected. The note is written to the browser store with a created/updated timestamp, then appears at the top of the flat list.

**Related:** US-001, US-003, US-007

### ARCH-006 · approved · source: architecture:critical_path:edit_note

Describes the flow for editing an existing note and reordering the list by recency.

User opens an existing note, changes the text, and saves. The updated text is stored and the note moves to the top as most recently edited.

**Related:** US-002, AC-005, AC-008

### ARCH-007 · approved · source: architecture:critical_path:search

Describes the search/filter flow over the local flat list of notes.

User types a search term and the flat list filters to notes whose text contains it. No match shows a clear message; clearing the search restores the full ordered list.

**Related:** US-006

### ARCH-008 · approved · source: architecture:critical_path:delete_note

Describes the confirmed deletion flow for removing a note from local storage.

User chooses delete, confirms, and the note is removed from local storage and from the list.

**Related:** US-005, AC-010, AC-011

### ARCH-009 · approved · source: architecture:endpoint:/health

The only server endpoint is a liveness/readiness health check; no note data ever transits the server.

GET /health -- Liveness/readiness probe for the deployment. Returns service status only; no note data is ever stored or returned by the server, per NFR-001.

### ARCH-010 · approved · source: architecture:deployment_nodes

Deployment topology splits static SPA hosting, a minimal API service, and an idle managed database across AWS.

Nodes: (1) SPA Static Hosting -- Amazon S3 + CloudFront serving the static Vue 3 build (HTML/CSS/JS). (2) Flask API -- AWS App Runner running Python 3.12 / Flask 3.0 behind gunicorn. (3) PostgreSQL -- Amazon RDS for PostgreSQL, version 16.

### ARCH-011 · approved · source: architecture:tech_decision:frontend

Vue 3 chosen for the frontend since it carries the entire product (data, logic, UI).

Decision: Vue 3 (alternatives considered: React, Svelte). The entire product lives in the SPA: it manages all notes, local persistence, search, and the responsive layout. Vue 3's reactivity and component model fit the list/editor/search UI and the browser-only storage model well.

### ARCH-012 · approved · source: architecture:tech_decision:backend

Flask 3.0 chosen as a minimal, low-cost backend limited to a health endpoint.

Decision: Flask 3.0 (alternatives considered: FastAPI, Django). Provided by the approved stack. In this design it only serves a health endpoint, since notes are never sent to a server (NFR-001); Flask 3.0 is a minimal, cheap fit for that role.

### ARCH-013 · approved · source: architecture:tech_decision:database

PostgreSQL 16 chosen per the approved stack even though it holds no data in this scope.

Decision: PostgreSQL 16 (no alternatives needed for this scope). Provided by the approved stack. Notes persist only in the browser, so the database holds no data in this scope; it is provisioned so later backup/sync could be added without a stack change.

### ARCH-014 · approved · source: architecture:tech_decision:cloud

AWS chosen per the approved stack to host the SPA, API, and database cheaply.

Decision: AWS (alternatives considered: Azure, GCP). Provided by the approved stack. Hosts the static Vue 3 build cheaply on S3/CloudFront plus a tiny Flask service and an idle RDS instance.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| spa | Notes SPA | Vue 3 | Vue 3 single-page app that implements the entire product: create/edit/delete/view notes, flat list ordered most-recently-edited first, text search, responsive desktop/mobile layout, the in-app storage explanation, and all local persistence. No data is ever sent to a server. | api |
| api | Flask API | Flask 3.0 | Minimal Flask 3.0 service. Because notes are stored only in the browser and never sent to a server (NFR-001), it exposes no note endpoints -- only a health/readiness check for the deployment. Served from its own origin, separate from the SPA. | db |
| db | PostgreSQL | PostgreSQL 16 | PostgreSQL 16 instance provided per the approved stack. It holds no product data in this scope (notes live on-device) and stays effectively empty; it exists so backup/sync could be added later without a stack change. | — |

```mermaid
graph TD
  c_spa["Notes SPA"]
  c_api["Flask API"]
  c_db["PostgreSQL"]
  c_spa --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Create and persist a note locally

User starts a new note, types plain text, and saves. Empty notes are rejected. The note is written to the browser store with a created/updated timestamp, then appears at the top of the flat list (US-001, US-003, US-007).

- **Components:** spa
- **Modules:** views/NoteEditor.vue, stores/notesStore.js, services/localNotesRepo.js
- **Key functions:** saveNote(text), validateNonEmpty(text), putNote(note), listNotesByUpdatedDesc()

```mermaid
sequenceDiagram
  participant User
  participant Editor as NoteEditor
  participant Store as NotesStore
  participant Repo as LocalNotesRepo
  User->>Editor: Type plain text and press Save
  Editor->>Editor: validateNonEmpty(text)
  Editor->>Store: saveNote(text)
  Store->>Repo: putNote(note with updatedAt now)
  Repo-->>Store: saved note id
  Store-->>Editor: updated list ordered most-recent-first
  Editor-->>User: Note shown at top of list
```

### Edit a note and reorder

User opens an existing note, changes the text, and saves. The updated text is stored and the note moves to the top as most recently edited (US-002, AC-005, AC-008).

- **Components:** spa
- **Modules:** views/NoteEditor.vue, stores/notesStore.js, services/localNotesRepo.js
- **Key functions:** openNote(id), updateNote(id, text), touchUpdatedAt(note), listNotesByUpdatedDesc()

```mermaid
sequenceDiagram
  participant User
  participant Editor as NoteEditor
  participant Store as NotesStore
  participant Repo as LocalNotesRepo
  User->>Editor: Open note and change text
  Editor->>Store: updateNote(id, text)
  Store->>Repo: putNote(note with new updatedAt)
  Repo-->>Store: ok
  Store-->>Editor: re-sorted list, edited note first
  Editor-->>User: Updated note at top
```

### Search and filter notes

User types a search term and the flat list filters to notes whose text contains it. No match shows a clear message, clearing the search restores the full ordered list (US-006).

- **Components:** spa
- **Modules:** views/NotesList.vue, stores/notesStore.js
- **Key functions:** setSearchTerm(term), filterNotes(term), clearSearch()

```mermaid
sequenceDiagram
  participant User
  participant List as NotesList
  participant Store as NotesStore
  User->>List: Type search term
  List->>Store: setSearchTerm(term)
  Store->>Store: filterNotes(term) over local notes
  Store-->>List: matching notes or empty result
  List-->>User: Filtered list or no-matching-notes message
```

### Delete a note with confirmation

User chooses delete, confirms, and the note is removed from local storage and the list (US-005, AC-010, AC-011).

- **Components:** spa
- **Modules:** views/NotesList.vue, components/ConfirmDialog.vue, stores/notesStore.js, services/localNotesRepo.js
- **Key functions:** requestDelete(id), confirmDelete(id), deleteNote(id)

```mermaid
sequenceDiagram
  participant User
  participant List as NotesList
  participant Dialog as ConfirmDialog
  participant Store as NotesStore
  participant Repo as LocalNotesRepo
  User->>List: Click delete
  List->>Dialog: open confirmation
  User->>Dialog: Confirm
  Dialog->>Store: deleteNote(id)
  Store->>Repo: removeNote(id)
  Repo-->>Store: ok
  Store-->>List: list without the note
  List-->>User: Note removed
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Static Hosting | Amazon S3 + CloudFront | Static Vue 3 build (HTML/CSS/JS) | CDN edge cache, serverless-scaled | dev |
| Flask API | AWS App Runner | Python 3.12 / Flask 3.0 behind gunicorn | Single small instance, auto-scale to zero/one for dev | dev |
| PostgreSQL | Amazon RDS for PostgreSQL | PostgreSQL 16 | Smallest single-AZ instance; effectively idle | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Static Hosting | Flask API | HTTPS |
| Flask API | PostgreSQL | TCP/SSL |

```mermaid
graph LR
  n_SPA_Static_Hosting["SPA Static Hosting<br/>Amazon S3 + CloudFront"]
  n_Flask_API["Flask API<br/>AWS App Runner"]
  n_PostgreSQL["PostgreSQL<br/>Amazon RDS for PostgreSQL"]
  n_SPA_Static_Hosting -->|"HTTPS"| n_Flask_API
  n_Flask_API -->|"TCP/SSL"| n_PostgreSQL
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Vue 3 | [ADR-0001](adr/frontend.md) |
| Backend | Flask 3.0 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
