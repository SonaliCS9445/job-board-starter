# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Saved jobs

- Built a save button for each job and a saved-jobs list with remove controls.
- The API supports `POST /api/saved`, `GET /api/saved`, and
  `DELETE /api/saved/:jobId`. Saved job IDs are stored in `saved-jobs.json`
  and remain available after a server restart.
- Run with `npm start` and open http://localhost:3000. Run the tests with
  `npm test` (Node 20 or newer; no packages to install).
- Decision: store only job IDs in JSON, then load current job details when
  listing saves. This avoids duplicating job data and keeps saved entries
  consistent with the jobs file.
- Next: add a small confirmation or undo flow for removing a saved job.
