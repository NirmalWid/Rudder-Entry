const infraMap = {
  "Monitoring - Cloud": "LCMO",
  "Infrastructure - Cloud": "LCCI",
  "Shrewd - Cloud": "LCSH",
  "Oculys - Cloud": "LCOC",
  "Treat - Cloud": "LCTR",
  "ITWH - Cloud": "LCIT",
  "BCARE - Cloud": "LCBC",
  "Hicom - Cloud": "LCHI",
  "PremierIT - Cloud": "LCPR",
  "MCAP - Cloud": "LCMC",
  "MyPathway - Cloud": "LCMY",
  "Synopsis - Cloud": "LCSY",
  "Cayote - Cloud": "LCCA",
  "Barracuda": "LBAA",
  "XDR Monitoring": "LXDR",
  "Vulnerability Management": "LVMA",
  "Security Audits": "LSAU",
  "Meetings": "LMEE",
  "Documentation": "LDOC",
  "Knowledge Transfer": "LKTR",
  "New acquisitions": "INAC",
  "Ticket queue checking": "ITQC",
  "Enter/ Approve NetSuite entries": "IEAN"
};

const DAILY_LIMIT = 8;

let days = [];
let activeDayId = null;
let dayCounter = 0;

const infraOptions = Object.keys(infraMap);

/* SEARCHABLE DROPDOWN */
function renderInfraOptions(options = infraOptions) {
  const optionsBox = document.getElementById("selectOptions");

  if (!optionsBox) return;

  optionsBox.innerHTML = "";

  if (options.length === 0) {
    optionsBox.innerHTML = `<div class="no-result">No task found</div>`;
    return;
  }

  options.forEach(option => {
    const optionDiv = document.createElement("div");
    optionDiv.className = "select-option";
    optionDiv.innerText = option;

    optionDiv.onclick = () => {
      document.getElementById("infraSearch").value = option;
      document.getElementById("infra").value = option;
      optionsBox.classList.remove("show");
    };

    optionsBox.appendChild(optionDiv);
  });
}

function openInfraDropdown() {
  const optionsBox = document.getElementById("selectOptions");

  renderInfraOptions();
  optionsBox.classList.add("show");
}

function filterInfraOptions() {
  const searchValue = document.getElementById("infraSearch").value.toLowerCase();

  const filteredOptions = infraOptions.filter(option =>
    option.toLowerCase().includes(searchValue)
  );

  document.getElementById("infra").value = "";
  renderInfraOptions(filteredOptions);
  document.getElementById("selectOptions").classList.add("show");
}

document.addEventListener("click", function (event) {
  const customSelect = document.getElementById("customSelect");

  if (!customSelect) return;

  if (!customSelect.contains(event.target)) {
    document.getElementById("selectOptions").classList.remove("show");
  }
});

/* TIME FUNCTIONS */
function parseTime(input) {
  input = input.trim();

  if (!input) return null;

  let hours = 0;
  let minutes = 0;

  if (input.includes(".")) {
    const [h, m] = input.split(".");
    hours = parseInt(h, 10);
    minutes = parseInt(m, 10);
  } else {
    hours = parseInt(input, 10);
    minutes = 0;
  }

  if (isNaN(hours) || isNaN(minutes)) return null;

  const allowedMinutes = [0, 15, 30, 45];

  if (!allowedMinutes.includes(minutes)) return null;

  return hours + minutes / 60;
}

function toHM(decimal) {
  const h = Math.floor(decimal);
  const m = Math.round((decimal - h) * 60);

  return `${h}.${m.toString().padStart(2, "0")}`;
}

function formatDayName(number) {
  return `Day ${number.toString().padStart(2, "0")}`;
}

/* DAY FUNCTIONS */
function addNewDay() {
  dayCounter++;

  const day = {
    id: Date.now(),
    name: formatDayName(dayCounter),
    entries: [],
    total: 0
  };

  days.push(day);
  activeDayId = day.id;

  renderDays();
}

function showAlert(message) {
  document.getElementById("customAlertMessage").innerText = message;
  document.getElementById("customAlert").classList.add("show");
}

function closeAlert() {
  document.getElementById("customAlert").classList.remove("show");
}

