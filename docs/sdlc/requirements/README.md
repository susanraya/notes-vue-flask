# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Product owner approved an exact technology stack: Flask backend, Vue frontend, PostgreSQL database, hosted on AWS.

Backend: Flask 3.0. Frontend: Vue 3. Database: PostgreSQL 16 -- notes live in the user's browser, not centrally, so this database stays effectively empty unless cloud backup/sync is added later (currently declined). Cloud: AWS -- used only to serve the static web app to a browser; no server storage or heavy processing, so hosting footprint and cost stay minimal. Requirements version 1.

### REQ-SCOPE-001 · approved · source: requirements:scope

Delivery scope is lightweight: core note CRUD, list, and search, with no sync, backup, accounts, or payments.

In scope: create a plain-text note; view a note; edit a note; delete a note; flat list of all notes ordered most-recently-edited-first; search notes by text; responsive layout for desktop and mobile browsers; notes saved locally in the browser with no server or account; free to use with no payments or billing; delivered as a browser web app, not a native app; no backup, export, import, or cross-device sync. Out of scope: cross-device sync and cloud backup.

### REQ-FEAT-NOTES-LIST · approved · source: requirements:functional:notes-list

Show every saved note in one flat list, most recently edited first, with an empty-state prompt when none exist.

View all notes in a list: show every saved note in a single flat list with the most recently edited note at the top. When no notes exist yet, show an empty state that invites the user to create their first note.

### REQ-FEAT-WRITING-NOTES · approved · source: requirements:functional:writing-notes

Users can create new plain-text notes and edit existing ones; edited notes resurface at the top of the list.

Create a plain-text note: let the user start a new note, type plain text into it, and save it so it appears in the list. Only plain text is accepted -- no rich-text formatting, styling, folders, or tags -- and an empty note is not saved as a blank entry. Edit an existing note: let the user open a note, change its text, and save so the updated text is stored and shown next time; after saving, the note moves to the top of the list as the most recently edited.

### REQ-FEAT-READING-NOTE · approved · source: requirements:functional:reading-a-note

Users can open any note from the list and read its full plain-text content.

Open and read a note: let the user select a note from the list and read its full plain-text content.

### REQ-FEAT-REMOVING-NOTES · approved · source: requirements:functional:removing-notes

Users can delete a note after confirming, permanently removing it from local storage and the list.

Delete a note: let the user remove a note they no longer need. The user is asked to confirm first, and once confirmed the note is permanently removed from local storage and no longer appears in the list.

### REQ-FEAT-FINDING-NOTES · approved · source: requirements:functional:finding-notes

Users can filter the notes list by typed search text, with clear feedback when nothing matches.

Search notes by text: let the user type a search term to filter the list to only notes whose text contains that term. When nothing matches, show a clear 'no matching notes' message; when the search is cleared, show the full list again ordered by most recently edited first.

### REQ-FEAT-LOCAL-STORAGE · approved · source: requirements:functional:local-storage

Notes persist locally in the browser on the same device, and the app must explain this storage limitation to users.

Save notes in the browser: store the user's notes locally in their browser on this device so they persist across closing and reopening the app on the same browser and device. Explain how notes are stored: make clear within the app that notes are kept only in this browser on this device and may be lost if browser data is cleared or the device changes, and that no backup, export, import, or cross-device sync is offered.

### REQ-FEAT-ACCESS-DEVICES · approved · source: requirements:functional:access-and-devices

The app requires no login or payment and can be used immediately, free of charge.

Use the app with no login or payment: let the user start using the app immediately with no login, account creation, or sign-in step. No payment, billing, subscription, or paid plan is ever requested; the app is free to use.

### REQ-NFR-001 · approved · source: requirements:nfr:NFR-001

Privacy requirement: all note data must stay on the user's device and never be sent to a server, account, or cloud.

[privacy] Notes stay on the device: all note data must stay on the user's own device and is never sent to any server, account, or cloud when notes are created, edited, searched, or deleted.

### REQ-NFR-002 · approved · source: requirements:nfr:NFR-002

Usability requirement: the layout must be responsive and fully usable on both desktop and mobile screens.

[usability] Usable on desktop and mobile screens: the layout must be responsive so that it is usable and readable at desktop widths and adapts to small mobile screens, keeping creating, viewing, editing, searching, and deleting notes usable on either.

### REQ-NFR-003 · approved · source: requirements:nfr:NFR-003

Accepted-risk requirement: local-only storage means notes may be lost with browser/device changes, with no recovery options provided.

[availability] (accepted risk) Local notes may be lost: it is accepted that notes live only in this browser on this device and may be lost if browser data is cleared or the user switches browser or device, with no backup, export, import, or cross-device sync provided to recover them.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-11

**Capabilities in scope:** Create a plain-text note, View a note, Edit an existing note, Delete a note, Flat list of all notes, most recently edited first, Search notes by their text, Responsive layout for desktop and mobile browsers, Notes saved locally in the browser, no server or account, Free to use with no payments or billing, Delivered as a browser web app, not a native app, No backup, export, import, or cross-device sync

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Flask | — |
| cloud | AWS | The app needs somewhere to be served from so the user can open it in a browser; AWS is the option provided and is more than capable of hosting a small static web app cheaply. Because there's no server storage or heavy processing, hosting costs and footprint stay minimal. |
| database | PostgreSQL | Your notes are stored in the user's own browser, not on a server, so a central database holds nothing for this product as scoped. PostgreSQL is the only database option offered; it stays effectively empty unless you later choose to add cloud backup or sync, which you have declined. |
| frontend | Vue | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Create and Edit Notes

