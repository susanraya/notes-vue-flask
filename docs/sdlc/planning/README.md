# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Create and Edit Notes: the single user can capture a plain-text note and change its content later.

Notes are plain text only -- no rich text, formatting, folders, or tags (deliberately simple). Editing is included alongside creation per the confirmed understanding.

**Related:** US-001, US-002

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

View and List Notes: the user can see all notes as a flat list, most recently edited first, and open any note to read it fully.

Assumption surfaced: no folders, tags, or categories -- just a flat, recency-ordered list, with each note openable for full-text reading.

**Related:** US-003, US-004

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Delete Notes: the user can remove a note they no longer want.

Deletion is included alongside editing per the confirmed understanding.

**Related:** US-005

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Search Notes: the user can find notes by searching their plain text.

Search substitutes for organisation since there are no folders or tags to browse by.

**Related:** US-006

### PLAN-EPIC-005 · approved · source: planning:EPIC-005

Local Browser Storage: notes are stored only in the user's browser on one device, with no server component, accounts, or login.

Assumption: persistence via IndexedDB/localStorage. The user has accepted that notes may be lost if browser data is cleared or the device changes; backup, export, import, and cross-device sync are explicitly out of scope.

**Related:** US-007, US-008

### PLAN-EPIC-006 · approved · source: planning:EPIC-006

Delivery and Access: the app is a responsive browser-based web app usable on desktop and mobile, with no login and no payments.

Assumption: delivered as a web app, not a native app. No accounts, no login step, and the app is free with no billing.

**Related:** US-009, US-010
<!-- sdlc:auto:end narrative -->
