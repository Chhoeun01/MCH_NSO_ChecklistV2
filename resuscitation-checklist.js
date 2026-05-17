const STORAGE_KEY = "maxicare-resuscitation-checklists";
const SESSION_KEY = "maxicare-resuscitation-role";
const TEMPLATE_KEY = "maxicare-resuscitation-checklist-template";
const DEPARTMENTS_KEY = "maxicare-resuscitation-departments";
const ROOMS_KEY = "maxicare-resuscitation-rooms";
const STAFF_CODE = "maxicare";
const ADMIN_CODES = ["539858", "rumaney", "ceo"];
const GOOGLE_SHEET_ID = "1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0";
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyADjTdDp1d91MwOx9RNM_xdj99wMLAnq8G_Tn0Po3mp8SZaCp7hp9eQBXE0PFYcbTN/exec";
const ADMIN_REFRESH_MS = 5000;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DEFAULT_DEPARTMENTS = ["Resuscitation Room", "Emergency cart", "Emergency", "Pediatric Ward", "OPD", "ICU", "NICU"];
const DEFAULT_ROOMS = ["Resuscitation Room", "Emergency cart", "Emergency Room", "Pediatric Ward", "ICU", "NICU"];

const DEFAULT_CHECKLIST_ITEMS = [
  { section: "Resuscitation Room", no: "1", item: "Stethoscope", amount: "1" },
  { section: "Resuscitation Room", no: "2", item: "Suction", amount: "1" },
  { section: "Resuscitation Room", no: "3", item: "Infusion pump (B-Braund)", amount: "2" },
  { section: "Resuscitation Room", no: "4", item: "Flash light", amount: "1" },
  { section: "Resuscitation Room", no: "5", item: "Nipple nut", amount: "1" },
  { section: "Resuscitation Room", no: "6", item: "Adaptor O2", amount: "1" },
  { section: "Resuscitation Room", no: "7", item: "monitor philips MS450", amount: "1" },
  { section: "Resuscitation Room", no: "8", item: "Defibrillator Philips", amount: "1" },
  { section: "Resuscitation Room", no: "9", item: "Ventilator Mobile", amount: "1" },
  { section: "Resuscitation Room", no: "10", item: "Record Code 8", amount: "1" },
  { section: "Emergency cart", no: "1", item: "Code NO", amount: "" },
  { section: "Emergency cart", no: "2", item: "Ambubag with silicone Mask (Adult)", amount: "1" },
  { section: "Emergency cart", no: "3", item: "Ambubag with silicone Mask (Pediatric)", amount: "1" },
  { section: "Emergency cart", no: "4", item: "Oxygen Extension", amount: "2" },
  { section: "Emergency cart", no: "5", item: "Aquapack 340 ml", amount: "1" },
  { section: "Emergency cart", no: "6", item: "Oxygen cannula (Adult)", amount: "1" },
  { section: "Emergency cart", no: "7", item: "Oxygen cannula (Pediatric)", amount: "1" },
  { section: "Emergency cart", no: "8", item: "Oxygen Mask with bag (Adult)", amount: "1" },
  { section: "Emergency cart", no: "9", item: "Oxygen Mask with bag (Pediatric)", amount: "1" },
  { section: "Emergency cart", no: "10", item: "Areomask Adult", amount: "1" },
  { section: "Emergency cart", no: "11", item: "Areomask Pediatric", amount: "1" },
  { section: "Emergency cart", no: "12", item: "Suction set NO 12,14", amount: "2,2" },
  { section: "Emergency cart", no: "13", item: "Bettery", amount: "1" },
  { section: "Emergency cart", no: "14", item: "laryngo scope", amount: "1" },
  { section: "Emergency cart", no: "15", item: "clock", amount: "1" },
  { section: "Emergency cart", no: "16", item: "Electrod (Reddot)", amount: "5" },
  { section: "Emergency cart", no: "17", item: "set Oxylog Ventilator", amount: "1" },
];

const state = {
  records: loadRecords(),
  checklistItems: loadChecklistItems(),
  departments: loadDepartments(),
  rooms: loadRooms(),
  role: sessionStorage.getItem(SESSION_KEY) || "",
  activeView: "checklistView",
  search: "",
  timer: null,
};

