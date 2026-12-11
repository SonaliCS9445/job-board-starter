// A small job board: a JSON API and one page. Run with `npm start`.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { findJob, loadJobs, searchJobs } from "./lib/jobs.js";
import { createSavedJobsStore } from "./lib/saved.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createApp({ savedPath } = {}) {
  const savedJobs = createSavedJobsStore(savedPath);
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs();
        return sendJson(res, 200, searchJobs(jobs, url.searchParams.get("q")));
      }
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs();
        return sendJson(res, 200, await savedJobs.list(jobs));
      }
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;
        try {
          body = JSON.parse(await readRequestBody(req));
        } catch {
          return sendJson(res, 400, { error: "Request body must be valid JSON" });
        }
        if (!body || typeof body.jobId !== "string" || !body.jobId.trim()) {
          return sendJson(res, 400, { error: "jobId must be a non-empty string" });
        }
        const job = findJob(await loadJobs(), body.jobId);
        if (!job) return sendJson(res, 404, { error: "Job not found" });
        await savedJobs.add(job.id);
        return sendJson(res, 201, job);
      }
      if (req.method === "DELETE" && url.pathname.startsWith("/api/saved/")) {
        let jobId;
        try {
          jobId = decodeURIComponent(url.pathname.slice("/api/saved/".length));
        } catch {
          return sendJson(res, 400, { error: "Invalid job id" });
        }
        const job = findJob(await loadJobs(), jobId);
        if (!job) return sendJson(res, 404, { error: "Job not found" });
        await savedJobs.remove(job.id);
        res.writeHead(204);
        return res.end();
      }
      if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/app.js")) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html") ? "text/html" : "text/javascript";
        const body = await readFile(new URL(`./public/${file}`, import.meta.url));
        res.writeHead(200, { "content-type": `${type}; charset=utf-8` });
        return res.end(body);
      }
      sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);
      sendJson(res, 500, { error: "Something went wrong" });
    }
  });
}

async function readRequestBody(req) {
  let body = "";
  for await (const chunk of req) body += chunk;
  return body;
}

// Started directly (npm start), not imported by a test.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(PORT, () => console.log(`Job board on http://localhost:${PORT}`));
}