The single user can capture a plain-text note and change its content later. Notes are plain text only — no rich text, formatting, folders, or tags (deliberately simple). Editing is included alongside creation per the confirmed understanding.

### US-001: Create a plain-text note

**Priority:** critical

> As a personal notes user, I want to create a new plain-text note, so that I can quickly capture something I want to remember.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the notes app with no note open | I start a new note, type plain text into it, and save | the note is saved and appears in my list of notes |
| AC-002 | I am creating a new note | I type text | only plain text is accepted — no rich-text formatting, styling, folders, or tags are offered |
| AC-003 | I have started a new note but left its text empty | I attempt to save it | the app prevents saving an empty note or discards it rather than creating a blank entry |

### US-002: Edit an existing note

**Priority:** high

> As a personal notes user, I want to edit the text of a note I already created, so that I can keep my notes up to date and correct mistakes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have an existing note (editing notes is an assumed capability, not only create and view) | I open the note, change its text, and save | the updated text is stored and shown the next time I view the note |
| AC-005 | I have edited a note and saved it | the note list is shown | the note moves to the top of the list as the most recently edited note |

## EPIC-002: View and List Notes

The user can see all their notes as a flat list ordered by most recently edited first (assumption to surface: no folders, tags, or categories), and open any note to read its full text.

### US-003: View all notes as a flat list

**Priority:** critical

> As a personal notes user, I want to see all my notes in a single flat list, most recently edited first, so that I can find and pick the note I want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I have several notes saved | I open the app | all my notes are shown in one flat list with the most recently edited note at the top (assumption: no folders, tags, or categories are provided) |
| AC-007 | I have no notes saved | I open the app | an empty state is shown that invites me to create my first note |
| AC-008 | I create a new note or edit an existing one | I return to the list | that note appears at the top as the most recently edited |

### US-004: View a single note

**Priority:** high

> As a personal notes user, I want to open a note and read its full text, so that I can read everything I wrote.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am looking at my list of notes | I select a note | its full plain-text content is displayed |

## EPIC-003: Delete Notes

The user can remove a note they no longer want. Deletion is included alongside editing per the confirmed understanding.

### US-005: Delete a note

**Priority:** high

> As a personal notes user, I want to delete a note I no longer need, so that my list stays relevant and uncluttered.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | I have an existing note (deleting notes is an assumed capability, not only create and view) | I choose to delete it and confirm | the note is removed from local storage and no longer appears in my list |
| AC-011 | I choose to delete a note | the delete action is triggered | I am asked to confirm before the note is permanently removed |

## EPIC-004: Search Notes

The user can find notes by searching their plain text, since there are no folders or tags to organise by.

### US-006: Search notes by their text

**Priority:** high

> As a personal notes user, I want to search my notes by the text they contain, so that I can quickly find a note without scrolling the whole list.

| ID | Given | When | Then |
|---|---|---|---|
| AC-012 | I have multiple notes saved | I type a search term | the list is filtered to only the notes whose text contains that term |
| AC-013 | I have an active search term | no note text matches it | a clear 'no matching notes' message is shown |
| AC-014 | I have an active search term | I clear the search | the full flat list of notes (most recently edited first) is shown again |

## EPIC-005: Local Browser Storage

Notes are stored only in the user's browser on one device (assumption: via IndexedDB/localStorage); there is no server-side component, no accounts, and no login. The user has accepted that notes may be lost if browser data is cleared or the device changes. Backup, export, import, and cross-device sync are explicitly out of scope.

### US-007: Persist notes locally in the browser

**Priority:** critical

> As a personal notes user, I want my notes to be saved in my browser on this device, so that they are still there when I reopen the app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I have created notes in the app | I close the browser and reopen the app on the same browser and device | my previously saved notes are still present (stored locally via the browser, e.g. IndexedDB/localStorage, with no server-side storage) |
| AC-016 | I am using the app | I create, edit, or delete notes | all data stays on this device and is never sent to a server, account, or cloud |

### US-008: Understand that local notes can be lost

**Priority:** medium

> As a personal notes user, I want to understand that my notes live only in this browser and may be lost, so that I know the accepted limitation and am not surprised if data disappears.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | I am using the app | I look for information about how my notes are stored | the app makes clear that notes are kept only in this browser on this device and may be lost if browser data is cleared or the device changes (an accepted limitation) |
| AC-018 | my browser data has been cleared or I switch to a different browser or device | I open the app | previously stored notes are not available, and no backup, export, import, or cross-device sync is offered (explicitly out of scope) |

## EPIC-006: Delivery and Access

The app is delivered as a responsive browser-based web application (assumption: not a native app) usable on desktop and mobile browsers, with no login or accounts, and is free with no payments or billing.

### US-009: Use the app on desktop and mobile browsers

**Priority:** high

> As a personal notes user, I want the app to work well on both desktop and mobile browser screens, so that I can take notes on whichever device I have at hand.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I open the app in a desktop browser | the app loads | the layout is usable and readable at desktop widths (delivered as a responsive web app, not a native app) |
| AC-020 | I open the app in a mobile browser | the app loads | the layout adapts responsively so creating, viewing, editing, searching, and deleting notes remain usable on a small screen |

### US-010: Use the app without login or payment

**Priority:** high

> As a personal notes user, I want to use the app immediately with no sign-in and no cost, so that I can keep private notes with zero friction.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I open the app for the first time | the app loads | I can start using it immediately with no login, account creation, or sign-in step |
| AC-022 | I use any feature of the app | I create, edit, search, or delete notes | no payment, billing, subscription, or paid plan is ever requested — the app is free (assumption) |
<!-- sdlc:auto:end epics -->