const els = {
  accessScreen: document.getElementById("accessScreen"),
  accessForm: document.getElementById("accessForm"),
  accessCode: document.getElementById("accessCode"),
  navButtons: document.querySelectorAll(".nav-button"),
  views: document.querySelectorAll(".view"),
  viewTitle: document.getElementById("viewTitle"),
  roleBadge: document.getElementById("roleBadge"),
  statusText: document.getElementById("statusText"),
  statusDetail: document.getElementById("statusDetail"),
  form: document.getElementById("checklistForm"),
  checklistBody: document.getElementById("checklistBody"),
  monthInput: document.getElementById("monthInput"),
  yearInput: document.getElementById("yearInput"),
  roomInput: document.getElementById("roomInput"),
  departmentInput: document.getElementById("departmentInput"),
  submitShiftInput: document.getElementById("submitShiftInput"),
  signInput: document.getElementById("signInput"),
  submitDateInput: document.getElementById("submitDateInput"),
  generalNotes: document.getElementById("generalNotes"),
  monthFilter: document.getElementById("monthFilter"),
  yearFilter: document.getElementById("yearFilter"),
  kpiGrid: document.getElementById("kpiGrid"),
  completionDonut: document.getElementById("completionDonut"),
  completionLegend: document.getElementById("completionLegend"),
  missingBars: document.getElementById("missingBars"),
  dailyBars: document.getElementById("dailyBars"),
  sectionBars: document.getElementById("sectionBars"),
  dailyShiftChart: document.getElementById("dailyShiftChart"),
  shiftShareDonut: document.getElementById("shiftShareDonut"),
  shiftShareLegend: document.getElementById("shiftShareLegend"),
  monthlyTrendChart: document.getElementById("monthlyTrendChart"),
  locationCompareBars: document.getElementById("locationCompareBars"),
  yearlyTrendChart: document.getElementById("yearlyTrendChart"),
  departmentCompareBars: document.getElementById("departmentCompareBars"),
  recordsBody: document.getElementById("recordsBody"),
  searchInput: document.getElementById("searchInput"),
  itemForm: document.getElementById("itemForm"),
  itemEditId: document.getElementById("itemEditId"),
  itemSectionInput: document.getElementById("itemSectionInput"),
  itemNoInput: document.getElementById("itemNoInput"),
  itemNameInput: document.getElementById("itemNameInput"),
  itemAmountInput: document.getElementById("itemAmountInput"),
  saveItemBtn: document.getElementById("saveItemBtn"),
  cancelItemEditBtn: document.getElementById("cancelItemEditBtn"),
  resetItemsBtn: document.getElementById("resetItemsBtn"),
  itemListBody: document.getElementById("itemListBody"),
  departmentForm: document.getElementById("departmentForm"),
  departmentEditIndex: document.getElementById("departmentEditIndex"),
  departmentNameInput: document.getElementById("departmentNameInput"),
  saveDepartmentBtn: document.getElementById("saveDepartmentBtn"),
  cancelDepartmentEditBtn: document.getElementById("cancelDepartmentEditBtn"),
  departmentListBody: document.getElementById("departmentListBody"),
  roomForm: document.getElementById("roomForm"),
  roomEditIndex: document.getElementById("roomEditIndex"),
  roomNameInput: document.getElementById("roomNameInput"),
  saveRoomBtn: document.getElementById("saveRoomBtn"),
  cancelRoomEditBtn: document.getElementById("cancelRoomEditBtn"),
  roomListBody: document.getElementById("roomListBody"),
  refreshBtn: document.getElementById("refreshBtn"),
  printBtn: document.getElementById("printBtn"),
  exportBtn: document.getElementById("exportBtn"),
  clearBtn: document.getElementById("clearBtn"),
  logoutBtn: document.getElementById("logoutBtn"),
  toast: document.getElementById("toast"),
};

const viewTitles = {
  checklistView: "Staff Checklist",
  dashboardView: "Admin Dashboard",
  recordsView: "Submitted Reports",
  manageView: "Checklist Management",
};

init();

function init() {
  renderMonthInputs();
  renderRoomOptions();
  renderDepartmentOptions();
  renderChecklistSectionOptions();
  renderChecklistRows();
  applyRole();
  bindEvents();
  render();
  if (state.role === "admin") {
    startAutoRefresh();
  }
}

function bindEvents() {
  els.accessForm.addEventListener("submit", handleAccess);
  els.navButtons.forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  els.form.addEventListener("submit", saveChecklist);
  els.monthFilter.addEventListener("change", renderDashboard);
  els.yearFilter.addEventListener("change", renderDashboard);
  els.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    renderRecords();
  });
  els.refreshBtn.addEventListener("click", () => refreshFromGoogleSheet(false));
  els.printBtn.addEventListener("click", () => window.print());
  els.exportBtn.addEventListener("click", exportCsv);
  els.clearBtn.addEventListener("click", clearLocal);
  els.logoutBtn.addEventListener("click", logout);
  els.recordsBody.addEventListener("click", handleRecordAction);
  els.itemForm.addEventListener("submit", saveChecklistItem);
  els.itemListBody.addEventListener("click", handleChecklistItemAction);
  els.cancelItemEditBtn.addEventListener("click", resetItemForm);
  els.resetItemsBtn.addEventListener("click", resetDefaultItems);
  els.departmentForm.addEventListener("submit", saveDepartment);
  els.departmentListBody.addEventListener("click", handleDepartmentAction);
  els.cancelDepartmentEditBtn.addEventListener("click", resetDepartmentForm);
  els.roomForm.addEventListener("submit", saveRoom);
  els.roomListBody.addEventListener("click", handleRoomAction);
  els.cancelRoomEditBtn.addEventListener("click", resetRoomForm);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.role === "admin") {
      refreshFromGoogleSheet(true);
    }
  });
}

function handleAccess(event) {
  event.preventDefault();
  const code = els.accessCode.value.trim().toLowerCase();
  if (ADMIN_CODES.includes(code)) {
    setRole("admin");
    showToast("Admin dashboard unlocked.");
    return;
  }
  if (code === STAFF_CODE) {
    setRole("staff");
    showToast("Staff checklist opened.");
    return;
  }
  showToast("Access code is not correct.");
}

function setRole(role) {
  state.role = role;
  sessionStorage.setItem(SESSION_KEY, role);
  applyRole();
  setView(role === "admin" ? "dashboardView" : "checklistView");
  if (role === "admin") {
    startAutoRefresh();
    refreshFromGoogleSheet(true);
  }
}

function applyRole() {
  els.accessScreen.classList.toggle("hidden", Boolean(state.role));
  els.roleBadge.textContent = state.role === "admin" ? "Admin Access" : "Staff Access";
  els.navButtons.forEach((button) => {
    const allowed = button.dataset.role === "all" || button.dataset.role === state.role;
    button.style.display = allowed ? "" : "none";
  });
  els.refreshBtn.style.display = state.role === "admin" ? "" : "none";
  els.printBtn.style.display = state.role === "admin" ? "" : "none";
  els.exportBtn.style.display = state.role === "admin" ? "" : "none";
  els.clearBtn.style.display = state.role === "admin" ? "" : "none";
}

