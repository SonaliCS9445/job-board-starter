const list = document.getElementById("jobs");
const savedList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const message = document.getElementById("message");
let savedJobs = [];

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json();
    throw new Error(body.error ?? "Request failed");
  }
  return res.status === 204 ? null : res.json();
}

function describe(job) {
  return `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
}

function renderJobs(jobs) {
  list.replaceChildren();
  for (const job of jobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(describe(job) + " "));
    const button = document.createElement("button");
    const isSaved = savedJobs.some((saved) => saved.id === job.id);
    button.textContent = isSaved ? "Saved" : "Save";
    button.disabled = isSaved;
    button.addEventListener("click", () => saveJob(job.id));
    li.append(button);
    list.append(li);
  }
}

function renderSavedJobs() {
  savedList.replaceChildren();
  for (const job of savedJobs) {
    const li = document.createElement("li");
    li.append(document.createTextNode(describe(job) + " "));
    const button = document.createElement("button");
    button.textContent = "Remove";
    button.addEventListener("click", () => removeJob(job.id));
    li.append(button);
    savedList.append(li);
  }
}

async function showJobs(query = search.value) {
  const jobs = await request(`/api/jobs?q=${encodeURIComponent(query)}`);
  renderJobs(jobs);
}

async function refreshLists() {
  const [jobs, saved] = await Promise.all([
    request(`/api/jobs?q=${encodeURIComponent(search.value)}`),
    request("/api/saved"),
  ]);
  savedJobs = saved;
  renderSavedJobs();
  renderJobs(jobs);
}

async function saveJob(jobId) {
  try {
    await request("/api/saved", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId }),
    });
    await refreshLists();
    message.textContent = "Job saved.";
  } catch (err) {
    message.textContent = err.message;
  }
}

async function removeJob(jobId) {
  try {
    await request(`/api/saved/${encodeURIComponent(jobId)}`, { method: "DELETE" });
    await refreshLists();
    message.textContent = "Job removed from saved jobs.";
  } catch (err) {
    message.textContent = err.message;
  }
}

search.addEventListener("input", () => showJobs().catch((err) => { message.textContent = err.message; }));
refreshLists().catch((err) => { message.textContent = err.message; });
