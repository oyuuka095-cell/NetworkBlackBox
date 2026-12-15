# API

The API listens on port 8000 by default. Browser users can sign into the dashboard and open `/docs` on the same host at port 8000. Swagger UI assets are served locally. API clients may send an `Authorization: Bearer …` header or authenticate via `POST /api/session` with `{"token":"..."}` for an HTTP-only SameSite cookie. The authenticated `GET /api/schema` returns the OpenAPI schema.

| Method | Path | Operation |
|---|---|---|
| GET | `/api/state` | Current observations, endpoint probe and port evidence, incidents, recent jobs and events, configuration versions, polling interval |
| POST | `/api/jobs` | Queue `{"kind":"collect","device":"SW1"}` or use `backup`. Device can be `all`. |
| GET | `/api/jobs/{id}` | Job timing, live task journal in `progress`, structured final Ansible results and diagnostics |
| POST | `/api/incidents/{id}/actions` | Acknowledge, approve with the latest `evidence_hash`, record `verify` or `verify_manual` with endpoint evidence, `record_onset` with a timestamp and note, or `resolve` with a note |
| GET | `/api/drift/{device}` | Baseline and observed configurations, unified diff. Optional `backup` selects a version. |
| GET | `/api/backups/{id}` | Download after SHA-256 integrity check |
| GET | `/api/timeline` | Filter by `device`, `incident`, `severity`, ISO start/end, or event ID cursor `before` |
| GET | `/api/analytics` | Observed incident frequency, successful collections, job outcomes, durations and verified MTTR |
| GET | `/api/reports/incidents.csv` | Incident CSV |
| POST | `/api/settings` | Set `poll_seconds` to 0 or 300–86400 |
| WS | `/api/live` | Authenticated refresh notifications with current endpoint snapshots in `endpoints` |
| DELETE | `/api/session` | Clear browser session |

HTTP 202 indicates queued read-only work. Check job status for the observed execution outcome. HTTP 409 indicates stale evidence, conflicting work, unavailable state, or failed integrity verification. Endpoints accept named operations only.