function setView(viewId) {
  if (state.role !== "admin" && viewId !== "checklistView") return;
  state.activeView = viewId;
  els.views.forEach((view) => view.classList.toggle("active", view.id === viewId));
  els.navButtons.forEach((button) => button.classList.toggle("active", button.dataset.view === viewId));
  els.viewTitle.textContent = viewTitles[viewId] || "Resuscitation Checklist";
  render();
}

function renderMonthInputs() {
  const now = new Date();
  els.monthInput.innerHTML = MONTHS.map((month, index) => `<option ${index === now.getMonth() ? "selected" : ""}>${month}</option>`).join("");
  els.yearInput.value = now.getFullYear();
  els.submitDateInput.value = toDateInputValue(now);
  els.monthFilter.innerHTML = ["All Months", ...MONTHS].map((month) => `<option>${month}</option>`).join("");
  renderYearFilter();
}

function renderYearFilter() {
  const current = new Date().getFullYear();
  const years = [...new Set([current, ...state.records.map((record) => Number(record.year)).filter(Boolean)])].sort((a, b) => b - a);
  els.yearFilter.innerHTML = ["All Years", ...years].map((year) => `<option>${year}</option>`).join("");
}

function renderDepartmentOptions() {
  const selected = els.departmentInput.value || state.departments[0] || "";
  els.departmentInput.innerHTML = state.departments.map((department) => `<option>${escapeHtml(department)}</option>`).join("");
  if (state.departments.includes(selected)) {
    els.departmentInput.value = selected;
  }
  renderChecklistSectionOptions();
}

function renderChecklistSectionOptions() {
  const selected = els.itemSectionInput.value || state.departments[0] || "";
  els.itemSectionInput.innerHTML = state.departments.map((department) => `<option>${escapeHtml(department)}</option>`).join("");
  if (state.departments.includes(selected)) {
    els.itemSectionInput.value = selected;
  }
}

function renderRoomOptions() {
  const selected = els.roomInput.value || state.rooms[0] || "";
  els.roomInput.innerHTML = state.rooms.map((room) => `<option>${escapeHtml(room)}</option>`).join("");
  if (state.rooms.includes(selected)) {
    els.roomInput.value = selected;
  }
}

function renderChecklistRows() {
  let lastSection = "";
  els.checklistBody.innerHTML = state.checklistItems.map((item, index) => {
    const sectionRow = item.section !== lastSection ? `<tr class="section-row"><td colspan="7">${escapeHtml(item.section)}</td></tr>` : "";
    lastSection = item.section;
    return `
      ${sectionRow}
      <tr data-index="${index}">
        <td>${escapeHtml(item.no)}</td>
        <td>${escapeHtml(item.item)}</td>
        <td>${escapeHtml(item.amount)}</td>
        <td class="check-cell"><input type="checkbox" data-field="dayChecked" aria-label="Status ${escapeHtml(item.item)}" /></td>
        <td><input type="text" data-field="dayRemark" placeholder="Remark" /></td>
      </tr>`;
  }).join("");
}

function saveChecklist(event) {
  event.preventDefault();
  const rows = [...els.checklistBody.querySelectorAll("tr[data-index]")];
  const items = rows.map((row) => {
    const base = state.checklistItems[Number(row.dataset.index)];
    return {
      ...base,
      dayChecked: row.querySelector('[data-field="dayChecked"]').checked,
      dayRemark: row.querySelector('[data-field="dayRemark"]').value.trim(),
      nightChecked: false,
      nightRemark: "",
    };
  });
  const record = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    savedAt: new Date().toISOString(),
    month: els.monthInput.value,
    year: Number(els.yearInput.value),
    room: els.roomInput.value,
    department: els.departmentInput.value,
    submitShift: els.submitShiftInput.value,
    signName: els.signInput.value.trim(),
    submitDate: els.submitDateInput.value,
    generalNotes: els.generalNotes.value.trim(),
    items,
  };
  state.records = mergeRecords([record, ...state.records]);
  saveRecords();
  const sentToSheet = sendToGoogleSheet({ action: "save", record });
  resetForm();
  render();
  showToast(sentToSheet ? "Checklist saved and sent to Google Sheet." : "Checklist saved locally. Add Apps Script /exec URL to save in Google Sheet.");
}

function resetForm() {
  els.signInput.value = "";
  els.submitShiftInput.value = "Day Shift";
  els.generalNotes.value = "";
  els.checklistBody.querySelectorAll("input").forEach((input) => {
    if (input.type === "checkbox") input.checked = false;
    else input.value = "";
  });
}

function render() {
  updateStatus();
  renderYearFilter();
  if (state.activeView === "dashboardView") renderDashboard();
  if (state.activeView === "recordsView") renderRecords();
  if (state.activeView === "manageView") {
    renderChecklistItemManager();
    renderRoomManager();
    renderDepartmentManager();
  }
}

function updateStatus() {
  const latest = state.records[0];
  if (!latest) {
    els.statusText.textContent = "No reports";
    els.statusDetail.textContent = "Submit the first resuscitation checklist.";
    return;
  }
  const summary = summarizeRecord(latest);
  els.statusText.textContent = `${summary.completion}% complete`;
  els.statusDetail.textContent = `${latest.submitDate || latest.month + " " + latest.year}, ${summary.issues} issue(s).`;
}

function getFilteredRecords() {
  return state.records.filter((record) => {
    const monthOk = els.monthFilter.value === "All Months" || record.month === els.monthFilter.value;
    const yearOk = els.yearFilter.value === "All Years" || String(record.year) === els.yearFilter.value;
    return monthOk && yearOk;
  });
}

