<!-- sdlc:auto:start adr -->
# ADR-0002: Use Flask 3.0 for Backend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Flask 3.0
- FastAPI
- Django

## Decision Outcome

Chosen option: Flask 3.0, because Provided by the approved stack. In this design it only serves a health endpoint, since notes are never sent to a server (NFR-001); Flask 3.0 is a minimal, cheap fit for that role.

## Consequences

The backend carries no product logic, so it adds little value in this scope beyond providing a hosting footprint and a future extension point for optional cloud backup/sync (currently out of scope).
<!-- sdlc:auto:end adr -->