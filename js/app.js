/**
 * Deltek Ajera Browser Timesheet Engine
 * Authentic Ajera 10 browser behaviors: Direct/Overhead grids, Hours Detail panel,
 * searchable non-clipping pickers, Work Hold/Closed guards, Notes Required popup,
 * Save/localStorage persistence, Click to Certify submission, CSV export.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "ajera_demo_state_v2";
  const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  let state = {
    currentEmployeeId: "emp-jordan",
    activeView: "timesheets",
    filter: "all",
    timesheetsByEmployee: {},
    activeTimesheetIdByEmployee: {},
    activeCell: null, // { section: 'project' | 'overhead', rowId: string, dayIdx: number }
    isDirty: false,
    lastSavedAt: "Ready",
  };

  // Pending Notes Required enforcement modal context
  let pendingNotesContext = null;

  // Floating picker state
  let pickerState = {
    open: false,
    rowId: null,
    field: null, // 'project' | 'phase' | 'activity'
    anchorEl: null,
    options: [],
    filtered: [],
    highlightedIdx: 0,
  };

  /* ======================== Helpers ======================== */

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatHours(num) {
    const val = Number(num) || 0;
    return val.toFixed(2);
  }

  function parseHoursInput(raw) {
    if (raw === "" || raw === null || raw === undefined) return 0;
    const cleaned = String(raw).replace(/[^0-9.]/g, "");
    const parsed = parseFloat(cleaned);
    if (isNaN(parsed) || parsed < 0) return 0;
    return Math.min(24, Math.round(parsed * 100) / 100);
  }

  function parseISODate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function formatMD(date) {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }

  function formatMDY(iso) {
    const dt = parseISODate(iso);
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${mm}/${dd}/${dt.getFullYear()}`;
  }

  function getWeekDates(startDateIso) {
    const start = parseISODate(startDateIso);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }

  function getEmployee(empId) {
    return (
      window.AJERA_DATA.employees.find((e) => e.id === empId) ||
      window.AJERA_DATA.employees[0]
    );
  }

  function resolveEmployeeParam(raw) {
    if (!raw) return null;
    const q = String(raw).trim().toLowerCase();
    const match = window.AJERA_DATA.employees.find(
      (e) =>
        e.id.toLowerCase() === q ||
        e.id.toLowerCase() === `emp-${q}` ||
        e.name.toLowerCase().startsWith(q)
    );
    return match ? match.id : null;
  }

  function getEmployeeTimesheets(empId = state.currentEmployeeId) {
    if (!state.timesheetsByEmployee[empId] || state.timesheetsByEmployee[empId].length === 0) {
      state.timesheetsByEmployee[empId] =
        window.AJERA_DATA.buildInitialTimesheetsForEmployee(empId);
    }
    return state.timesheetsByEmployee[empId];
  }

  function getActiveTimesheetId(empId = state.currentEmployeeId) {
    const list = getEmployeeTimesheets(empId);
    const currentId = state.activeTimesheetIdByEmployee[empId];
    if (currentId && list.some((t) => t.id === currentId)) {
      return currentId;
    }
    state.activeTimesheetIdByEmployee[empId] = list[0].id;
    return list[0].id;
  }

  function setActiveTimesheetId(tsId, empId = state.currentEmployeeId) {
    state.activeTimesheetIdByEmployee[empId] = tsId;
  }

  function getProject(projectId) {
    return window.AJERA_DATA.projects.find((p) => p.id === projectId) || null;
  }

  function getPhase(projectId, phaseId) {
    const proj = getProject(projectId);
    if (!proj) return null;
    return proj.phases.find((ph) => ph.id === phaseId) || null;
  }

  function getActivity(activityId) {
    return window.AJERA_DATA.activities.find((a) => a.id === activityId) || null;
  }

  function getOverhead(overheadId) {
    return window.AJERA_DATA.overheadTypes.find((o) => o.id === overheadId) || null;
  }

  function getActiveTimesheet() {
    const list = getEmployeeTimesheets(state.currentEmployeeId);
    const id = getActiveTimesheetId(state.currentEmployeeId);
    return list.find((ts) => ts.id === id) || list[0];
  }

  function isTimesheetLocked(ts) {
    return ts.status === "Submitted" || ts.status === "Approved";
  }

  function getStatusClass(status) {
    switch (status) {
      case "Submitted":
        return "status-submitted";
      case "Approved":
        return "status-approved";
      case "Time Rejected":
        return "status-rejected";
      case "Not Started":
        return "status-not-started";
      default:
        return "status-in-progress";
    }
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s";
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function computeTimesheetTotals(ts) {
    const projDaily = Array(7).fill(0);
    const ohDaily = Array(7).fill(0);
    let directReg = 0;
    let directOt = 0;
    let ohReg = 0;
    let ohOt = 0;

    ts.projectRows.forEach((row) => {
      row.cells.forEach((c, idx) => {
        const reg = Number(c.reg) || 0;
        const ot = Number(c.ot) || 0;
        projDaily[idx] += reg + ot;
        directReg += reg;
        directOt += ot;
      });
    });

    ts.overheadRows.forEach((row) => {
      row.cells.forEach((c, idx) => {
        const reg = Number(c.reg) || 0;
        const ot = Number(c.ot) || 0;
        ohDaily[idx] += reg + ot;
        ohReg += reg;
        ohOt += ot;
      });
    });

    const directTotal = directReg + directOt;
    const overheadTotal = ohReg + ohOt;
    const regTotal = directReg + ohReg;
    const otTotal = directOt + ohOt;
    const grandTotal = directTotal + overheadTotal;

    return {
      projDaily,
      ohDaily,
      directReg,
      directOt,
      directTotal,
      ohReg,
      ohOt,
      overheadTotal,
      regTotal,
      otTotal,
      grandTotal,
    };
  }

  /* ======================== Persistence ======================== */

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.timesheetsByEmployee && typeof parsed.timesheetsByEmployee === "object") {
          state.timesheetsByEmployee = parsed.timesheetsByEmployee;
          state.activeTimesheetIdByEmployee = parsed.activeTimesheetIdByEmployee || {};
          state.currentEmployeeId = parsed.currentEmployeeId || "emp-jordan";
          state.lastSavedAt = parsed.lastSavedAt || "Saved";
          // Ensure every employee has initialized timesheets
          window.AJERA_DATA.employees.forEach((e) => getEmployeeTimesheets(e.id));
          return;
        }
      }
    } catch (err) {
      console.warn("Could not restore saved Ajera state:", err);
    }
    resetAllData(false);
  }

  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const userParam = params.get("user") || params.get("persona");
    const resetParam = params.get("reset");
    let modifiedUrl = false;

    if (userParam) {
      const empId = resolveEmployeeParam(userParam);
      if (empId) {
        state.currentEmployeeId = empId;
        const list = getEmployeeTimesheets(empId);
        setActiveTimesheetId(list[0].id, empId);
      }
    }

    if (resetParam) {
      const val = resetParam.trim().toLowerCase();
      if (val === "all") {
        const keepEmp = state.currentEmployeeId;
        resetAllData(false, keepEmp);
        showToast("All personas reset to clean state.", "info");
      } else if (val === "1" || val === "true" || val === "week") {
        resetPersonaCurrentWeek(state.currentEmployeeId, false);
        const emp = getEmployee(state.currentEmployeeId);
        showToast(`${emp.name.split(" ")[0]}'s current week reset to 0.00 hrs.`, "info");
      }
      params.delete("reset");
      modifiedUrl = true;
    }

    if (modifiedUrl && window.history && window.history.replaceState) {
      const qs = params.toString();
      const nextUrl = window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
      window.history.replaceState({}, "", nextUrl);
    }
  }

  function saveState(showNotification = false) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    state.isDirty = false;
    state.lastSavedAt = `Saved at ${timeStr}`;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentEmployeeId: state.currentEmployeeId,
          activeTimesheetIdByEmployee: state.activeTimesheetIdByEmployee,
          timesheetsByEmployee: state.timesheetsByEmployee,
          lastSavedAt: state.lastSavedAt,
        })
      );
    } catch (err) {
      console.warn("Failed to persist state:", err);
    }

    updateSaveIndicator();
    renderTimesheetList();
    if (showNotification) {
      showToast("Timesheet saved.", "success");
    }
  }

  function markDirty() {
    state.isDirty = true;
    updateSaveIndicator();
  }

  function updateSaveIndicator() {
    const el = document.getElementById("save-indicator");
    if (!el) return;
    if (state.isDirty) {
      el.textContent = "● Unsaved changes";
      el.classList.add("dirty");
    } else {
      el.textContent = state.lastSavedAt;
      el.classList.remove("dirty");
    }
  }

  function resetPersonaCurrentWeek(empId = state.currentEmployeeId, notify = true) {
    const list = getEmployeeTimesheets(empId);
    const currentId = `${empId}-ts-2026-12-20`;
    const ts = list.find((t) => t.id === currentId) || list[0];
    if (!ts) return;

    ts.status = "In Progress";
    ts.isCertified = false;
    ts.certifiedAt = null;
    ts.submittedAt = null;
    ts.approvedBy = null;
    ts.projectRows = [createBlankProjectRow()];
    ts.overheadRows.forEach((r) => {
      r.cells = Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" }));
    });
    setActiveTimesheetId(ts.id, empId);
    state.activeCell = null;
    saveState(false);
    renderAll();
    if (notify) {
      const emp = getEmployee(empId);
      showToast(`${emp.name.split(" ")[0]}'s current week reset to 0.00 hrs.`, "info");
    }
  }

  function resetAllData(notify = true, keepEmployeeId = "emp-jordan") {
    state.timesheetsByEmployee = window.AJERA_DATA.buildInitialTimesheetsByEmployee();
    state.currentEmployeeId = keepEmployeeId;
    state.activeTimesheetIdByEmployee = {};
    window.AJERA_DATA.employees.forEach((e) => {
      state.activeTimesheetIdByEmployee[e.id] = state.timesheetsByEmployee[e.id][0].id;
    });
    state.activeCell = null;
    state.isDirty = false;
    state.lastSavedAt = "Ready";
    saveState(false);
    if (notify) {
      renderAll();
      showToast("All personas reset to initial state.", "info");
    }
  }

  function createBlankProjectRow() {
    return {
      id: "prow-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      projectId: "",
      phaseId: "",
      activityId: "",
      cells: Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" })),
    };
  }

  /* ======================== Rendering ======================== */

  function renderAll() {
    renderUserHeader();
    renderViewVisibility();
    if (state.activeView === "timesheets") {
      renderTimesheetList();
      renderActiveTimesheet();
    } else if (state.activeView === "projects") {
      renderProjectsInquiry();
    } else if (state.activeView === "compliance") {
      renderComplianceInquiry();
    }
  }

  function renderUserHeader() {
    const emp = getEmployee(state.currentEmployeeId);
    const firstName = emp.name.split(" ")[0];
    document.getElementById("user-avatar-initials").textContent = emp.initials;
    document.getElementById("user-display-name").textContent = `${emp.name}, ${emp.credentials}`;
    document.getElementById("dd-user-name").textContent = `${emp.name}, ${emp.credentials}`;
    document.getElementById("dd-user-role").textContent = `${emp.title} • ${emp.department}`;

    const resetWeekBtn = document.getElementById("btn-reset-current-week");
    if (resetWeekBtn) {
      resetWeekBtn.textContent = `Reset ${firstName}'s Current Week`;
    }

    const switchList = document.getElementById("employee-switch-list");
    switchList.innerHTML = "";
    window.AJERA_DATA.employees.forEach((e) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "user-dropdown-item" + (e.id === emp.id ? " active-emp" : "");
      btn.innerHTML = `<span>${e.name}, ${e.credentials}</span><span style="font-size:11px; color:var(--text-muted);">${e.department.split(" ")[0]}</span>`;
      btn.addEventListener("click", () => {
        state.currentEmployeeId = e.id;
        state.activeCell = null;
        getActiveTimesheetId(e.id);
        closeUserDropdown();
        saveState(false);
        renderAll();
        showToast(`Switched session to ${e.name}, ${e.credentials}`, "info");
      });
      switchList.appendChild(btn);
    });
  }

  function renderViewVisibility() {
    document.querySelectorAll(".view-panel").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(`view-${state.activeView}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === state.activeView);
    });

    const crumbSection = document.getElementById("crumb-section");
    const crumbPage = document.getElementById("crumb-page");
    const pageTitle = document.getElementById("main-page-title");
    const periodLabel = document.getElementById("active-period-label");
    const statusBadge = document.getElementById("active-status-badge");
    const saveInd = document.getElementById("save-indicator");
    const actionsGroup = document.getElementById("timesheet-actions-group");

    if (state.activeView === "timesheets") {
      crumbSection.textContent = "Manage";
      crumbPage.textContent = "Timesheets";
      pageTitle.textContent = "Timesheets";
      periodLabel.style.display = "";
      statusBadge.style.display = "";
      saveInd.style.display = "";
      actionsGroup.style.display = "flex";
    } else if (state.activeView === "projects") {
      crumbSection.textContent = "Manage";
      crumbPage.textContent = "Projects & Phases";
      pageTitle.textContent = "Projects & Phases";
      periodLabel.style.display = "none";
      statusBadge.style.display = "none";
      saveInd.style.display = "none";
      actionsGroup.style.display = "none";
    } else if (state.activeView === "compliance") {
      crumbSection.textContent = "Reports";
      crumbPage.textContent = "Timesheet Status Inquiry";
      pageTitle.textContent = "Timesheet Status Inquiry";
      periodLabel.style.display = "none";
      statusBadge.style.display = "none";
      saveInd.style.display = "none";
      actionsGroup.style.display = "none";
    }
  }

  function renderTimesheetList() {
    const listEl = document.getElementById("timesheet-list");
    listEl.innerHTML = "";

    const empTimesheets = getEmployeeTimesheets(state.currentEmployeeId);
    const activeId = getActiveTimesheetId(state.currentEmployeeId);

    const filtered = empTimesheets.filter((ts) => {
      if (state.filter === "open") {
        return ts.status === "In Progress" || ts.status === "Time Rejected";
      }
      return true;
    });

    document.getElementById("ts-count-label").textContent =
      `${filtered.length} ${filtered.length === 1 ? "week" : "weeks"}`;

    filtered.forEach((ts) => {
      const totals = computeTimesheetTotals(ts);
      const item = document.createElement("div");
      item.className = "ts-list-item" + (ts.id === activeId ? " selected" : "");
      item.dataset.tsId = ts.id;

      item.innerHTML = `
        <div class="ts-list-row-top">
          <span class="ts-list-ending">Ending ${formatMDY(ts.endDate)}</span>
          <span class="status-badge ${getStatusClass(ts.status)}">${ts.status}</span>
        </div>
        <div class="ts-list-meta">
          <span>${formatMDY(ts.startDate).slice(0, 5)} &ndash; ${formatMDY(ts.endDate).slice(0, 5)}</span>
          <span><strong>${formatHours(totals.grandTotal)}</strong> hrs</span>
        </div>
      `;

      item.addEventListener("click", () => {
        if (getActiveTimesheetId(state.currentEmployeeId) !== ts.id) {
          setActiveTimesheetId(ts.id, state.currentEmployeeId);
          state.activeCell = null;
          renderTimesheetList();
          renderActiveTimesheet();
        }
      });

      listEl.appendChild(item);
    });
  }

  function renderActiveTimesheet() {
    const ts = getActiveTimesheet();
    if (!ts) return;

    const emp = getEmployee(state.currentEmployeeId);
    const locked = isTimesheetLocked(ts);
    const weekDates = getWeekDates(ts.startDate);
    const totals = computeTimesheetTotals(ts);

    // Toolbar & Header
    document.getElementById("active-period-label").textContent =
      `Period: ${formatMDY(ts.startDate)} – ${formatMDY(ts.endDate)}`;
    const badge = document.getElementById("active-status-badge");
    badge.textContent = ts.status;
    badge.className = `status-badge ${getStatusClass(ts.status)}`;
    updateSaveIndicator();

    // Buttons state
    document.getElementById("btn-copy-prev").disabled = locked;
    document.getElementById("btn-save").disabled = locked && ts.status === "Approved";
    document.getElementById("btn-submit").style.display = locked ? "none" : "inline-flex";
    document.getElementById("btn-unsubmit").style.display =
      ts.status === "Submitted" ? "inline-flex" : "none";
    document.getElementById("add-project-row-btn").disabled = locked;

    // Locked Banner
    const banner = document.getElementById("locked-banner");
    if (ts.status === "Submitted") {
      banner.style.display = "flex";
      banner.className = "locked-banner";
      banner.innerHTML = `
        <span><strong>Timesheet Submitted &amp; Certified</strong> (${ts.submittedAt || "Just now"}). Hours are locked; billing notes remain editable. Click <strong>Unsubmit</strong> to revise hours.</span>
      `;
    } else if (ts.status === "Approved") {
      banner.style.display = "flex";
      banner.className = "locked-banner approved";
      banner.innerHTML = `
        <span><strong>Timesheet Approved</strong> by ${ts.approvedBy || "Supervisor"} (Certified ${ts.certifiedAt || ""}). All hour entries are locked for billing &amp; payroll.</span>
      `;
    } else {
      banner.style.display = "none";
    }

    // Employee Totals Strip
    document.getElementById("totals-employee-name").textContent = `${emp.name}, ${emp.credentials}`;
    document.getElementById("totals-employee-sub").textContent =
      `${emp.title} • Supervisor: ${emp.supervisor} • Target: ${formatHours(window.AJERA_DATA.company.weeklyTargetHours)} hrs/wk`;

    updateTotalsKPIs(totals);

    // Render Table Headers
    renderTableHeaders(weekDates);

    // Render Project Rows
    renderProjectRows(ts, locked);

    // Render Overhead Rows
    renderOverheadRows(ts, locked);

    // Render Footers
    renderTableFooters(totals);

    // Render Hours Detail Panel
    renderHoursDetailPanel(ts);
  }

  function updateTotalsKPIs(totals) {
    document.getElementById("kpi-direct").textContent = formatHours(totals.directTotal);
    document.getElementById("kpi-overhead").textContent = formatHours(totals.overheadTotal);
    document.getElementById("kpi-regular").textContent = formatHours(totals.regTotal);
    document.getElementById("kpi-overtime").textContent = formatHours(totals.otTotal);

    const grandEl = document.getElementById("kpi-grand-total");
    grandEl.textContent = formatHours(totals.grandTotal);
    grandEl.classList.toggle("target-met", totals.grandTotal >= window.AJERA_DATA.company.weeklyTargetHours);
    grandEl.classList.toggle("target-short", totals.grandTotal < window.AJERA_DATA.company.weeklyTargetHours);
  }

  function renderTableHeaders(weekDates) {
    const dayHeadersHtml = weekDates
      .map((dt, idx) => {
        const isWknd = idx >= 5;
        return `<th class="day-col ${isWknd ? "weekend" : ""}">
          <span class="day-hdr-name">${DAY_NAMES[idx]}</span>
          <span class="day-hdr-date">${formatMD(dt)}</span>
        </th>`;
      })
      .join("");

    document.getElementById("project-table-header-row").innerHTML = `
      <th class="col-project">Project</th>
      <th class="col-phase">Phase</th>
      <th class="col-activity">Activity</th>
      ${dayHeadersHtml}
      <th class="num-col">Reg</th>
      <th class="num-col">OT</th>
      <th class="num-col">Total</th>
      <th class="action-col" aria-label="Row Actions"></th>
    `;

    document.getElementById("overhead-table-header-row").innerHTML = `
      <th class="col-overhead">Overhead Type</th>
      ${dayHeadersHtml}
      <th class="num-col">Reg</th>
      <th class="num-col">OT</th>
      <th class="num-col">Total</th>
      <th class="action-col"></th>
    `;
  }

  function renderProjectRows(ts, locked) {
    const tbody = document.getElementById("project-time-tbody");
    tbody.innerHTML = "";

    ts.projectRows.forEach((row, rowIdx) => {
      const tr = document.createElement("tr");
      tr.dataset.rowId = row.id;

      const proj = getProject(row.projectId);
      const phase = getPhase(row.projectId, row.phaseId);
      const act = getActivity(row.activityId);

      // Project Picker Cell
      const tdProj = document.createElement("td");
      const btnProj = document.createElement("button");
      btnProj.type = "button";
      btnProj.id = `row-${rowIdx}-project`;
      btnProj.className = "ajera-picker-btn" + (proj ? "" : " placeholder");
      btnProj.disabled = locked;
      btnProj.setAttribute("aria-label", `Row ${rowIdx + 1} Project`);
      btnProj.innerHTML = `
        <span>${proj ? `${proj.code} ${proj.name}` : "Select Project..."}</span>
        <span class="picker-icon">&#9662;</span>
      `;
      btnProj.addEventListener("click", (e) => {
        e.stopPropagation();
        openPicker(row.id, "project", btnProj);
      });
      tdProj.appendChild(btnProj);
      tr.appendChild(tdProj);

      // Phase Picker Cell
      const tdPhase = document.createElement("td");
      const btnPhase = document.createElement("button");
      btnPhase.type = "button";
      btnPhase.id = `row-${rowIdx}-phase`;
      btnPhase.className = "ajera-picker-btn" + (phase ? "" : " placeholder");
      btnPhase.disabled = locked;
      btnPhase.setAttribute("aria-label", `Row ${rowIdx + 1} Phase`);
      const reqDot = phase && phase.requireNotes
        ? `<span class="req-note-dot" title="Billing notes required on this phase"></span>`
        : "";
      btnPhase.innerHTML = `
        ${reqDot}
        <span>${phase ? phase.name : "Select Phase..."}</span>
        <span class="picker-icon">&#9662;</span>
      `;
      btnPhase.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!row.projectId) {
          showAlertModal("Select a Project First", "Please select a Project before choosing a Phase.");
          return;
        }
        openPicker(row.id, "phase", btnPhase);
      });
      tdPhase.appendChild(btnPhase);
      tr.appendChild(tdPhase);

      // Activity Picker Cell
      const tdAct = document.createElement("td");
      const btnAct = document.createElement("button");
      btnAct.type = "button";
      btnAct.id = `row-${rowIdx}-activity`;
      btnAct.className = "ajera-picker-btn" + (act ? "" : " placeholder");
      btnAct.disabled = locked;
      btnAct.setAttribute("aria-label", `Row ${rowIdx + 1} Activity`);
      btnAct.innerHTML = `
        <span>${act ? act.name : "Select Activity..."}</span>
        <span class="picker-icon">&#9662;</span>
      `;
      btnAct.addEventListener("click", (e) => {
        e.stopPropagation();
        openPicker(row.id, "activity", btnAct);
      });
      tdAct.appendChild(btnAct);
      tr.appendChild(tdAct);

      // Mon - Sun Day Cells
      let rowReg = 0;
      let rowOt = 0;

      row.cells.forEach((cell, dayIdx) => {
        const reg = Number(cell.reg) || 0;
        const ot = Number(cell.ot) || 0;
        const total = reg + ot;
        rowReg += reg;
        rowOt += ot;

        const td = document.createElement("td");
        td.className = "day-cell" + (dayIdx >= 5 ? " weekend" : "");
        const isActive =
          state.activeCell &&
          state.activeCell.section === "project" &&
          state.activeCell.rowId === row.id &&
          state.activeCell.dayIdx === dayIdx;
        if (isActive) td.classList.add("active-cell");

        const missingRequiredNote =
          total > 0 && phase && phase.requireNotes && (!cell.note || !cell.note.trim());
        if (missingRequiredNote) td.classList.add("missing-note");

        const wrap = document.createElement("div");
        wrap.className = "cell-hours-wrap";

        if (ot > 0) {
          const plus = document.createElement("span");
          plus.className = "ot-plus";
          plus.textContent = "+";
          plus.title = `Includes ${formatHours(ot)} hrs overtime`;
          wrap.appendChild(plus);
        }

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.className = "hours-input";
        input.id = `proj-r${rowIdx}-d${dayIdx}`;
        input.dataset.section = "project";
        input.dataset.rowId = row.id;
        input.dataset.dayIdx = String(dayIdx);
        input.setAttribute("aria-label", `Project row ${rowIdx + 1} ${DAY_NAMES[dayIdx]} hours`);
        input.value = total > 0 ? formatHours(total) : "";
        input.disabled = locked;

        input.addEventListener("focus", () => {
          selectCell("project", row.id, dayIdx);
          if (total > 0) input.select();
        });

        input.addEventListener("input", () => {
          const parsed = parseHoursInput(input.value);
          // When typing directly in grid, keep existing OT and adjust Reg (or set Reg)
          if (parsed >= cell.ot) {
            cell.reg = Math.round((parsed - cell.ot) * 100) / 100;
          } else {
            cell.reg = parsed;
            cell.ot = 0;
          }
          if (!cell.employeeType) {
            cell.employeeType = getEmployee(state.currentEmployeeId).defaultEmployeeType;
          }
          markDirty();
          refreshCalculatedTotalsOnly();
          syncHoursDetailInputs(cell);
        });

        input.addEventListener("blur", (evt) => {
          const totalNow = (Number(cell.reg) || 0) + (Number(cell.ot) || 0);
          input.value = totalNow > 0 ? formatHours(totalNow) : "";
          updateCellVisualFlags(td, cell, phase);

          // Authentic Ajera Notes Required check!
          // Don't interrupt if user clicked into the Hours Detail panel below to type the note.
          const related = evt.relatedTarget;
          const goingToDetail =
            related && related.closest && related.closest("#hours-detail-panel");

          if (
            !locked &&
            totalNow > 0 &&
            phase &&
            phase.requireNotes &&
            (!cell.note || !cell.note.trim()) &&
            !goingToDetail
          ) {
            openNotesRequiredModal(ts, row, dayIdx, proj, phase);
          }
        });

        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            input.blur();
          }
        });

        // Allow clicking locked cell to inspect/edit notes in Hours Detail
        td.addEventListener("click", () => {
          selectCell("project", row.id, dayIdx);
        });

        wrap.appendChild(input);

        if (cell.note && cell.note.trim()) {
          const flag = document.createElement("span");
          flag.className = "note-flag";
          flag.title = cell.note;
          wrap.appendChild(flag);
        } else if (missingRequiredNote) {
          const flag = document.createElement("span");
          flag.className = "note-flag missing";
          flag.title = "Notes required on this phase";
          wrap.appendChild(flag);
        }

        td.appendChild(wrap);
        tr.appendChild(td);
      });

      // Reg, OT, Total cells
      const tdReg = document.createElement("td");
      tdReg.className = "num-cell row-reg";
      tdReg.textContent = formatHours(rowReg);
      tr.appendChild(tdReg);

      const tdOt = document.createElement("td");
      tdOt.className = "num-cell row-ot";
      tdOt.textContent = formatHours(rowOt);
      tr.appendChild(tdOt);

      const tdTot = document.createElement("td");
      tdTot.className = "num-cell total-cell row-tot";
      tdTot.textContent = formatHours(rowReg + rowOt);
      tr.appendChild(tdTot);

      // Delete Row Button
      const tdDel = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "row-del-btn";
      delBtn.title = "Delete project line";
      delBtn.setAttribute("aria-label", `Delete project row ${rowIdx + 1}`);
      delBtn.innerHTML = "&times;";
      delBtn.disabled = locked || ts.projectRows.length <= 1;
      delBtn.addEventListener("click", () => {
        if (locked) return;
        ts.projectRows = ts.projectRows.filter((r) => r.id !== row.id);
        if (state.activeCell && state.activeCell.rowId === row.id) {
          state.activeCell = null;
        }
        markDirty();
        renderActiveTimesheet();
      });
      tdDel.appendChild(delBtn);
      tr.appendChild(tdDel);

      tbody.appendChild(tr);
    });
  }

  function renderOverheadRows(ts, locked) {
    const tbody = document.getElementById("overhead-time-tbody");
    tbody.innerHTML = "";

    ts.overheadRows.forEach((row, rowIdx) => {
      const oh = getOverhead(row.overheadId);
      const tr = document.createElement("tr");
      tr.dataset.rowId = row.id;

      const tdName = document.createElement("td");
      tdName.className = "overhead-name-cell";
      tdName.textContent = oh ? oh.name : row.overheadId;
      tr.appendChild(tdName);

      let rowReg = 0;
      let rowOt = 0;

      row.cells.forEach((cell, dayIdx) => {
        const reg = Number(cell.reg) || 0;
        const ot = Number(cell.ot) || 0;
        const total = reg + ot;
        rowReg += reg;
        rowOt += ot;

        const td = document.createElement("td");
        td.className = "day-cell" + (dayIdx >= 5 ? " weekend" : "");
        const isActive =
          state.activeCell &&
          state.activeCell.section === "overhead" &&
          state.activeCell.rowId === row.id &&
          state.activeCell.dayIdx === dayIdx;
        if (isActive) td.classList.add("active-cell");

        const wrap = document.createElement("div");
        wrap.className = "cell-hours-wrap";

        if (ot > 0) {
          const plus = document.createElement("span");
          plus.className = "ot-plus";
          plus.textContent = "+";
          wrap.appendChild(plus);
        }

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.className = "hours-input";
        input.id = `oh-r${rowIdx}-d${dayIdx}`;
        input.dataset.section = "overhead";
        input.dataset.rowId = row.id;
        input.dataset.dayIdx = String(dayIdx);
        input.setAttribute("aria-label", `${oh ? oh.name : "Overhead"} ${DAY_NAMES[dayIdx]} hours`);
        input.value = total > 0 ? formatHours(total) : "";
        input.disabled = locked;

        input.addEventListener("focus", () => {
          selectCell("overhead", row.id, dayIdx);
          if (total > 0) input.select();
        });

        input.addEventListener("input", () => {
          const parsed = parseHoursInput(input.value);
          if (parsed >= cell.ot) {
            cell.reg = Math.round((parsed - cell.ot) * 100) / 100;
          } else {
            cell.reg = parsed;
            cell.ot = 0;
          }
          if (!cell.employeeType) {
            cell.employeeType = getEmployee(state.currentEmployeeId).defaultEmployeeType;
          }
          markDirty();
          refreshCalculatedTotalsOnly();
          syncHoursDetailInputs(cell);
        });

        input.addEventListener("blur", () => {
          const totalNow = (Number(cell.reg) || 0) + (Number(cell.ot) || 0);
          input.value = totalNow > 0 ? formatHours(totalNow) : "";
        });

        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") input.blur();
        });

        td.addEventListener("click", () => {
          selectCell("overhead", row.id, dayIdx);
        });

        wrap.appendChild(input);

        if (cell.note && cell.note.trim()) {
          const flag = document.createElement("span");
          flag.className = "note-flag";
          flag.title = cell.note;
          wrap.appendChild(flag);
        }

        td.appendChild(wrap);
        tr.appendChild(td);
      });

      const tdReg = document.createElement("td");
      tdReg.className = "num-cell row-reg";
      tdReg.textContent = formatHours(rowReg);
      tr.appendChild(tdReg);

      const tdOt = document.createElement("td");
      tdOt.className = "num-cell row-ot";
      tdOt.textContent = formatHours(rowOt);
      tr.appendChild(tdOt);

      const tdTot = document.createElement("td");
      tdTot.className = "num-cell total-cell row-tot";
      tdTot.textContent = formatHours(rowReg + rowOt);
      tr.appendChild(tdTot);

      const tdSpacer = document.createElement("td");
      tr.appendChild(tdSpacer);

      tbody.appendChild(tr);
    });
  }

  function renderTableFooters(totals) {
    const projFoot = document.getElementById("project-time-tfoot-row");
    projFoot.innerHTML = `
      <td colspan="3" class="foot-label">Direct Time Totals</td>
      ${totals.projDaily.map((d) => `<td>${formatHours(d)}</td>`).join("")}
      <td>${formatHours(totals.directReg)}</td>
      <td>${formatHours(totals.directOt)}</td>
      <td>${formatHours(totals.directTotal)}</td>
      <td></td>
    `;

    const ohFoot = document.getElementById("overhead-time-tfoot-row");
    ohFoot.innerHTML = `
      <td class="foot-label">Overhead Time Totals</td>
      ${totals.ohDaily.map((d) => `<td>${formatHours(d)}</td>`).join("")}
      <td>${formatHours(totals.ohReg)}</td>
      <td>${formatHours(totals.ohOt)}</td>
      <td>${formatHours(totals.overheadTotal)}</td>
      <td></td>
    `;
  }

  function refreshCalculatedTotalsOnly() {
    const ts = getActiveTimesheet();
    if (!ts) return;
    const totals = computeTimesheetTotals(ts);
    updateTotalsKPIs(totals);
    renderTableFooters(totals);

    // Update row Reg/OT/Total cells in-place without losing input focus
    ts.projectRows.forEach((row) => {
      const tr = document.querySelector(`#project-time-tbody tr[data-row-id="${row.id}"]`);
      if (!tr) return;
      let rReg = 0;
      let rOt = 0;
      row.cells.forEach((c) => {
        rReg += Number(c.reg) || 0;
        rOt += Number(c.ot) || 0;
      });
      tr.querySelector(".row-reg").textContent = formatHours(rReg);
      tr.querySelector(".row-ot").textContent = formatHours(rOt);
      tr.querySelector(".row-tot").textContent = formatHours(rReg + rOt);
    });

    ts.overheadRows.forEach((row) => {
      const tr = document.querySelector(`#overhead-time-tbody tr[data-row-id="${row.id}"]`);
      if (!tr) return;
      let rReg = 0;
      let rOt = 0;
      row.cells.forEach((c) => {
        rReg += Number(c.reg) || 0;
        rOt += Number(c.ot) || 0;
      });
      tr.querySelector(".row-reg").textContent = formatHours(rReg);
      tr.querySelector(".row-ot").textContent = formatHours(rOt);
      tr.querySelector(".row-tot").textContent = formatHours(rReg + rOt);
    });
  }

  function updateCellVisualFlags(td, cell, phase) {
    const total = (Number(cell.reg) || 0) + (Number(cell.ot) || 0);
    const missing = total > 0 && phase && phase.requireNotes && (!cell.note || !cell.note.trim());
    td.classList.toggle("missing-note", Boolean(missing));

    const wrap = td.querySelector(".cell-hours-wrap");
    if (!wrap) return;
    const existingFlag = wrap.querySelector(".note-flag");
    if (existingFlag) existingFlag.remove();

    if (cell.note && cell.note.trim()) {
      const flag = document.createElement("span");
      flag.className = "note-flag";
      flag.title = cell.note;
      wrap.appendChild(flag);
    } else if (missing) {
      const flag = document.createElement("span");
      flag.className = "note-flag missing";
      flag.title = "Notes required on this phase";
      wrap.appendChild(flag);
    }

    const existingPlus = wrap.querySelector(".ot-plus");
    if (cell.ot > 0 && !existingPlus) {
      const plus = document.createElement("span");
      plus.className = "ot-plus";
      plus.textContent = "+";
      wrap.prepend(plus);
    } else if (!(cell.ot > 0) && existingPlus) {
      existingPlus.remove();
    }
  }

  /* ======================== Active Cell & Hours Detail ======================== */

  function selectCell(section, rowId, dayIdx) {
    state.activeCell = { section, rowId, dayIdx };

    document.querySelectorAll("td.day-cell.active-cell").forEach((el) => {
      el.classList.remove("active-cell");
    });

    const input = document.querySelector(
      `input.hours-input[data-section="${section}"][data-row-id="${rowId}"][data-day-idx="${dayIdx}"]`
    );
    if (input && input.closest("td")) {
      input.closest("td").classList.add("active-cell");
    }

    renderHoursDetailPanel(getActiveTimesheet());
  }

  function getSelectedCellContext(ts) {
    if (!state.activeCell || !ts) return null;
    const { section, rowId, dayIdx } = state.activeCell;
    const weekDates = getWeekDates(ts.startDate);
    const dayDate = weekDates[dayIdx];

    if (section === "project") {
      const row = ts.projectRows.find((r) => r.id === rowId);
      if (!row) return null;
      const proj = getProject(row.projectId);
      const phase = getPhase(row.projectId, row.phaseId);
      return {
        section,
        row,
        cell: row.cells[dayIdx],
        dayIdx,
        dayLabel: `${DAY_NAMES[dayIdx]} ${formatMD(dayDate)}/${dayDate.getFullYear()}`,
        label: proj
          ? `${proj.code} ${proj.name}${phase ? " › " + phase.name : ""}`
          : "Unassigned Project Line",
        requireNotes: Boolean(phase && phase.requireNotes),
        phase,
      };
    } else {
      const row = ts.overheadRows.find((r) => r.id === rowId);
      if (!row) return null;
      const oh = getOverhead(row.overheadId);
      return {
        section,
        row,
        cell: row.cells[dayIdx],
        dayIdx,
        dayLabel: `${DAY_NAMES[dayIdx]} ${formatMD(dayDate)}/${dayDate.getFullYear()}`,
        label: oh ? `Overhead › ${oh.name}` : "Overhead",
        requireNotes: Boolean(oh && oh.requireNotes),
        phase: null,
      };
    }
  }

  function renderHoursDetailPanel(ts) {
    const emptyEl = document.getElementById("hours-detail-empty");
    const formEl = document.getElementById("hours-detail-form");
    const ctxLabel = document.getElementById("detail-context-label");
    const reqBadge = document.getElementById("detail-notes-req-badge");
    const notesStatus = document.getElementById("detail-notes-status");

    const ctx = getSelectedCellContext(ts);
    if (!ctx) {
      emptyEl.style.display = "block";
      formEl.style.display = "none";
      ctxLabel.textContent = "Select any day cell to view or enter notes and overtime details";
      notesStatus.textContent = "";
      return;
    }

    emptyEl.style.display = "none";
    formEl.style.display = "grid";
    ctxLabel.textContent = `${ctx.label}  •  ${ctx.dayLabel}`;
    reqBadge.style.display = ctx.requireNotes ? "inline" : "none";

    const locked = isTimesheetLocked(ts);
    const regEl = document.getElementById("detail-reg");
    const otEl = document.getElementById("detail-ot");
    const empTypeEl = document.getElementById("detail-emp-type");
    const notesEl = document.getElementById("detail-notes");

    // Populate employee types once
    if (empTypeEl.options.length === 0) {
      window.AJERA_DATA.employeeTypes.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t;
        opt.textContent = t;
        empTypeEl.appendChild(opt);
      });
    }

    regEl.value = ctx.cell.reg > 0 ? formatHours(ctx.cell.reg) : "";
    otEl.value = ctx.cell.ot > 0 ? formatHours(ctx.cell.ot) : "";
    empTypeEl.value =
      ctx.cell.employeeType || getEmployee(state.currentEmployeeId).defaultEmployeeType;
    notesEl.value = ctx.cell.note || "";

    regEl.disabled = locked;
    otEl.disabled = locked;
    empTypeEl.disabled = locked;
    // Authentic Ajera rule: Notes remain editable even after Submit (until Approved)
    notesEl.disabled = ts.status === "Approved";

    const total = (Number(ctx.cell.reg) || 0) + (Number(ctx.cell.ot) || 0);
    if (ctx.requireNotes && total > 0 && !ctx.cell.note.trim()) {
      notesStatus.textContent = "Billing note required for this entry";
      notesStatus.style.color = "var(--danger)";
    } else if (ctx.cell.note && ctx.cell.note.trim()) {
      notesStatus.textContent = "Note attached";
      notesStatus.style.color = "var(--success)";
    } else {
      notesStatus.textContent = "";
    }
  }

  function syncHoursDetailInputs(cell) {
    const regEl = document.getElementById("detail-reg");
    const otEl = document.getElementById("detail-ot");
    if (document.activeElement !== regEl) {
      regEl.value = cell.reg > 0 ? formatHours(cell.reg) : "";
    }
    if (document.activeElement !== otEl) {
      otEl.value = cell.ot > 0 ? formatHours(cell.ot) : "";
    }
  }

  /* ======================== Searchable Portal Picker ======================== */

  function openPicker(rowId, field, anchorEl) {
    const ts = getActiveTimesheet();
    const row = ts.projectRows.find((r) => r.id === rowId);
    if (!row) return;

    let options = [];
    if (field === "project") {
      options = window.AJERA_DATA.projects.map((p) => ({
        value: p.id,
        title: `${p.code} — ${p.name}`,
        sub: `${p.client} • ${p.discipline} (PM: ${p.pm})`,
        searchText: `${p.code} ${p.name} ${p.client} ${p.discipline}`.toLowerCase(),
        tag: null,
        raw: p,
      }));
    } else if (field === "phase") {
      const proj = getProject(row.projectId);
      if (!proj) return;
      options = proj.phases.map((ph) => {
        let tag = null;
        if (ph.status === "Work Hold") tag = { label: "Work Hold", cls: "hold" };
        else if (ph.status === "Closed") tag = { label: "Closed", cls: "closed" };
        else if (ph.status === "Marketing") tag = { label: "Marketing", cls: "marketing" };
        else if (ph.requireNotes) tag = { label: "Notes Req", cls: "notes-req" };

        return {
          value: ph.id,
          title: ph.name,
          sub: `Status: ${ph.status}${ph.requireNotes ? " • Billing notes required" : ""}`,
          searchText: `${ph.code} ${ph.name} ${ph.status}`.toLowerCase(),
          tag,
          raw: ph,
        };
      });
    } else if (field === "activity") {
      options = window.AJERA_DATA.activities.map((a) => ({
        value: a.id,
        title: a.name,
        sub: `Code: ${a.code}`,
        searchText: `${a.code} ${a.name}`.toLowerCase(),
        tag: null,
        raw: a,
      }));
    }

    pickerState = {
      open: true,
      rowId,
      field,
      anchorEl,
      options,
      filtered: options,
      highlightedIdx: 0,
    };

    const portal = document.getElementById("picker-portal");
    const searchInput = document.getElementById("picker-search-input");
    searchInput.value = "";
    searchInput.placeholder =
      field === "project"
        ? "Search project # or name..."
        : field === "phase"
        ? "Filter phases..."
        : "Filter activities...";

    renderPickerOptions();

    // Position portal without clipping off-screen
    portal.classList.add("open");
    const rect = anchorEl.getBoundingClientRect();
    const portalWidth = Math.max(rect.width + 70, 310);
    portal.style.width = `${Math.min(portalWidth, 420)}px`;

    let left = rect.left;
    if (left + portalWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - portalWidth - 12);
    }

    const spaceBelow = window.innerHeight - rect.bottom;
    let top = rect.bottom + 2;
    if (spaceBelow < 260 && rect.top > 280) {
      top = Math.max(12, rect.top - 280);
    }

    portal.style.left = `${left}px`;
    portal.style.top = `${top}px`;

    setTimeout(() => searchInput.focus(), 10);
  }

  function closePicker() {
    pickerState.open = false;
    document.getElementById("picker-portal").classList.remove("open");
  }

  function renderPickerOptions() {
    const container = document.getElementById("picker-options");
    container.innerHTML = "";

    if (pickerState.filtered.length === 0) {
      container.innerHTML = `<div class="picker-empty">No matching entries found</div>`;
      return;
    }

    pickerState.filtered.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "picker-option" + (idx === pickerState.highlightedIdx ? " highlighted" : "");
      btn.setAttribute("role", "option");

      const tagHtml = opt.tag
        ? `<span class="picker-tag ${opt.tag.cls}">${opt.tag.label}</span>`
        : "";

      btn.innerHTML = `
        <div class="picker-option-main">
          <span class="picker-option-title">${opt.title}</span>
          <span class="picker-option-sub">${opt.sub}</span>
        </div>
        ${tagHtml}
      `;

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectPickerOption(opt);
      });

      container.appendChild(btn);
    });
  }

  function selectPickerOption(opt) {
    const ts = getActiveTimesheet();
    const row = ts.projectRows.find((r) => r.id === pickerState.rowId);
    if (!row) {
      closePicker();
      return;
    }

    if (pickerState.field === "project") {
      if (row.projectId !== opt.value) {
        row.projectId = opt.value;
        row.phaseId = ""; // Clear phase when project changes
      }
      // Auto-append a fresh blank row if the bottom row now has a Project selected (like real Ajera)
      const lastRow = ts.projectRows[ts.projectRows.length - 1];
      if (lastRow && lastRow.projectId) {
        ts.projectRows.push(createBlankProjectRow());
      }
      markDirty();
      closePicker();
      renderActiveTimesheet();
    } else if (pickerState.field === "phase") {
      const phase = opt.raw;
      if (phase.status === "Work Hold" || phase.status === "Closed") {
        const proj = getProject(row.projectId);
        closePicker();
        showAlertModal(
          `Phase Status: ${phase.status}`,
          `<p>Time cannot be entered for <strong>${proj.code} ${proj.name} &mdash; ${phase.name}</strong> because its status is currently <strong>${phase.status}</strong>.</p>
           <p style="color:var(--text-secondary); margin-bottom:0;">Please select an <strong>Active</strong> phase or contact the Project Manager (<strong>${proj.pm}</strong>) to reopen this phase.</p>`
        );
        return;
      }
      row.phaseId = opt.value;
      markDirty();
      closePicker();
      renderActiveTimesheet();
    } else if (pickerState.field === "activity") {
      row.activityId = opt.value;
      markDirty();
      closePicker();
      renderActiveTimesheet();
    }
  }

  /* ======================== Modals ======================== */

  function openNotesRequiredModal(ts, row, dayIdx, proj, phase) {
    if (pendingNotesContext) return; // Already open
    const weekDates = getWeekDates(ts.startDate);
    const dt = weekDates[dayIdx];
    const cell = row.cells[dayIdx];
    const total = (Number(cell.reg) || 0) + (Number(cell.ot) || 0);

    pendingNotesContext = { ts, row, dayIdx, cell, phase };

    document.getElementById("modal-notes-meta").innerHTML = `
      <strong>${proj ? `${proj.code} ${proj.name}` : "Project"}</strong><br />
      Phase: ${phase.name}<br />
      Date: ${DAY_NAMES[dayIdx]} ${formatMD(dt)}/${dt.getFullYear()} &bull; Hours: <strong>${formatHours(total)}</strong>
    `;

    const input = document.getElementById("modal-notes-input");
    input.value = cell.note || "";
    document.getElementById("modal-notes-error").classList.remove("visible");

    document.getElementById("modal-notes-required").classList.add("open");
    setTimeout(() => input.focus(), 30);
  }

  function closeNotesRequiredModal() {
    pendingNotesContext = null;
    document.getElementById("modal-notes-required").classList.remove("open");
  }

  function showAlertModal(title, htmlBody) {
    document.getElementById("modal-alert-title").textContent = title;
    document.getElementById("modal-alert-body").innerHTML = htmlBody;
    document.getElementById("modal-alert").classList.add("open");
    setTimeout(() => document.getElementById("modal-alert-ok").focus(), 20);
  }

  function closeAlertModal() {
    document.getElementById("modal-alert").classList.remove("open");
  }

  function handleSubmitClick() {
    const ts = getActiveTimesheet();
    if (!ts || isTimesheetLocked(ts)) return;

    const totals = computeTimesheetTotals(ts);
    const errors = [];

    if (totals.grandTotal <= 0) {
      errors.push("You have not entered any hours on this timesheet.");
    }

    ts.projectRows.forEach((row, idx) => {
      const hasHours = row.cells.some((c) => (Number(c.reg) || 0) + (Number(c.ot) || 0) > 0);
      if (!hasHours) return;

      if (!row.projectId) errors.push(`Project Time row ${idx + 1} has hours but no Project selected.`);
      if (!row.phaseId) errors.push(`Project Time row ${idx + 1} has hours but no Phase selected.`);
      if (!row.activityId) errors.push(`Project Time row ${idx + 1} has hours but no Activity selected.`);

      const proj = getProject(row.projectId);
      const phase = getPhase(row.projectId, row.phaseId);
      if (phase && phase.requireNotes) {
        row.cells.forEach((c, dIdx) => {
          const hrs = (Number(c.reg) || 0) + (Number(c.ot) || 0);
          if (hrs > 0 && (!c.note || !c.note.trim())) {
            errors.push(
              `Missing required billing note on ${proj ? proj.code : "Row " + (idx + 1)} (${phase.name}) for ${DAY_NAMES[dIdx]}.`
            );
          }
        });
      }
    });

    if (errors.length > 0) {
      renderActiveTimesheet();
      showAlertModal(
        "Cannot Submit Timesheet",
        `<p>Please resolve the following validation issues before submitting:</p>
         <ul style="margin:0; padding-left:18px; color:var(--danger);">${errors
           .map((e) => `<li style="margin-bottom:4px;">${e}</li>`)
           .join("")}</ul>`
      );
      return;
    }

    // Open Click to Certify modal
    document.getElementById("modal-certify-summary").innerHTML = `
      <strong>Period Ending:</strong> ${formatMDY(ts.endDate)}<br />
      <strong>Direct Hours:</strong> ${formatHours(totals.directTotal)} &nbsp;|&nbsp;
      <strong>Overhead Hours:</strong> ${formatHours(totals.overheadTotal)}<br />
      <strong>Total Hours:</strong> ${formatHours(totals.grandTotal)} (Regular: ${formatHours(totals.regTotal)}, OT: ${formatHours(totals.otTotal)})
    `;

    const warnEl = document.getElementById("modal-certify-warning");
    if (totals.grandTotal < window.AJERA_DATA.company.weeklyTargetHours) {
      warnEl.style.display = "block";
      warnEl.textContent = `Heads up: Total hours (${formatHours(totals.grandTotal)}) are below the standard ${formatHours(
        window.AJERA_DATA.company.weeklyTargetHours
      )} hr weekly target. You may still submit if this is intentional.`;
    } else {
      warnEl.style.display = "none";
    }

    document.getElementById("certify-text").textContent = window.AJERA_DATA.company.certificationText;
    const cb = document.getElementById("certify-checkbox");
    cb.checked = false;
    document.getElementById("modal-certify-accept").disabled = true;
    document.getElementById("modal-certify").classList.add("open");
  }

  /* ======================== Secondary Inquiry Views ======================== */

  function renderProjectsInquiry() {
    const tbody = document.getElementById("projects-inquiry-tbody");
    tbody.innerHTML = "";

    window.AJERA_DATA.projects.forEach((p) => {
      p.phases.forEach((ph) => {
        const tr = document.createElement("tr");
        let statusCls = "status-approved";
        if (ph.status === "Work Hold") statusCls = "status-in-progress";
        else if (ph.status === "Closed") statusCls = "status-not-started";
        else if (ph.status === "Marketing") statusCls = "status-submitted";

        tr.innerHTML = `
          <td><strong>${p.code}</strong></td>
          <td>${p.name}</td>
          <td>${p.client}</td>
          <td>${p.pm}</td>
          <td>${ph.name}</td>
          <td><span class="status-badge ${statusCls}">${ph.status}</span></td>
          <td>${ph.requireNotes ? '<strong style="color:var(--deltek-blue);">Required</strong>' : "Optional"}</td>
        `;
        tbody.appendChild(tr);
      });
    });
  }

  function renderComplianceInquiry() {
    const rows = window.AJERA_DATA.firmCompliance.map((r) => {
      const matchedEmp = window.AJERA_DATA.employees.find((e) => r.name.startsWith(e.name));
      if (matchedEmp) {
        const list = getEmployeeTimesheets(matchedEmp.id);
        const curTs = list.find((t) => t.endDate === "2026-12-20") || list[0];
        const liveTotals = curTs ? computeTimesheetTotals(curTs) : { grandTotal: 0 };
        const effectiveStatus =
          curTs.status === "In Progress" && liveTotals.grandTotal === 0
            ? "Not Started"
            : curTs.status;
        return {
          ...r,
          status: effectiveStatus,
          hours: liveTotals.grandTotal,
          lastSaved:
            matchedEmp.id === state.currentEmployeeId
              ? state.lastSavedAt
              : liveTotals.grandTotal > 0
              ? "Today"
              : "—",
        };
      }
      return r;
    });

    const submittedCount = rows.filter((r) => r.status === "Submitted" || r.status === "Approved").length;
    const inProgCount = rows.filter((r) => r.status === "In Progress").length;
    const notStartedCount = rows.filter((r) => r.status === "Not Started").length;

    document.getElementById("compliance-summary-bar").innerHTML = `
      <div class="inquiry-stat">
        <div class="inquiry-stat-label">Total Staff</div>
        <div class="inquiry-stat-val">${rows.length}</div>
      </div>
      <div class="inquiry-stat">
        <div class="inquiry-stat-label">Submitted</div>
        <div class="inquiry-stat-val" style="color:var(--success);">${submittedCount}</div>
      </div>
      <div class="inquiry-stat">
        <div class="inquiry-stat-label">In Progress</div>
        <div class="inquiry-stat-val" style="color:var(--warning);">${inProgCount}</div>
      </div>
      <div class="inquiry-stat">
        <div class="inquiry-stat-label">Not Started</div>
        <div class="inquiry-stat-val" style="color:var(--danger);">${notStartedCount}</div>
      </div>
    `;

    const tbody = document.getElementById("compliance-tbody");
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td><strong>${r.name}</strong></td>
        <td>${r.dept}</td>
        <td>${r.supervisor}</td>
        <td><span class="status-badge ${getStatusClass(r.status)}">${r.status}</span></td>
        <td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:600;">${formatHours(r.hours)}</td>
        <td style="color:var(--text-muted);">${r.lastSaved}</td>
      </tr>
    `
      )
      .join("");
  }

  /* ======================== Ajera CSV Export ======================== */

  function exportAjeraCsv() {
    const ts = getActiveTimesheet();
    if (!ts) return;
    const emp = getEmployee(state.currentEmployeeId);
    const weekDates = getWeekDates(ts.startDate);
    const lines = [
      ["Employee", "Date", "Type", "Project", "Phase", "Activity", "EmployeeType", "RegularHours", "OvertimeHours", "Notes"].join(","),
    ];

    const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;

    ts.projectRows.forEach((row) => {
      const proj = getProject(row.projectId);
      const phase = getPhase(row.projectId, row.phaseId);
      const act = getActivity(row.activityId);
      row.cells.forEach((c, idx) => {
        if ((Number(c.reg) || 0) + (Number(c.ot) || 0) <= 0) return;
        const dt = weekDates[idx];
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        lines.push(
          [
            esc(`${emp.name}, ${emp.credentials}`),
            iso,
            "Direct",
            esc(proj ? `${proj.code} ${proj.name}` : ""),
            esc(phase ? phase.name : ""),
            esc(act ? act.name : ""),
            esc(c.employeeType || emp.defaultEmployeeType),
            formatHours(c.reg),
            formatHours(c.ot),
            esc(c.note),
          ].join(",")
        );
      });
    });

    ts.overheadRows.forEach((row) => {
      const oh = getOverhead(row.overheadId);
      row.cells.forEach((c, idx) => {
        if ((Number(c.reg) || 0) + (Number(c.ot) || 0) <= 0) return;
        const dt = weekDates[idx];
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        lines.push(
          [
            esc(`${emp.name}, ${emp.credentials}`),
            iso,
            "Overhead",
            "",
            "",
            esc(oh ? oh.name : ""),
            esc(c.employeeType || emp.defaultEmployeeType),
            formatHours(c.reg),
            formatHours(c.ot),
            esc(c.note),
          ].join(",")
        );
      });
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ajera-time-import-${ts.endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported Ajera Time Import CSV (${ts.endDate}).`, "success");
  }

  /* ======================== Event Wiring ======================== */

  function closeUserDropdown() {
    document.getElementById("user-dropdown").classList.remove("open");
    document.getElementById("user-menu-btn").setAttribute("aria-expanded", "false");
  }

  function toggleNavDrawer(force) {
    const drawer = document.getElementById("nav-drawer");
    const backdrop = document.getElementById("nav-drawer-backdrop");
    const shouldOpen = typeof force === "boolean" ? force : !drawer.classList.contains("open");
    drawer.classList.toggle("open", shouldOpen);
    backdrop.classList.toggle("open", shouldOpen);
  }

  function wireEvents() {
    // Nav Drawer
    document.getElementById("nav-menu-btn").addEventListener("click", () => toggleNavDrawer());
    document.getElementById("nav-drawer-backdrop").addEventListener("click", () => toggleNavDrawer(false));
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeView = btn.dataset.view;
        toggleNavDrawer(false);
        renderAll();
      });
    });

    // User Menu Dropdown
    document.getElementById("user-menu-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const dd = document.getElementById("user-dropdown");
      const open = !dd.classList.contains("open");
      dd.classList.toggle("open", open);
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("btn-export-csv-menu").addEventListener("click", () => {
      closeUserDropdown();
      exportAjeraCsv();
    });

    document.getElementById("btn-reset-current-week").addEventListener("click", () => {
      closeUserDropdown();
      resetPersonaCurrentWeek(state.currentEmployeeId, true);
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      closeUserDropdown();
      resetAllData(true, state.currentEmployeeId);
    });

    // Global click closes picker & user menu
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#picker-portal") && !e.target.closest(".ajera-picker-btn")) {
        closePicker();
      }
      if (!e.target.closest(".user-menu-wrapper")) {
        closeUserDropdown();
      }
    });

    // Left Pane Filter Tabs
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.filter = tab.dataset.filter;
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        renderTimesheetList();
      });
    });

    // Add Project Row
    document.getElementById("add-project-row-btn").addEventListener("click", () => {
      const ts = getActiveTimesheet();
      if (!ts || isTimesheetLocked(ts)) return;
      ts.projectRows.push(createBlankProjectRow());
      markDirty();
      renderActiveTimesheet();
    });

    // Copy Previous Week Lines
    document.getElementById("btn-copy-prev").addEventListener("click", () => {
      const ts = getActiveTimesheet();
      if (!ts || isTimesheetLocked(ts)) return;
      const empTimesheets = getEmployeeTimesheets(state.currentEmployeeId);
      const idx = empTimesheets.findIndex((t) => t.id === ts.id);
      const prev = empTimesheets[idx + 1];
      if (!prev) {
        showAlertModal("No Previous Timesheet", "There is no prior timesheet to copy project lines from.");
        return;
      }
      const copied = prev.projectRows
        .filter((r) => r.projectId)
        .map((r) => ({
          id: "prow-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          projectId: r.projectId,
          phaseId: r.phaseId,
          activityId: r.activityId,
          cells: Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" })),
        }));
      if (copied.length === 0) return;
      // Remove blank placeholder rows, add copied lines, then keep one trailing blank row
      const existingPopulated = ts.projectRows.filter((r) => r.projectId);
      ts.projectRows = [...existingPopulated, ...copied, createBlankProjectRow()];
      markDirty();
      renderActiveTimesheet();
      showToast(`Copied ${copied.length} project lines from period ending ${formatMDY(prev.endDate)}.`, "info");
    });

    // Print
    document.getElementById("btn-print").addEventListener("click", () => {
      window.print();
    });

    // Save
    document.getElementById("btn-save").addEventListener("click", () => {
      saveState(true);
    });

    // Submit & Unsubmit
    document.getElementById("btn-submit").addEventListener("click", handleSubmitClick);
    document.getElementById("btn-unsubmit").addEventListener("click", () => {
      const ts = getActiveTimesheet();
      if (!ts || ts.status !== "Submitted") return;
      ts.status = "In Progress";
      ts.isCertified = false;
      ts.submittedAt = null;
      saveState(false);
      renderAll();
      showToast("Timesheet unsubmitted and unlocked for editing.", "warning");
    });

    // Hours Detail Inputs Two-Way Binding
    const detailReg = document.getElementById("detail-reg");
    const detailOt = document.getElementById("detail-ot");
    const detailEmpType = document.getElementById("detail-emp-type");
    const detailNotes = document.getElementById("detail-notes");

    function updateGridInputFromDetail(ctx) {
      const input = document.querySelector(
        `input.hours-input[data-section="${ctx.section}"][data-row-id="${ctx.row.id}"][data-day-idx="${ctx.dayIdx}"]`
      );
      if (!input) return;
      const tot = (Number(ctx.cell.reg) || 0) + (Number(ctx.cell.ot) || 0);
      input.value = tot > 0 ? formatHours(tot) : "";
      updateCellVisualFlags(input.closest("td"), ctx.cell, ctx.phase);
    }

    detailReg.addEventListener("input", () => {
      const ts = getActiveTimesheet();
      const ctx = getSelectedCellContext(ts);
      if (!ctx || isTimesheetLocked(ts)) return;
      ctx.cell.reg = parseHoursInput(detailReg.value);
      markDirty();
      updateGridInputFromDetail(ctx);
      refreshCalculatedTotalsOnly();
    });

    detailOt.addEventListener("input", () => {
      const ts = getActiveTimesheet();
      const ctx = getSelectedCellContext(ts);
      if (!ctx || isTimesheetLocked(ts)) return;
      ctx.cell.ot = parseHoursInput(detailOt.value);
      markDirty();
      updateGridInputFromDetail(ctx);
      refreshCalculatedTotalsOnly();
    });

    detailEmpType.addEventListener("change", () => {
      const ts = getActiveTimesheet();
      const ctx = getSelectedCellContext(ts);
      if (!ctx || isTimesheetLocked(ts)) return;
      ctx.cell.employeeType = detailEmpType.value;
      markDirty();
    });

    detailNotes.addEventListener("input", () => {
      const ts = getActiveTimesheet();
      const ctx = getSelectedCellContext(ts);
      if (!ctx || ts.status === "Approved") return;
      ctx.cell.note = detailNotes.value;
      markDirty();
      updateGridInputFromDetail(ctx);
      const notesStatus = document.getElementById("detail-notes-status");
      if (ctx.cell.note.trim()) {
        notesStatus.textContent = "Note attached";
        notesStatus.style.color = "var(--success)";
      } else if (ctx.requireNotes) {
        notesStatus.textContent = "Billing note required for this entry";
        notesStatus.style.color = "var(--danger)";
      } else {
        notesStatus.textContent = "";
      }
    });

    // Picker Search & Keyboard Navigation
    const pickerSearch = document.getElementById("picker-search-input");
    pickerSearch.addEventListener("input", () => {
      const q = pickerSearch.value.trim().toLowerCase();
      pickerState.filtered = pickerState.options.filter((o) => o.searchText.includes(q));
      pickerState.highlightedIdx = 0;
      renderPickerOptions();
    });

    pickerSearch.addEventListener("keydown", (e) => {
      if (!pickerState.open) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        pickerState.highlightedIdx = Math.min(
          pickerState.filtered.length - 1,
          pickerState.highlightedIdx + 1
        );
        renderPickerOptions();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        pickerState.highlightedIdx = Math.max(0, pickerState.highlightedIdx - 1);
        renderPickerOptions();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = pickerState.filtered[pickerState.highlightedIdx];
        if (chosen) selectPickerOption(chosen);
      } else if (e.key === "Escape") {
        closePicker();
      }
    });

    // Modal 1: Notes Required
    document.getElementById("modal-notes-save").addEventListener("click", () => {
      if (!pendingNotesContext) return;
      const val = document.getElementById("modal-notes-input").value.trim();
      if (!val) {
        document.getElementById("modal-notes-error").classList.add("visible");
        document.getElementById("modal-notes-input").focus();
        return;
      }
      pendingNotesContext.cell.note = val;
      markDirty();
      closeNotesRequiredModal();
      renderActiveTimesheet();
    });

    document.getElementById("modal-notes-cancel").addEventListener("click", () => {
      if (!pendingNotesContext) return;
      // Authentic Ajera behavior: canceling required notes clears the hours entered
      pendingNotesContext.cell.reg = 0;
      pendingNotesContext.cell.ot = 0;
      pendingNotesContext.cell.note = "";
      markDirty();
      closeNotesRequiredModal();
      renderActiveTimesheet();
      showToast("Entry cleared because required billing notes were not provided.", "warning");
    });

    // Modal 2: Alert
    document.getElementById("modal-alert-ok").addEventListener("click", closeAlertModal);
    document.getElementById("modal-alert-x").addEventListener("click", closeAlertModal);

    // Modal 3: Certify & Submit
    const certCb = document.getElementById("certify-checkbox");
    certCb.addEventListener("change", () => {
      document.getElementById("modal-certify-accept").disabled = !certCb.checked;
    });

    const closeCertify = () => document.getElementById("modal-certify").classList.remove("open");
    document.getElementById("modal-certify-cancel").addEventListener("click", closeCertify);
    document.getElementById("modal-certify-x").addEventListener("click", closeCertify);

    document.getElementById("modal-certify-accept").addEventListener("click", () => {
      const ts = getActiveTimesheet();
      if (!ts) return;
      const now = new Date();
      const stamp = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
      ts.status = "Submitted";
      ts.isCertified = true;
      ts.certifiedAt = stamp;
      ts.submittedAt = stamp;
      closeCertify();
      saveState(false);
      renderAll();
      showToast("Timesheet certified and submitted for approval.", "success");
    });

    // Modal 4: New Timesheet
    const newModal = document.getElementById("modal-new-ts");
    const closeNewModal = () => newModal.classList.remove("open");
    document.getElementById("btn-new-timesheet").addEventListener("click", () => {
      newModal.classList.add("open");
    });
    document.getElementById("modal-new-ts-cancel").addEventListener("click", closeNewModal);
    document.getElementById("modal-new-ts-x").addEventListener("click", closeNewModal);

    document.getElementById("modal-new-ts-ok").addEventListener("click", () => {
      const endIso = document.getElementById("new-ts-end-date").value;
      if (!endIso) return;

      const empTimesheets = getEmployeeTimesheets(state.currentEmployeeId);
      if (empTimesheets.some((t) => t.endDate === endIso)) {
        closeNewModal();
        showAlertModal("Timesheet Exists", `A timesheet ending ${formatMDY(endIso)} already exists.`);
        return;
      }

      const endDt = parseISODate(endIso);
      const startDt = new Date(endDt);
      startDt.setDate(endDt.getDate() - 6);
      const startIso = `${startDt.getFullYear()}-${String(startDt.getMonth() + 1).padStart(2, "0")}-${String(startDt.getDate()).padStart(2, "0")}`;

      const includeRecent = document.getElementById("new-ts-include-recent").checked;
      const includeSched = document.getElementById("new-ts-include-scheduled").checked;

      let projectRows = [];
      if (includeRecent && empTimesheets[0]) {
        projectRows = empTimesheets[0].projectRows
          .filter((r) => r.projectId)
          .map((r) => ({
            id: "prow-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
            projectId: r.projectId,
            phaseId: r.phaseId,
            activityId: r.activityId,
            cells: Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" })),
          }));
      }
      if (includeSched) {
        projectRows.push({
          id: "prow-sched-" + Date.now(),
          projectId: "26-027",
          phaseId: "26-027-02",
          activityId: "act-civil",
          cells: Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" })),
        });
      }
      projectRows.push(createBlankProjectRow());

      const newTs = {
        id: `${state.currentEmployeeId}-ts-${endIso}`,
        employeeId: state.currentEmployeeId,
        startDate: startIso,
        endDate: endIso,
        status: "In Progress",
        isCertified: false,
        certifiedAt: null,
        submittedAt: null,
        approvedBy: null,
        projectRows,
        overheadRows: window.AJERA_DATA.overheadTypes.map((oh) => ({
          id: "row-" + oh.id + "-" + Date.now(),
          overheadId: oh.id,
          cells: Array.from({ length: 7 }, () => ({ reg: 0, ot: 0, note: "", employeeType: "" })),
        })),
      };

      empTimesheets.unshift(newTs);
      setActiveTimesheetId(newTs.id, state.currentEmployeeId);
      state.activeCell = null;
      closeNewModal();
      saveState(false);
      renderAll();
      showToast(`Created timesheet for period ending ${formatMDY(endIso)}.`, "success");
    });

    // Keyboard shortcut Ctrl+S / Cmd+S to Save
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveState(true);
      }
    });
  }

  /* ======================== Init ======================== */

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    applyUrlParams();
    wireEvents();
    renderAll();
  });
})();