function renderDashboard() {
  const records = getFilteredRecords();
  const latest = records[0] || null;
  const summaries = records.map(summarizeRecord);
  const avgCompletion = summaries.length ? Math.round(average(summaries.map((item) => item.completion))) : 0;
  const totalIssues = summaries.reduce((sum, item) => sum + item.issues, 0);
  const dayComplete = summaries.length ? Math.round(average(summaries.map((item) => item.dayCompletion))) : 0;

  els.kpiGrid.innerHTML = [
    ["Total Reports", records.length, "Submitted checklists"],
    ["Readiness Rate", `${avgCompletion}%`, "Average completion"],
    ["Open Issues", totalIssues, "Unchecked or remark items"],
    ["Latest Sign Name", latest ? latest.signName : "-", "Most recent submission"],
  ].map(([label, value, note]) => `
    <article class="kpi-card">
      <span>${label}</span>
      <strong>${value}</strong>
      <small>${note}</small>
    </article>
  `).join("");

  renderCompletionDonut(avgCompletion, dayComplete);
  renderMissingBars(records);
  renderDailyBars(records);
  renderSectionBars(latest);
  renderDashboardGraphics(records);
}

function renderCompletionDonut(total, status) {
  els.completionDonut.style.background = `conic-gradient(var(--brand) ${total * 3.6}deg, var(--line) 0deg)`;
  els.completionDonut.querySelector("span").textContent = `${total}%`;
  els.completionLegend.innerHTML = [
    ["Overall", total, "var(--brand)"],
    ["Status", status, "var(--blue)"],
    ["Open", Math.max(0, 100 - status), "var(--warn)"],
  ].map(([label, value, color]) => `
    <div class="legend-item"><span><i class="dot" style="background:${color}"></i> ${label}</span><strong>${value}%</strong></div>
  `).join("");
}

function renderMissingBars(records) {
  const counts = new Map();
  records.forEach((record) => {
    record.items.forEach((item) => {
      const issueCount = Number(!item.dayChecked) + Number(Boolean(item.dayRemark));
      if (issueCount) counts.set(item.item, (counts.get(item.item) || 0) + issueCount);
    });
  });
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  renderBars(els.missingBars, rows.length ? rows : [["No issues", 0]], "var(--danger)");
}

function renderDailyBars(records) {
  const counts = new Map();
  records.forEach((record) => {
    const day = new Date(record.savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    counts.set(day, (counts.get(day) || 0) + 1);
  });
  const rows = [...counts.entries()].slice(-14);
  const max = Math.max(1, ...rows.map((row) => row[1]));
  els.dailyBars.innerHTML = (rows.length ? rows : [["No data", 0]]).map(([label, value]) => `
    <div class="vbar" title="${escapeHtml(label)}: ${value}">
      <strong>${value}</strong>
      <div class="vfill" style="height:${Math.max(4, (value / max) * 170)}px"></div>
      <span>${escapeHtml(label)}</span>
    </div>
  `).join("");
}

function renderSectionBars(record) {
  if (!record) {
    renderBars(els.sectionBars, [["No data", 0]], "var(--brand)");
    return;
  }
  const sections = groupBy(record.items, "section");
  const rows = Object.entries(sections).map(([section, items]) => {
    const done = items.reduce((sum, item) => sum + Number(item.dayChecked), 0);
    return [section, Math.round((done / items.length) * 100)];
  });
  renderBars(els.sectionBars, rows, "var(--brand)");
}

function renderDashboardGraphics(records) {
  const allRecords = records.length ? records : state.records;
  renderDailyShiftChart(allRecords);
  renderStatusShareDonut(allRecords);
  renderMonthlyTrendChart(allRecords);
  renderYearlyTrendChart(allRecords);
  renderCompletionByGroup(els.locationCompareBars, allRecords, "room", "var(--brand)");
  renderCompletionByGroup(els.departmentCompareBars, allRecords, "department", "var(--blue)");
}

function renderDailyShiftChart(records) {
  const rows = buildPeriodSummaries(records, "day").slice(-14);
  renderComboChart(els.dailyShiftChart, rows, {
    barKey: "reports",
    lines: [
      { key: "dayCompletion", color: "#0f766e", label: "Day" },
      { key: "completion", color: "#d97706", label: "Overall" },
    ],
  });
}

function renderMonthlyTrendChart(records) {
  const rows = buildPeriodSummaries(records, "month").slice(-12);
  renderComboChart(els.monthlyTrendChart, rows, {
    barKey: "reports",
    lines: [
      { key: "completion", color: "#0f766e", label: "Completion" },
      { key: "issueRate", color: "#b42318", label: "Issue rate" },
    ],
  });
}

function renderYearlyTrendChart(records) {
  const rows = buildPeriodSummaries(records, "year").slice(-6);
  renderComboChart(els.yearlyTrendChart, rows, {
    barKey: "reports",
    lines: [
      { key: "completion", color: "#0f766e", label: "Completion" },
      { key: "dayCompletion", color: "#2f74b5", label: "Day" },
      { key: "issueRate", color: "#b42318", label: "Issue rate" },
    ],
  });
}

function renderStatusShareDonut(records) {
  const summaries = records.map(summarizeRecord);
  const status = summaries.length ? Math.round(average(summaries.map((item) => item.dayCompletion))) : 0;
  const open = Math.max(0, 100 - status);
  els.shiftShareDonut.style.background = `conic-gradient(var(--blue) ${status * 3.6}deg, var(--warn) 0deg)`;
  els.shiftShareDonut.querySelector("span").textContent = `${status}%`;
  els.shiftShareLegend.innerHTML = [
    ["Status yes", `${status}%`, "var(--blue)"],
    ["Status no", `${open}%`, "var(--warn)"],
  ].map(([label, value, color]) => `
    <div class="legend-item"><span><i class="dot" style="background:${color}"></i> ${label}</span><strong>${value}</strong></div>
  `).join("");
}

function renderCompletionByGroup(container, records, key, color) {
  const groups = groupBy(records, key);
  const rows = Object.entries(groups).map(([label, groupRecords]) => {
    const completion = Math.round(average(groupRecords.map((record) => summarizeRecord(record).completion)));
    return [label || "Not set", completion];
  }).sort((a, b) => b[1] - a[1]).slice(0, 8);
  renderBars(container, rows.length ? rows : [["No data", 0]], color);
}

function buildPeriodSummaries(records, mode) {
  const groups = {};
  records.forEach((record) => {
    const key = getPeriodKey(record, mode);
    groups[key.sortKey] = groups[key.sortKey] || { label: key.label, records: [] };
    groups[key.sortKey].records.push(record);
  });
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)).map(([, group]) => {
    const summaries = group.records.map(summarizeRecord);
    const avgIssues = average(summaries.map((item) => item.issues));
    const itemCount = average(group.records.map((record) => Math.max(1, record.items.length * 2)));
    return {
      label: group.label,
      reports: group.records.length,
      completion: Math.round(average(summaries.map((item) => item.completion))),
      dayCompletion: Math.round(average(summaries.map((item) => item.dayCompletion))),
      issueRate: Math.round((avgIssues / itemCount) * 100),
    };
  });
}

