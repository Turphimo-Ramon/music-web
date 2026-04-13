// ─── MOOD EMOJI MAP ────────────────────────────────────────────
const moodEmoji = {
  Happy: "😊", Sad: "😢", Energetic: "⚡",
  Chill: "🌊", Romantic: "❤️", Focused: "🎯",
  Nostalgic: "🌙", Angry: "🔥"
};

// ─── SELECT MOOD ────────────────────────────────────────────────
function selectMood(btn) {
  document.querySelectorAll(".mood-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("mood").value = btn.dataset.mood;
}

// ─── LOCAL STORAGE HELPERS ─────────────────────────────────────
function getEntries() {
  return JSON.parse(localStorage.getItem("soundlog_entries") || "[]");
}

function saveEntries(entries) {
  localStorage.setItem("soundlog_entries", JSON.stringify(entries));
}

// ─── RENDER ENTRIES ─────────────────────────────────────────────
function renderEntries(filter = "") {
  const list     = document.getElementById("entriesList");
  const emptyMsg = document.getElementById("emptyMsg");
  const mood     = document.getElementById("moodFilter").value;
  let entries    = getEntries();

  // Apply search & mood filter
  if (filter) {
    const q = filter.toLowerCase();
    entries = entries.filter(e =>
      e.song.toLowerCase().includes(q) ||
      e.artist.toLowerCase().includes(q)
    );
  }
  if (mood) {
    entries = entries.filter(e => e.mood === mood);
  }

  list.innerHTML = "";

  if (entries.length === 0) {
    emptyMsg.style.display = "block";
    return;
  }
  emptyMsg.style.display = "none";

  // Newest first
  [...entries].reverse().forEach(entry => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.dataset.id = entry.id;

    const emoji = moodEmoji[entry.mood] || "🎵";
    const date  = new Date(entry.date).toLocaleDateString("en-GB", {
      day: "2-digit", month: "short", year: "numeric"
    });

    card.innerHTML = `
      <div class="entry-icon">${emoji}</div>
      <div class="entry-body">
        <div class="entry-title">${escHtml(entry.song)}</div>
        <div class="entry-artist">${escHtml(entry.artist)} &middot; ${escHtml(entry.genre)}</div>
        ${entry.note ? `<div class="entry-note">"${escHtml(entry.note)}"</div>` : ""}
      </div>
      <div class="entry-meta">
        <span class="mood-badge">${entry.mood || "—"}</span>
        <span class="entry-date">${date}</span>
        <button class="delete-btn" onclick="deleteEntry('${entry.id}')" title="Remove">✕</button>
      </div>
    `;
    list.appendChild(card);
  });
}

// ─── FILTER ─────────────────────────────────────────────────────
function filterEntries() {
  const q = document.getElementById("searchInput").value;
  renderEntries(q);
}

// ─── DELETE ENTRY ───────────────────────────────────────────────
function deleteEntry(id) {
  const entries = getEntries().filter(e => e.id !== id);
  saveEntries(entries);
  renderEntries(document.getElementById("searchInput").value);
  showToast("Entry removed");
}

// ─── FORM SUBMIT (client-side save + PHP fallback) ──────────────
document.getElementById("songForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const song   = document.getElementById("song").value.trim();
  const artist = document.getElementById("artist").value.trim();
  const genre  = document.getElementById("genre").value;
  const mood   = document.getElementById("mood").value;
  const note   = document.getElementById("note").value.trim();

  if (!mood) {
    showToast("Please pick a mood ↑");
    return;
  }

  const entry = {
    id:     crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    song, artist, genre, mood, note,
    date:   new Date().toISOString()
  };

  const entries = getEntries();
  entries.push(entry);
  saveEntries(entries);

  renderEntries();
  this.reset();
  document.querySelectorAll(".mood-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("mood").value = "";

  showToast("Track saved ♪");

  // Also submit to PHP for server-side logging
  submitToPhp(entry);
});

// ─── PHP SUBMISSION (async, non-blocking) ───────────────────────
function submitToPhp(entry) {
  const data = new FormData();
  Object.entries(entry).forEach(([k, v]) => data.append(k, v));

  fetch("save_entry.php", { method: "POST", body: data })
    .then(res => res.text())
    .catch(() => {/* PHP not available in static preview */});
}

// ─── TOAST NOTIFICATION ─────────────────────────────────────────
function showToast(msg) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

// ─── ESCAPE HTML ────────────────────────────────────────────────
function escHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

// ─── INIT ───────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderEntries();
});
