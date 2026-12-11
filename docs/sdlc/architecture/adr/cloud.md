<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Azure
- GCP

## Decision Outcome

Chosen option: AWS, because Provided by the approved stack. Hosts the static Vue 3 build cheaply on S3/CloudFront plus a tiny Flask service and an idle RDS instance.

## Consequences

Running an idle App Runner service and RDS instance incurs minor cost for a client-only app; the static SPA is the only component doing real work.
<!-- sdlc:auto:end adr -->