function getPeriodKey(record, mode) {
  const base = record.submitDate ? new Date(`${record.submitDate}T00:00:00`) : new Date(record.savedAt);
  const date = Number.isNaN(base.getTime()) ? new Date() : base;
  if (mode === "year") {
    return { sortKey: String(date.getFullYear()), label: String(date.getFullYear()) };
  }
  if (mode === "month") {
    const sortKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { sortKey, label: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }) };
  }
  const sortKey = date.toISOString().slice(0, 10);
  return { sortKey, label: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) };
}

function renderComboChart(container, rows, options) {
  if (!container) return;
  if (!rows.length) {
    container.innerHTML = `<div class="empty-chart">No data</div>`;
    return;
  }

  const width = 760;
  const height = 280;
  const padding = { top: 24, right: 22, bottom: 48, left: 42 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxBar = Math.max(1, ...rows.map((row) => Number(row[options.barKey] || 0)));
  const step = chartWidth / Math.max(1, rows.length - 1);
  const barWidth = Math.max(10, Math.min(28, chartWidth / rows.length / 2.8));
  const xFor = (index) => padding.left + (rows.length === 1 ? chartWidth / 2 : index * step);
  const yPercent = (value) => padding.top + chartHeight - (Math.max(0, Math.min(100, Number(value))) / 100) * chartHeight;
  const yBar = (value) => padding.top + chartHeight - (Number(value) / maxBar) * chartHeight;
  const grid = [0, 25, 50, 75, 100].map((tick) => {
    const y = yPercent(tick);
    return `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" class="chart-grid-line" /><text x="8" y="${y + 4}" class="chart-axis-label">${tick}</text>`;
  }).join("");
  const bars = rows.map((row, index) => {
    const x = xFor(index) - barWidth / 2;
    const y = yBar(row[options.barKey]);
    const h = padding.top + chartHeight - y;
    return `<rect x="${x}" y="${y}" width="${barWidth}" height="${Math.max(2, h)}" rx="3" class="combo-bar"><title>${row.label}: ${row[options.barKey]} report(s)</title></rect>`;
  }).join("");
  const labels = rows.map((row, index) => `<text x="${xFor(index)}" y="${height - 18}" text-anchor="middle" class="chart-axis-label">${escapeHtml(row.label)}</text>`).join("");
  const lines = options.lines.map((line) => {
    const points = rows.map((row, index) => `${xFor(index)},${yPercent(row[line.key])}`).join(" ");
    const dots = rows.map((row, index) => `<circle cx="${xFor(index)}" cy="${yPercent(row[line.key])}" r="3.5" fill="${line.color}"><title>${line.label}: ${row[line.key]}%</title></circle>`).join("");
    return `<polyline points="${points}" fill="none" stroke="${line.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />${dots}`;
  }).join("");
  const legend = options.lines.map((line, index) => {
    const x = padding.left + index * 132;
    return `<g><line x1="${x}" y1="14" x2="${x + 22}" y2="14" stroke="${line.color}" stroke-width="4" stroke-linecap="round" /><text x="${x + 30}" y="18" class="chart-axis-label">${escapeHtml(line.label)}</text></g>`;
  }).join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Dashboard chart">
      ${grid}
      ${bars}
      ${lines}
      ${labels}
      ${legend}
    </svg>
  `;
}

function renderBars(container, rows, color) {
  const max = Math.max(1, ...rows.map((row) => Number(row[1])));
  container.innerHTML = rows.map(([label, value]) => `
    <div class="bar-row">
      <span>${escapeHtml(label)}</span>
      <div class="track"><div class="fill" style="width:${(Number(value) / max) * 100}%; background:${color}"></div></div>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function renderRecords() {
  const records = state.records.filter((record) => {
    const text = `${record.month} ${record.year} ${record.room} ${record.department || ""} ${record.submitShift || ""} ${record.signName} ${record.generalNotes}`.toLowerCase();
    return !state.search || text.includes(state.search);
  });
  els.recordsBody.innerHTML = records.length ? records.map((record) => {
    const summary = summarizeRecord(record);
    return `
      <tr>
        <td>${formatDate(record.savedAt)}</td>
        <td>${escapeHtml(formatSubmitDate(record.submitDate))}</td>
        <td>${escapeHtml(record.month)}</td>
        <td>${record.year}</td>
        <td>${escapeHtml(record.room)}</td>
        <td>${escapeHtml(record.department || "")}</td>
        <td>${record.submitShift === "Day Shift" ? "Yes" : ""}</td>
        <td>${record.submitShift === "Night Shift" ? "Yes" : ""}</td>
        <td>${escapeHtml(record.signName)}</td>
        <td>${summary.dayCompletion}%</td>
        <td>${summary.completion}%</td>
        <td>${summary.issues}</td>
        <td>
          <button class="action-button" data-action="edit" data-id="${record.id}">Edit</button>
          <button class="action-button danger" data-action="delete" data-id="${record.id}">Remove</button>
        </td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="13">No checklist reports yet.</td></tr>`;
}

function handleRecordAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const record = state.records.find((item) => item.id === button.dataset.id);
  if (!record) return;
  if (button.dataset.action === "delete") {
    if (!confirm("Remove this checklist report?")) return;
    state.records = state.records.filter((item) => item.id !== record.id);
    saveRecords();
    sendToGoogleSheet({ action: "delete", id: record.id });
    render();
    showToast("Checklist report removed.");
  }
  if (button.dataset.action === "edit") {
    loadRecordIntoForm(record);
    setView("checklistView");
    showToast("Report loaded for editing. Submit again to save changes.");
  }
}

function loadRecordIntoForm(record) {
  const mergedItems = mergeTemplateWithRecordItems(record.items);
  state.checklistItems = mergedItems.map(({ dayChecked, dayRemark, nightChecked, nightRemark, ...item }) => item);
  saveChecklistItems();
  renderChecklistRows();
  els.monthInput.value = record.month;
  els.yearInput.value = record.year;
  if (record.room && !state.rooms.includes(record.room)) {
    state.rooms.push(record.room);
    saveRooms();
    renderRoomOptions();
  }
  els.roomInput.value = record.room;
  if (record.department && !state.departments.includes(record.department)) {
    state.departments.push(record.department);
    saveDepartments();
    renderDepartmentOptions();
  }
  els.departmentInput.value = record.department || state.departments[0] || "";
  els.submitShiftInput.value = record.submitShift || "Day Shift";
  els.signInput.value = record.signName;
  els.submitDateInput.value = record.submitDate || toDateInputValue(record.savedAt || new Date());
  els.generalNotes.value = record.generalNotes || "";
  const rows = [...els.checklistBody.querySelectorAll("tr[data-index]")];
  rows.forEach((row) => {
    const base = state.checklistItems[Number(row.dataset.index)];
    const item = record.items.find((entry) => entry.item === base.item && entry.section === base.section) || {};
    row.querySelector('[data-field="dayChecked"]').checked = Boolean(item.dayChecked);
    row.querySelector('[data-field="dayRemark"]').value = item.dayRemark || "";
  });
  state.records = state.records.filter((item) => item.id !== record.id);
  saveRecords();
  sendToGoogleSheet({ action: "delete", id: record.id });
}

function renderChecklistItemManager() {
  els.itemListBody.innerHTML = state.checklistItems.map((item) => `
    <tr>
      <td>${escapeHtml(item.section)}</td>
      <td>${escapeHtml(item.no)}</td>
      <td>${escapeHtml(item.item)}</td>
      <td>${escapeHtml(item.amount)}</td>
      <td>
        <button class="action-button" type="button" data-action="edit-item" data-id="${item.id}">Edit</button>
        <button class="action-button danger" type="button" data-action="delete-item" data-id="${item.id}">Delete</button>
      </td>
    </tr>
  `).join("");
}

function renderDepartmentManager() {
  els.departmentListBody.innerHTML = state.departments.map((department, index) => `
    <tr>
      <td>${escapeHtml(department)}</td>
      <td>
        <button class="action-button" type="button" data-action="edit-department" data-index="${index}">Edit</button>
        <button class="action-button danger" type="button" data-action="delete-department" data-index="${index}">Delete</button>
      </td>
    </tr>
  `).join("");
}

function renderRoomManager() {
  els.roomListBody.innerHTML = state.rooms.map((room, index) => `
    <tr>
      <td>${escapeHtml(room)}</td>
      <td>
        <button class="action-button" type="button" data-action="edit-room" data-index="${index}">Edit</button>
        <button class="action-button danger" type="button" data-action="delete-room" data-index="${index}">Delete</button>
      </td>
    </tr>
  `).join("");
}

function saveRoom(event) {
  event.preventDefault();
  const name = els.roomNameInput.value.trim();
  if (!name) {
    showToast("Please enter room/location name.");
    return;
  }
  const duplicate = state.rooms.some((room, index) => {
    return room.toLowerCase() === name.toLowerCase() && String(index) !== els.roomEditIndex.value;
  });
  if (duplicate) {
    showToast("Room/location already exists.");
    return;
  }
  if (els.roomEditIndex.value) {
    state.rooms[Number(els.roomEditIndex.value)] = name;
    showToast("Room/location updated.");
  } else {
    state.rooms.push(name);
    showToast("Room/location added.");
  }
  saveRooms();
  renderRoomOptions();
  renderRoomManager();
  resetRoomForm();
}

function handleRoomAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const room = state.rooms[index];
  if (!room) return;
  if (button.dataset.action === "edit-room") {
    els.roomEditIndex.value = String(index);
    els.roomNameInput.value = room;
    els.saveRoomBtn.textContent = "Update Room";
    showToast("Room/location ready to edit.");
  }
  if (button.dataset.action === "delete-room") {
    if (!confirm(`Delete room/location "${room}"?`)) return;
    state.rooms.splice(index, 1);
    if (!state.rooms.length) state.rooms = [...DEFAULT_ROOMS];
    saveRooms();
    renderRoomOptions();
    renderRoomManager();
    resetRoomForm();
    showToast("Room/location deleted.");
  }
}

function resetRoomForm() {
  els.roomEditIndex.value = "";
  els.roomNameInput.value = "";
  els.saveRoomBtn.textContent = "Add Room / Location";
}

function saveDepartment(event) {
  event.preventDefault();
  const name = els.departmentNameInput.value.trim();
  const editIndex = els.departmentEditIndex.value;
  const oldName = editIndex ? state.departments[Number(editIndex)] : "";
  if (!name) {
    showToast("Please enter department name.");
    return;
  }
  const duplicate = state.departments.some((department, index) => {
    return department.toLowerCase() === name.toLowerCase() && String(index) !== els.departmentEditIndex.value;
  });
  if (duplicate) {
    showToast("Department already exists.");
    return;
  }
  if (editIndex) {
    state.departments[Number(editIndex)] = name;
    state.checklistItems = state.checklistItems.map((item) => item.section === oldName ? { ...item, section: name } : item);
    saveChecklistItems();
    showToast("Department updated.");
  } else {
    state.departments.push(name);
    showToast("Department added.");
  }
  saveDepartments();
  renderDepartmentOptions();
  renderChecklistRows();
  renderDepartmentManager();
  renderChecklistItemManager();
  resetDepartmentForm();
}

function handleDepartmentAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const department = state.departments[index];
  if (!department) return;
  if (button.dataset.action === "edit-department") {
    els.departmentEditIndex.value = String(index);
    els.departmentNameInput.value = department;
    els.saveDepartmentBtn.textContent = "Update Department";
    showToast("Department ready to edit.");
  }
  if (button.dataset.action === "delete-department") {
    if (!confirm(`Delete department "${department}"?`)) return;
    state.departments.splice(index, 1);
    if (!state.departments.length) state.departments = [...DEFAULT_DEPARTMENTS];
    saveDepartments();
    renderDepartmentOptions();
    renderDepartmentManager();
    renderChecklistItemManager();
    resetDepartmentForm();
    showToast("Department deleted.");
  }
}

function resetDepartmentForm() {
  els.departmentEditIndex.value = "";
  els.departmentNameInput.value = "";
  els.saveDepartmentBtn.textContent = "Add Department";
}

function saveChecklistItem(event) {
  event.preventDefault();
  const item = {
    id: els.itemEditId.value || createId(),
    section: els.itemSectionInput.value,
    no: els.itemNoInput.value.trim(),
    item: els.itemNameInput.value.trim(),
    amount: els.itemAmountInput.value.trim(),
  };
  if (!item.no || !item.item) {
    showToast("Please enter item number and item name.");
    return;
  }
  const existingIndex = state.checklistItems.findIndex((entry) => entry.id === item.id);
  if (existingIndex >= 0) {
    state.checklistItems[existingIndex] = item;
  } else {
    state.checklistItems.push(item);
  }
  sortChecklistItems();
  saveChecklistItems();
  renderChecklistRows();
  renderChecklistItemManager();
  resetItemForm();
  showToast(existingIndex >= 0 ? "Checklist item updated." : "Checklist item added.");
}

function handleChecklistItemAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = state.checklistItems.find((entry) => entry.id === button.dataset.id);
  if (!item) return;
  if (button.dataset.action === "edit-item") {
    els.itemEditId.value = item.id;
    els.itemSectionInput.value = item.section;
    els.itemNoInput.value = item.no;
    els.itemNameInput.value = item.item;
    els.itemAmountInput.value = item.amount;
    els.saveItemBtn.textContent = "Update Checklist Item";
    showToast("Checklist item ready to edit.");
  }
  if (button.dataset.action === "delete-item") {
    if (!confirm(`Delete "${item.item}" from checklist?`)) return;
    state.checklistItems = state.checklistItems.filter((entry) => entry.id !== item.id);
    saveChecklistItems();
    renderChecklistRows();
    renderChecklistItemManager();
    showToast("Checklist item deleted.");
  }
}

