# Assignment 1 — Courses API in pure Node.js

- **Full name:** Orinbassar Nuradil
- **Group:** SE-2533
- **Last digit of student ID:** 6
- **Variant:** 6 — Courses (`/api/courses`)

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start        # start the server
npm run dev      # restart automatically on file changes
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set.
Data is stored in `data/courses.json`.

## Fields

| Field | Required | Rule |
|---|---|---|
| `title` | yes | non-empty string |
| `level` | yes | `beginner`, `intermediate` or `advanced` |
| `instructor` | no | string |
| `credits` | no | integer from 1 to 10 |

`id`, `createdAt` and `updatedAt` are set by the server.

## Endpoints

Replace `<id>` with the id of an existing course.

| Method and path | Action | curl example |
|---|---|---|
| `GET /` | API info | `curl http://localhost:3000/` |
| `GET /api/courses` | List courses, optional `?level=` filter | `curl "http://localhost:3000/api/courses?level=beginner"` |
| `GET /api/courses/:id` | Get one course | `curl http://localhost:3000/api/courses/<id>` |
| `POST /api/courses` | Create a course | `curl -X POST http://localhost:3000/api/courses -H "Content-Type: application/json" -d '{"title":"Algorithms","level":"intermediate","credits":5}'` |
| `PUT /api/courses/:id` | Replace a course | `curl -X PUT http://localhost:3000/api/courses/<id> -H "Content-Type: application/json" -d '{"title":"Algorithms II","level":"advanced"}'` |
| `PATCH /api/courses/:id` | Update the sent fields | `curl -X PATCH http://localhost:3000/api/courses/<id> -H "Content-Type: application/json" -d '{"credits":6}'` |
| `DELETE /api/courses/:id` | Delete a course | `curl -X DELETE http://localhost:3000/api/courses/<id>` |

## Responses

One record is returned as `{ "data": { ... } }` and a list as
`{ "count": 2, "data": [ ... ] }`. An error looks like this:

```json
{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }
```

| Status | When |
|---|---|
| 200 | Successful read or update |
| 201 | Course created, with a `Location` header |
| 204 | Course deleted, empty body |
| 400 | Invalid JSON or validation error |
| 404 | Unknown path or course not found |
| 405 | Method not supported for the path, with an `Allow` header |
| 500 | Unexpected server error |

## Project structure

| File | Responsibility |
|---|---|
| `src/server.js` | HTTP server, request logger, top-level error handling |
| `src/router.js` | Matches method and path to a handler, 404 and 405 |
| `src/handlers.js` | One function per endpoint |
| `src/storage.js` | Reads and writes the JSON file |
| `src/validate.js` | Validation rules for courses |
| `src/utils.js` | JSON responses and body parsing |

## Testing

Import `postman/assignment1.postman_collection.json` into Postman and run the
requests from top to bottom. The create request saves the new course id, which
the following requests use.

## AI usage statement

Claude (Claude Code) was used to write the source code, this README, the Postman
collection and the sample data, and to test the API.
