# Job board with saved jobs

A small job board built for an insiderOne work sample. The jobs and companies
are fictional. Visitors can search the listings, save jobs, and remove saved
jobs.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the HTTP server and JSON API routes.
- `lib/jobs.js`: reading, searching, and finding jobs.
- `lib/saved.js`: the file-backed store for saved job IDs.
- `jobs.json`: the source job listings.
- `public/`: the page and browser-side interactions.
- `test/`: tests using Node's built-in test runner.

## Saved-jobs feature

Each job has a **Save** button. The page also loads a **Saved jobs** list with
a **Remove** action for each saved listing. After saving or removing a job,
both lists refresh from the API, so the page reflects the server's state.

The API behaves as follows:

| Request | Result |
| --- | --- |
| `GET /api/saved` | Returns the saved job objects as a JSON array. |
| `POST /api/saved` with `{"jobId":"j1"}` | Saves a known job and returns its job object with status `201`. Repeating the request does not create a duplicate. |
| `DELETE /api/saved/:jobId` | Removes a known job from the saved list and returns status `204`. |

Invalid JSON or a missing/empty `jobId` returns `400`. An ID that does not
match a job returns `404` with a clear error message.

### Storage decision

The store persists only job IDs in `saved-jobs.json`, rather than copying full
job records. When the API lists saved jobs, it joins those IDs to the current
`jobs.json` data. This avoids stale duplicate job details and makes the JSON
file easy to inspect. Writes are serialized within the server process, which
prevents overlapping save/remove requests from overwriting one another. The
runtime data file is ignored by Git.

This simple version has no accounts: everyone using the same server instance
shares one saved list. The file-based store is suitable for this small sample,
not a multi-user production deployment.

### Tests 

Run `npm test` to exercise the existing job search tests and the saved-jobs
API. The feature tests cover saving, duplicate saves, removing, clear errors
for invalid or unknown input, and persistence across a server restart.