function resetItemForm() {
  els.itemEditId.value = "";
  els.itemSectionInput.value = state.departments[0] || "";
  els.itemNoInput.value = "";
  els.itemNameInput.value = "";
  els.itemAmountInput.value = "";
  els.saveItemBtn.textContent = "Add Checklist Item";
}

function resetDefaultItems() {
  if (!confirm("Reset checklist items to the original default list?")) return;
  state.checklistItems = cloneDefaultChecklistItems();
  saveChecklistItems();
  renderChecklistRows();
  renderChecklistItemManager();
  resetItemForm();
  showToast("Default checklist restored.");
}

function summarizeRecord(record) {
  const total = Math.max(1, record.items.length);
  const dayDone = record.items.filter((item) => item.dayChecked).length;
  const done = dayDone;
  const issues = record.items.reduce((sum, item) => {
    return sum + Number(!item.dayChecked) + Number(Boolean(item.dayRemark));
  }, 0);
  return {
    completion: Math.round((done / total) * 100),
    dayCompletion: Math.round((dayDone / total) * 100),
    issues,
  };
}

function sendToGoogleSheet(payload) {
  if (!GOOGLE_SCRIPT_URL) return false;
  fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  }).catch(() => showToast("Saved locally, but Google Sheet sync failed."));
  return true;
}

