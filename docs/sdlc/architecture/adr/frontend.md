<!-- sdlc:auto:start adr -->
# ADR-0001: Use Vue 3 for Frontend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Vue 3
- React
- Svelte

## Decision Outcome

Chosen option: Vue 3, because The entire product lives in the SPA: it manages all notes, local persistence, search, and the responsive layout. Vue 3's reactivity and component model fit the list/editor/search UI and the browser-only storage model well.

## Consequences

All logic is client-side, so there is no server-side validation or backup; this matches the accepted-risk NFR-003 that local notes may be lost.
<!-- sdlc:auto:end adr -->