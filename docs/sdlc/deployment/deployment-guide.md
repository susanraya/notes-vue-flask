# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Static Hosting | Amazon S3 + CloudFront | Static Vue 3 build (HTML/CSS/JS) | CDN edge cache, serverless-scaled | dev |
| Flask API | AWS App Runner | Python 3.12 / Flask 3.0 behind gunicorn | Single small instance, auto-scale to zero/one for dev | dev |
| PostgreSQL | Amazon RDS for PostgreSQL | PostgreSQL 16 | Smallest single-AZ instance; effectively idle | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pbfc977d267bb.dshared.amplifyapp.local

**Backend URL:** https://bfc977d267bb.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_bfc977d267bb

**Version:** c536324ad32c

**Commit:** `c536324`

**Finished:** 2026-12-11
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_SPA_Static_Hosting["SPA Static Hosting<br/>Amazon S3 + CloudFront"]
  n_Flask_API["Flask API<br/>AWS App Runner"]
  n_PostgreSQL["PostgreSQL<br/>Amazon RDS for PostgreSQL"]
  n_SPA_Static_Hosting -->|"HTTPS"| n_Flask_API
  n_Flask_API -->|"TCP/SSL"| n_PostgreSQL
```
<!-- sdlc:auto:end topology -->
