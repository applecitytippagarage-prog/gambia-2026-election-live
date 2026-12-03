const ELECTION_DAY = new Date("2026-12-05T09:00:00Z");
const REFRESH_INTERVAL_MS = 60_000;

const elements = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
  status: document.getElementById("statusLabel"),
  updated: document.getElementById("lastUpdated"),
  badge: document.getElementById("sourceBadge"),
  national: document.getElementById("resultsGrid"),
  constituencies: document.getElementById("constituencyResults"),
  constituencyFilter: document.getElementById("constituencyFilter"),
  stationSearch: document.getElementById("stationSearch"),
  coverage: document.getElementById("coverageCount"),
  officialSource: document.getElementById("officialSource")
};

let electionData = null;

function updateCountdown() {
  const distance = Math.max(0, ELECTION_DAY.getTime() - Date.now());
  if (distance === 0) elements.status.textContent = "ELECTION DAY";
  elements.days.textContent = String(Math.floor(distance / 86400000)).padStart(3, "0");
  elements.hours.textContent = String(Math.floor((distance % 86400000) / 3600000)).padStart(2, "0");
  elements.minutes.textContent = String(Math.floor((distance % 3600000) / 60000)).padStart(2, "0");
  elements.seconds.textContent = String(Math.floor((distance % 60000) / 1000)).padStart(2, "0");
}

async function loadOfficialResults() {
  try {
    const response = await fetch(`./results.json?t=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Results data unavailable");
    const data = await response.json();
    if (!data || !Array.isArray(data.results) || !Array.isArray(data.constituencies)) {
      throw new Error("Results data has an invalid format");
    }
    electionData = data;
    renderAll();
  } catch (error) {
    elements.updated.textContent = "Unable to load results data";
    elements.badge.textContent = "DATA UNAVAILABLE";
  }
}

function renderAll() {
  if (!electionData) return;
  renderNationalResults(electionData.results);
  renderConstituencyFilter(electionData.constituencies);
  renderStations();
  elements.badge.textContent = electionData.status === "official"
    ? "OFFICIAL IEC RESULTS"
    : electionData.status === "provisional" ? "PROVISIONAL — VERIFY" : "AWAITING OFFICIAL DATA";
  elements.updated.textContent = electionData.updated
    ? formatDate(electionData.updated)
    : "Awaiting official publication";
  if (electionData.sourceUrl) {
    try {
      const source = new URL(electionData.sourceUrl);
      if (source.protocol === "https:") elements.officialSource.href = source.href;
    } catch { /* Retain the trusted IEC link if sourceUrl is invalid. */ }
  }
}

function renderNationalResults(results) {
  if (!results.length) {
    elements.national.innerHTML = '<div class="empty-state compact"><p>National candidate totals have not been published in the data file.</p></div>';
    return;
  }
  const total = results.reduce((sum, item) => sum + validVotes(item.votes), 0);
  elements.national.innerHTML = results.map((item, index) => {
    const votes = validVotes(item.votes);
    const percentage = total ? votes / total * 100 : 0;
    return `<article class="result-card">
      <div class="candidate-info"><span class="candidate-number">${index + 1}</span><div><small>CANDIDATE</small><h4>${escapeHtml(item.name)}</h4></div></div>
      <div class="vote-info"><strong>${votes.toLocaleString()}</strong><span>${percentage.toFixed(1)}% · VOTES</span></div>
      <div class="track"><span style="width:${percentage}%"></span></div>
    </article>`;
  }).join("");
}

function renderConstituencyFilter(constituencies) {
  const selected = elements.constituencyFilter.value;
  const options = constituencies.map((area, index) => {
    const name = String(area.name || `Constituency ${index + 1}`);
    return `<option value="${escapeAttribute(name)}">${escapeHtml(name)}</option>`;
  }).join("");
  elements.constituencyFilter.innerHTML = '<option value="">All constituencies</option>' + options;
  if (constituencies.some((area) => area.name === selected)) elements.constituencyFilter.value = selected;
}

function renderStations() {
  const filter = elements.constituencyFilter.value;
  const search = elements.stationSearch.value.trim().toLocaleLowerCase();
  const areas = electionData.constituencies.filter((area) => !filter || area.name === filter);
  let visibleStations = 0;
  let stationTotal = 0;

  const markup = areas.map((area, areaIndex) => {
    const stations = Array.isArray(area.pollingStations) ? area.pollingStations : [];
    stationTotal += stations.length;
    const filteredStations = stations.filter((station) => {
      const haystack = `${station.name || ""} ${station.code || ""}`.toLocaleLowerCase();
      return !search || haystack.includes(search);
    });
    visibleStations += filteredStations.length;
    if (!filteredStations.length) return "";
    return `<section class="constituency-panel">
      <div class="constituency-heading"><div><p class="eyebrow">CONSTITUENCY</p><h3>${escapeHtml(area.name || `Constituency ${areaIndex + 1}`)}</h3></div><span>${filteredStations.length} ${filteredStations.length === 1 ? "STATION" : "STATIONS"}</span></div>
      ${renderStationTable(filteredStations, electionData.results)}
    </section>`;
  }).join("");

  elements.coverage.textContent = `${visibleStations} of ${stationTotal} listed polling stations shown`;
  elements.constituencies.innerHTML = markup || '<div class="empty-state"><strong>No matching polling stations</strong><p>Try a different search or constituency. An empty result does not indicate zero votes.</p></div>';
}

function renderStationTable(stations, candidates) {
  const headers = candidates.map((candidate) => `<th scope="col">${escapeHtml(candidate.name)}</th>`).join("");
  const rows = stations.map((station, index) => {
    const stationResults = Array.isArray(station.results) ? station.results : [];
    const cells = candidates.map((candidate) => {
      const result = stationResults.find((item) => item.name === candidate.name);
      return `<td>${result && Number.isFinite(Number(result.votes)) ? validVotes(result.votes).toLocaleString() : "—"}</td>`;
    }).join("");
    const label = station.name || station.code || `Polling station ${index + 1}`;
    return `<tr><th scope="row"><strong>${escapeHtml(label)}</strong>${station.code ? `<span>${escapeHtml(station.code)}</span>` : ""}</th>${cells || '<td class="no-candidate-data">Candidate totals not supplied</td>'}</tr>`;
  }).join("");
  return `<div class="table-scroll" role="region" aria-label="Polling station results" tabindex="0"><table class="station-table"><thead><tr><th scope="col">POLLING STATION</th>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function validVotes(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unrecognized update time" : date.toLocaleString();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function escapeAttribute(value) { return escapeHtml(value); }

elements.constituencyFilter.addEventListener("change", renderStations);
elements.stationSearch.addEventListener("input", renderStations);
updateCountdown();
setInterval(updateCountdown, 1000);
loadOfficialResults();
setInterval(loadOfficialResults, REFRESH_INTERVAL_MS);
