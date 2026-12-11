import { readFile, writeFile } from "node:fs/promises";
import { findJob } from "./jobs.js";

export function createSavedJobsStore(path = new URL("../saved-jobs.json", import.meta.url)) {
  let pendingWrite = Promise.resolve();

  async function readIds() {
    try {
      const ids = JSON.parse(await readFile(path, "utf8"));
      if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
        throw new Error("Saved jobs file must contain an array of job ids");
      }
      return ids;
    } catch (err) {
      if (err.code === "ENOENT") return [];
      throw err;
    }
  }

  function update(operation) {
    const result = pendingWrite.then(operation);
    pendingWrite = result.catch(() => {});
    return result;
  }

  return {
    async list(jobs) {
      await pendingWrite;
      const ids = await readIds();
      return ids.map((id) => findJob(jobs, id)).filter(Boolean);
    },
    add(jobId) {
      return update(async () => {
        const ids = await readIds();
        if (!ids.includes(jobId)) {
          await writeFile(path, `${JSON.stringify([...ids, jobId], null, 2)}\n`);
        }
      });
    },
    remove(jobId) {
      return update(async () => {
        const ids = await readIds();
        const remaining = ids.filter((id) => id !== jobId);
        if (remaining.length !== ids.length) {
          await writeFile(path, `${JSON.stringify(remaining, null, 2)}\n`);
        }
      });
    },
  };
}