function addEntry() {
  if (!activeDayId) {
    addNewDay();
  }

  const infra = document.getElementById("infra").value;
  const rawTime = document.getElementById("time").value.trim();
  const ticket = document.getElementById("ticket").value.trim();
  const subject = document.getElementById("subject").value.trim();

  if (!infra || !rawTime || !subject) {
    showAlert("Task / Project, Time and Subject are required.");
    return;
  }

  const parsedTime = parseTime(rawTime);

  if (parsedTime === null) {
    showAlert("Invalid time format. Example: 3, 2.15, 4.30, 1.45");
    return;
  }

  let output = `${infraMap[infra]}(${rawTime}):`;

  if (ticket) {
    output += `FD#${ticket} `;
  }

  output += subject;

  const day = days.find(d => d.id === activeDayId);

  day.entries.push({
    id: Date.now(),
    text: output,
    time: parsedTime
  });

  day.total += parsedTime;

  clearForm();
  renderDays();
}

let confirmCallback = null;

function showConfirm(message, callback) {
  confirmCallback = callback;

  document.getElementById("customConfirmMessage").innerText = message;
  document.getElementById("customConfirm").classList.add("show");
}

function confirmYes() {
  document.getElementById("customConfirm").classList.remove("show");

  if (confirmCallback) {
    confirmCallback();
    confirmCallback = null;
  }
}

function confirmNo() {
  document.getElementById("customConfirm").classList.remove("show");
  confirmCallback = null;
}


function removeEntry(dayId, entryId) {
  const day = days.find(d => d.id === dayId);
  if (!day) return;

  const entry = day.entries.find(e => e.id === entryId);
  if (!entry) return;

  day.total -= entry.time;
  day.entries = day.entries.filter(e => e.id !== entryId);

  renderDays();
}

function removeDay(dayId) {
  showConfirm("Are you sure you want to remove this day?", function () {
    days = days.filter(d => d.id !== dayId);

    if (activeDayId === dayId) {
      activeDayId = days.length ? days[days.length - 1].id : null;
    }

    renderDays();
  });
}

function setActiveDay(dayId) {
  activeDayId = dayId;
  renderDays();
}

function copyText(text, button) {
  navigator.clipboard.writeText(text);

  button.innerText = "Copied!";
  setTimeout(() => {
    button.innerText = "Copy";
  }, 1000);
}

function clearForm() {
  document.getElementById("infraSearch").value = "";
  document.getElementById("infra").value = "";
  document.getElementById("time").value = "";
  document.getElementById("ticket").value = "";
  document.getElementById("subject").value = "";
}

function clearAll() {
  showConfirm("Are you sure you want to clear all days?", function () {
    days = [];
    activeDayId = null;
    dayCounter = 0;

    addNewDay();
  });
}

function escapeText(text) {
  return text.replace(/'/g, "\\'").replace(/"/g, "&quot;");
}



function renderDays() {
  const daysContainer = document.getElementById("daysContainer");
  daysContainer.innerHTML = "";

  days.forEach(day => {
    const remaining = Math.max(0, DAILY_LIMIT - day.total);

    const dayDiv = document.createElement("div");
    dayDiv.className = `day-container ${day.id === activeDayId ? "active-day" : ""}`;

    dayDiv.innerHTML = `
      <div class="day-header">
        <div>
          <h3>${day.name}</h3>
          <div class="summary ${day.total > DAILY_LIMIT ? "over" : ""}">
            Total Logged: ${toHM(day.total)} | Remaining: ${toHM(remaining)}
          </div>
        </div>

        <div class="day-actions">
          <button class="select-day-btn" onclick="setActiveDay(${day.id})">Use This Day</button>
          <button class="remove-day-btn" onclick="removeDay(${day.id})">Remove Day</button>
        </div>
      </div>

      <div class="entries">
        ${
          day.entries.length === 0
            ? `<div class="empty-text">No entries added yet.</div>`
            : day.entries.map((entry, index) => `
                <div class="entry">
                  <div class="entry-text">
                    <span class="entry-number">${index + 1}.</span>
                    ${entry.text}
                  </div>

                  <div class="entry-actions">
                    <button class="copy-btn" onclick="copyText('${escapeText(entry.text)}', this)">Copy</button>
                    <button class="delete-entry-btn" onclick="removeEntry(${day.id}, ${entry.id})">X</button>
                  </div>
                </div>
              `).join("")
        }
      </div>
    `;

    daysContainer.appendChild(dayDiv);
  });
}

renderInfraOptions();
addNewDay();

document.getElementById("currentYear").innerText = new Date().getFullYear();