function refreshFromGoogleSheet(silent) {
  if (!GOOGLE_SCRIPT_URL) {
    if (!silent) showToast("Paste your Apps Script /exec URL into GOOGLE_SCRIPT_URL first.");
    return;
  }
  jsonpRequest(`${GOOGLE_SCRIPT_URL}?action=list`).then((payload) => {
    if (payload && payload.records) {
      state.records = mergeRecords(payload.records);
      saveRecords();
      render();
      if (!silent) showToast("Updated from Google Sheet.");
    }
  }).catch(() => {
    if (!silent) showToast("Could not read Google Sheet. Check deployment access.");
  });
}

function jsonpRequest(url) {
  return new Promise((resolve, reject) => {
    const callback = `resusCallback_${Date.now()}_${Math.round(Math.random() * 100000)}`;
    const script = document.createElement("script");
    const joiner = url.includes("?") ? "&" : "?";
    window[callback] = (payload) => {
      cleanup();
      resolve(payload);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error("JSONP failed"));
    };
    script.src = `${url}${joiner}callback=${callback}`;
    document.body.appendChild(script);
    function cleanup() {
      delete window[callback];
      script.remove();
    }
  });
}

function startAutoRefresh() {
  if (state.timer) clearInterval(state.timer);
  state.timer = setInterval(() => refreshFromGoogleSheet(true), ADMIN_REFRESH_MS);
}

