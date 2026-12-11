import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

async function startServer(savedPath) {
  const server = createApp({ savedPath });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://localhost:${port}` };
}

async function stopServer(server) {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

test("saved jobs can be added once, listed after restart, and removed", async () => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-saved-"));
  const savedPath = join(directory, "saved.json");
  let server;

  try {
    ({ server } = await startServer(savedPath));
    let response = await fetch(`http://localhost:${server.address().port}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" }),
    });
    assert.equal(response.status, 201);
    assert.equal((await response.json()).id, "j1");

    response = await fetch(`http://localhost:${server.address().port}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" }),
    });
    assert.equal(response.status, 201);

    response = await fetch(`http://localhost:${server.address().port}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "unknown" }),
    });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "Job not found" });
    await stopServer(server);

    ({ server } = await startServer(savedPath));
    response = await fetch(`http://localhost:${server.address().port}/api/saved`);
    assert.deepEqual((await response.json()).map((job) => job.id), ["j1"]);

    response = await fetch(`http://localhost:${server.address().port}/api/saved/j1`, {
      method: "DELETE",
    });
    assert.equal(response.status, 204);
    response = await fetch(`http://localhost:${server.address().port}/api/saved`);
    assert.deepEqual(await response.json(), []);
  } finally {
    if (server?.listening) await stopServer(server);
    await rm(directory, { recursive: true, force: true });
  }
});

test("saving requires valid JSON and a non-empty jobId", async () => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-saved-"));
  const { server, baseUrl } = await startServer(join(directory, "saved.json"));
  try {
    let response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      body: "{",
    });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /valid JSON/);

    response = await fetch(`${baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "" }),
    });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /jobId/);
  } finally {
    await stopServer(server);
    await rm(directory, { recursive: true, force: true });
  }
});
