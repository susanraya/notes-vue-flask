<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- None needed for this scope

## Decision Outcome

Chosen option: PostgreSQL 16, because Provided by the approved stack. Notes persist only in the browser, so the database holds no data in this scope; it is provisioned so later backup/sync could be added without a stack change.

## Consequences

An idle database is a small cost with no current benefit; it stays effectively empty until out-of-scope sync features are ever added.
<!-- sdlc:auto:end adr -->