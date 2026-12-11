# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

The single user can capture a plain-text note and later change its content. Editing is included alongside creation per the confirmed understanding.

Scope deliberately excludes rich text, formatting, folders, and tags — plain text only.

**Related:** US-001, US-002

### EPIC-002 · approved · source: planning:EPIC-002

The user can see all notes as a flat list ordered most-recently-edited-first, and open any note to read its full text.

Explicit assumption surfaced: no folders, tags, or categories are provided for organizing notes.

**Related:** US-003, US-004

### EPIC-003 · approved · source: planning:EPIC-003

The user can remove a note they no longer want.

Deletion is included alongside editing per the confirmed understanding of required capabilities.

**Related:** US-005

### EPIC-004 · approved · source: planning:EPIC-004

The user can find notes by searching their plain text, since there is no folder or tag structure to browse by.

Search is the primary retrieval mechanism given the flat, unorganized list structure.

**Related:** US-006

### EPIC-005 · approved · source: planning:EPIC-005

Notes are stored only in the user's browser on one device, with no server-side component, accounts, or login.

Assumption: storage via IndexedDB/localStorage. User has accepted that notes may be lost if browser data is cleared or the device changes. Backup, export, import, and cross-device sync are explicitly out of scope.

**Related:** US-007, US-008

### EPIC-006 · approved · source: planning:EPIC-006

The app is delivered as a responsive browser-based web application usable on desktop and mobile browsers, with no login/accounts and no payments or billing.

Assumption: delivered as a responsive web app, not a native app. Free to use with zero sign-up friction.

**Related:** US-009, US-010

### SPRINT-1 · approved · source: planning:Sprint 1

Sprint 1 goal: build the local storage foundation plus create, view, edit, and delete notes; app usable with no login/payment and discloses the storage limitation.

Capacity: 20 points (plan v1, approved). Items — US-001 Create a plain-text note (3 pts, frontend-agent); US-002 Edit an existing note (3 pts, frontend-agent); US-003 View all notes as a flat list (3 pts, frontend-agent); US-004 View a single note (2 pts, frontend-agent); US-005 Delete a note (2 pts, frontend-agent); US-007 Persist notes locally in the browser (5 pts, frontend-agent); US-008 Understand that local notes can be lost (1 pt, frontend-agent); US-010 Use the app without login or payment (1 pt, frontend-agent); plus parent epics EPIC-001, EPIC-002, EPIC-003, EPIC-005 (unassigned, no points). Note: the input lists sprints and a flat item list separately without an explicit per-item sprint tag; this item-to-sprint grouping is inferred by matching each story to the stated sprint goal text, not an explicit assignment in the source.

**Related:** EPIC-001, US-001, US-002, EPIC-002, US-003, US-004, EPIC-003, US-005, EPIC-005, US-007, US-008, US-010

### SPRINT-2 · approved · source: planning:Sprint 2

Sprint 2 goal: deliver search notes by text and finish the responsive desktop/mobile layout across all screens.

Capacity: 20 points (plan v1, approved). Items — US-006 Search notes by their text (3 pts, frontend-agent); US-009 Use the app on desktop and mobile browsers (3 pts, frontend-agent); plus parent epics EPIC-004 and EPIC-006 (unassigned, no points). Note: as with Sprint 1, this grouping is inferred from matching stories to the sprint goal text since the source did not explicitly tag items by sprint.

**Related:** EPIC-004, US-006, EPIC-006, US-009
<!-- sdlc:auto:end narrative -->