function exportCsv() {
  const rows = [["Saved At", "Date of Submit", "Month", "Year", "Room", "Department", "Shift", "Sign Name", "Status %", "Overall Completion %", "Section", "No", "Item", "Amount", "Status", "Remark", "General Notes"]];
  state.records.forEach((record) => {
    const summary = summarizeRecord(record);
    record.items.forEach((item) => {
      rows.push([
        record.savedAt,
        record.submitDate || "",
        record.month,
        record.year,
        record.room,
        record.department || "",
        record.submitShift || "",
        record.signName,
        summary.dayCompletion,
        summary.completion,
        item.section,
        item.no,
        item.item,
        item.amount,
        item.dayChecked ? "Yes" : "No",
        item.dayRemark,
        record.generalNotes,
      ]);
    });
  });
  const csv = rows.map((row) => row.map((cell) => `"${String(cell || "").replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `resuscitation-checklist-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function clearLocal() {
  if (!confirm("Clear local reports on this browser only? Google Sheet data will stay.")) return;
  state.records = [];
  saveRecords();
  render();
  showToast("Local reports cleared.");
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  state.role = "";
  if (state.timer) clearInterval(state.timer);
  applyRole();
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
}

function loadDepartments() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEPARTMENTS_KEY));
    if (Array.isArray(saved) && saved.length) {
      return normalizeDepartments(saved);
    }
  } catch {
    // Use defaults below.
  }
  return [...DEFAULT_DEPARTMENTS];
}

function saveDepartments() {
  localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(state.departments));
}

function normalizeDepartments(savedDepartments) {
  const oldSectionOnlyList = savedDepartments.length <= 2
    && savedDepartments.includes("Resuscitation Room")
    && savedDepartments.includes("Emergency cart");
  const source = oldSectionOnlyList ? [...savedDepartments, ...DEFAULT_DEPARTMENTS] : savedDepartments;
  return [...new Set(source.filter(Boolean))];
}

function loadRooms() {
  try {
    const saved = JSON.parse(localStorage.getItem(ROOMS_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // Use defaults below.
  }
  return [...DEFAULT_ROOMS];
}

function saveRooms() {
  localStorage.setItem(ROOMS_KEY, JSON.stringify(state.rooms));
}

function loadChecklistItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(TEMPLATE_KEY));
    if (Array.isArray(saved) && saved.length) {
      return normalizeChecklistItems(saved);
    }
  } catch {
    // Use defaults below.
  }
  return cloneDefaultChecklistItems();
}

function saveChecklistItems() {
  localStorage.setItem(TEMPLATE_KEY, JSON.stringify(state.checklistItems));
}

function cloneDefaultChecklistItems() {
  return normalizeChecklistItems(DEFAULT_CHECKLIST_ITEMS);
}

function normalizeChecklistItems(items) {
  return items.map((item, index) => ({
    id: item.id || `${slugify(item.section)}-${slugify(item.item)}-${index}`,
    section: item.section || "Resuscitation Room",
    no: String(item.no || index + 1),
    item: item.item || "",
    amount: String(item.amount || ""),
  }));
}

function mergeTemplateWithRecordItems(items) {
  const current = [...state.checklistItems];
  (items || []).forEach((item) => {
    const exists = current.some((entry) => entry.section === item.section && entry.item === item.item);
    if (!exists) {
      current.push({
        id: createId(),
        section: item.section || "Resuscitation Room",
        no: item.no || String(current.length + 1),
        item: item.item || "",
        amount: item.amount || "",
      });
    }
  });
  return current;
}

function sortChecklistItems() {
  const sectionOrder = ["Resuscitation Room", "Emergency cart"];
  state.checklistItems.sort((a, b) => {
    const sectionDiff = sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section);
    if (sectionDiff) return sectionDiff;
    return Number(a.no) - Number(b.no) || a.no.localeCompare(b.no);
  });
}

function mergeRecords(records) {
  const map = new Map();
  records.filter(Boolean).forEach((record) => {
    if (record.id) map.set(record.id, normalizeRecord(record));
  });
  return [...map.values()].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
}

function normalizeRecord(record) {
  return {
    id: record.id || String(Date.now()),
    savedAt: record.savedAt || new Date().toISOString(),
    submitDate: record.submitDate || toDateInputValue(record.savedAt || new Date()),
    month: record.month || MONTHS[new Date().getMonth()],
    year: Number(record.year) || new Date().getFullYear(),
    room: record.room || "Resuscitation Room",
    department: record.department || "Resuscitation Room",
    submitShift: record.submitShift || "Day Shift",
    signName: record.signName || "",
    generalNotes: record.generalNotes || "",
    items: Array.isArray(record.items) ? record.items : [],
  };
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + Number(value), 0) / values.length : 0;
}

function groupBy(items, key) {
  return items.reduce((groups, item) => {
    const value = item[key] || "Other";
    groups[value] = groups[value] || [];
    groups[value].push(item);
    return groups;
  }, {});
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function formatSubmitDate(value) {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", { dateStyle: "medium" });
}

function toDateInputValue(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : `item-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

function slugify(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => els.toast.classList.remove("show"), 3200);
}
