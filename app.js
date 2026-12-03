const ELECTION_DAY = new Date("2026-12-05T09:00:00Z");

const elements = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  status: document.getElementById("statusLabel"),
  updated: document.getElementById("lastUpdated"),
  badge: document.getElementById("sourceBadge")
};

function updateCountdown() {
  const now = new Date();
  let distance = ELECTION_DAY.getTime() - now.getTime();

  if (distance <= 0) {
    distance = 0;
    elements.status.textContent = "ELECTION DAY";
  }

  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  elements.days.textContent = String(days).padStart(3, "0");
  elements.hours.textContent = String(hours).padStart(2, "0");
  elements.minutes.textContent = String(minutes).padStart(2, "0");
  elements.seconds.textContent = String(seconds).padStart(2, "0");
}

async function loadOfficialResults() {
  try {
    const response = await fetch("./results.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Official results data unavailable");

    const data = await response.json();
    if (!data || data.status === "awaiting" || !Array.isArray(data.results)) return;

    renderResults(data.results, data.status, data.updated);
  } catch (error) {
    elements.updated.textContent = "Awaiting official publication";
  }
}

function renderResults(results, status, updated) {
  const grid = document.getElementById("resultsGrid");
  const total = results.reduce((sum, item) => sum + Number(item.votes || 0), 0);

  grid.innerHTML = results.map((item, index) => {
    const votes = Number(item.votes || 0);
    const percentage = total > 0 ? (votes / total * 100) : 0;
    return `
      <article class="result-card">
        <div class="candidate-info">
          <span class="candidate-number">${index + 1}</span>
          <div>
            <small>CANDIDATE</small>
            <h3>${escapeHtml(item.name)}</h3>
          </div>
        </div>
        <div class="vote-info">
          <strong>${votes.toLocaleString()}</strong>
          <span>${percentage.toFixed(1)}% · VOTES</span>
        </div>
        <div class="track"><span style="width:${percentage}%"></span></div>
      </article>`;
  }).join("");

  elements.badge.textContent = status === "official" ? "OFFICIAL IEC RESULTS" : "PROVISIONAL — VERIFY";
  elements.updated.textContent = updated ? new Date(updated).toLocaleString() : "Recently updated";
}

function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = String(value);
  return span.innerHTML;
}

updateCountdown();
setInterval(updateCountdown, 1000);
loadOfficialResults();
setInterval(loadOfficialResults, 60000);
