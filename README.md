# Task API

A REST API for managing tasks, built with Node.js and Express. Includes input validation, filtering, JSON-file persistence and automated tests (Node's built-in test runner, no extra dependencies).

## Run
```bash
npm install
npm start          # http://localhost:3000
npm test
```

## Endpoints
| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/tasks` | List tasks. Filters: `?done=true`, `?priority=high`, `?q=text` |
| GET | `/tasks/:id` | Get one task |
| POST | `/tasks` | Create. Body: `{ "title": "...", "priority": "low\|medium\|high" }` |
| PATCH | `/tasks/:id` | Update `title`, `priority`, `done` |
| DELETE | `/tasks/:id` | Delete |

## Example
```bash
curl -X POST localhost:3000/tasks -H "Content-Type: application/json" \
  -d '{"title":"Ship portfolio","priority":"high"}'
```

## Design notes
- `createApp(dataFile)` is a factory, so tests run against an isolated temp file
- Proper status codes (201, 204, 400, 404) and a JSON error handler
- Next steps: swap the JSON file for SQLite/PostgreSQL, add auth (JWT), Dockerfile
