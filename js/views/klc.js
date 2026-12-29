import { formatRateOrBlank, formatDisplayDate, normalizeDateIso } from '../utils/formatters.js';
import {
    isValidRealClass,
    getClassCategory,
    getGradeLevel,
    getClassName,
    isStatusPresent,
    isStatusSick,
    getUniqueStudents,
    getUniqueLearningModules,
    calculateGradeLevelMetrics,
    calculatePerSessionMetrics
} from '../utils/helpers.js';
import { showToast, switchTab } from '../ui/navigation.js';

let summaryMonthMode = 'all';
let appState = null;

export function mountKlcViews() {
    document.getElementById('view-klc-summary').innerHTML = `
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-soft flex items-center space-x-3">
                <div class="w-10 h-10 bg-kaura-100 text-kaura-800 rounded-xl flex items-center justify-center text-base font-bold shrink-0"><i class="fa-solid fa-chart-line"></i></div>
                <div><p class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Total Attendance</p><h3 id="summaryAvgPercentage" class="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">—</h3></div>
            </div>
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-soft flex items-center space-x-3">
                <div class="w-10 h-10 bg-sky-100 text-sky-700 rounded-xl flex items-center justify-center text-base font-bold shrink-0"><i class="fa-solid fa-language"></i></div>
                <div><p class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">English Attendance</p><h3 id="summaryAvgEnglish" class="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">—</h3></div>
            </div>
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-soft flex items-center space-x-3">
                <div class="w-10 h-10 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center text-base font-bold shrink-0"><i class="fa-solid fa-computer"></i></div>
                <div><p class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Computer Attendance</p><h3 id="summaryAvgComputer" class="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">—</h3></div>
            </div>
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-soft flex items-center space-x-3">
                <div class="w-10 h-10 bg-rose-100 text-rose-700 rounded-xl flex items-center justify-center text-base font-bold shrink-0"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div><p class="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Below 75%</p><h3 id="summaryLowAttendanceCount" class="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">0</h3></div>
            </div>
        </div>

        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-4">
            <div class="pb-3 border-b border-slate-100">
                <span class="bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-emerald-200 inline-block mb-1">Grade Level Breakdown</span>
                <h3 class="text-base sm:text-lg font-bold text-slate-900">Attendance by Grade Level (SD, SMP, SMA)</h3>
                <p class="text-xs text-slate-500 font-medium">Levels with 0 logs remain blank (-) and are excluded from the overall simple average.</p>
            </div>
            <div class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table class="w-full text-left border-collapse min-w-[540px] text-xs">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 uppercase tracking-wider font-extrabold border-b border-slate-200">
                            <th class="p-3.5">Grade Level</th><th class="p-3.5 text-center">Present / Total Logs</th>
                            <th class="p-3.5 text-center">English Attendance</th><th class="p-3.5 text-center">Computer Attendance</th><th class="p-3.5 text-center">Total Attendance</th>
                        </tr>
                    </thead>
                    <tbody id="gradeLevelSummaryTableBody" class="divide-y divide-slate-100 font-medium text-slate-800"></tbody>
                    <tfoot id="gradeLevelSummaryTableFooter" class="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900"></tfoot>
                </table>
            </div>
        </div>

        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <span class="bg-kaura-100 text-kaura-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-kaura-200 inline-block mb-1">Analytics</span>
                    <h2 class="text-lg sm:text-xl font-bold text-slate-900">Student Attendance Summary</h2>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <div class="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button id="btnViewTable" onclick="window.toggleSummaryViewMode('table')" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-xs cursor-pointer"><i class="fa-solid fa-list text-xs mr-1"></i> Table</button>
                        <button id="btnViewMatrix" onclick="window.toggleSummaryViewMode('matrix')" class="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"><i class="fa-solid fa-border-all text-xs mr-1"></i> Matrix Grid</button>
                    </div>
                    <button onclick="window.exportToCSV()" class="touch-btn bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-sm">
                        <i class="fa-solid fa-file-excel"></i><span>Export CSV</span>
                    </button>
                </div>
            </div>

            <div class="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl space-y-3">
                <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                    <div class="md:col-span-5 flex items-center bg-white p-1 rounded-xl border border-slate-200/80">
                        <button id="summaryBtnAllMonths" onclick="window.setSummaryMonthMode('all')" class="flex-1 py-1.5 px-3 rounded-lg text-xs font-extrabold bg-kaura-800 text-white transition cursor-pointer text-center">All Time</button>
                        <button id="summaryBtnCurrentMonth" onclick="window.setSummaryMonthMode('current')" class="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center">This Month</button>
                        <button id="summaryBtnCustomMonth" onclick="window.setSummaryMonthMode('custom')" class="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer text-center">Select Month</button>
                    </div>
                    <div id="summaryCustomMonthPickerWrapper" class="md:col-span-3 relative hidden">
                        <input type="month" id="summaryFilterMonth" onchange="window.onSummaryFilterChange()" class="touch-btn w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white cursor-pointer">
                    </div>
                    <div class="md:col-span-4">
                        <select id="summaryFilterClass" onchange="window.onSummaryFilterChange()" class="touch-btn w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white cursor-pointer"><option value="">All Classes</option></select>
                    </div>
                    <div class="md:col-span-12 relative">
                        <i class="fa-solid fa-magnifying-glass absolute left-3 top-3 text-slate-400 text-xs"></i>
                        <input type="text" id="summarySearchInput" onkeyup="window.onSummaryFilterChange()" placeholder="Search student by name or ID..." class="touch-btn w-full border border-slate-300 rounded-xl pl-8 pr-8 py-2 text-xs font-medium bg-white">
                    </div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60 text-xs">
                    <div id="summaryActiveFilterChips" class="flex flex-wrap items-center gap-1.5"></div>
                    <div class="flex items-center gap-2">
                        <button onclick="window.inspectJulyComputerKLC()" class="text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 transition cursor-pointer"><i class="fa-solid fa-computer text-[10px] mr-1"></i>Check July Computer</button>
                        <button id="summaryResetFiltersBtn" onclick="window.resetSummaryFilters()" class="hidden text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 transition cursor-pointer">Reset Filters</button>
                    </div>
                </div>
            </div>

            <div id="julyKomputerDiagnosticPanel" class="hidden bg-purple-50/80 border border-purple-200 rounded-2xl p-4 space-y-3"></div>

            <div id="summaryTableView" class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table class="w-full text-left border-collapse min-w-[640px]">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider font-extrabold border-b border-slate-200">
                            <th class="p-3.5">Student ID & Name</th><th class="p-3.5">Enrolled Classes</th>
                            <th class="p-3.5 text-center">Sessions</th><th class="p-3.5 text-center">Present</th>
                            <th class="p-3.5 text-center">Absent</th><th class="p-3.5 text-center">Sick</th>
                            <th class="p-3.5 text-center w-40">Rate</th><th class="p-3.5 text-center">Status</th><th class="p-3.5 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="summaryTableBody" class="divide-y divide-slate-100 text-xs font-medium text-slate-800"></tbody>
                </table>
            </div>

            <div id="summaryMatrixView" class="hidden overflow-x-auto border border-slate-200 rounded-xl bg-white p-4">
                <div class="mb-3 flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Green = Present | Red = Absent | Yellow = Sick</span>
                    <span id="matrixSessionCountBadge" class="px-2 py-0.5 rounded bg-slate-100 font-bold font-mono">0 Dates</span>
                </div>
                <div id="matrixGridContainer" class="overflow-x-auto custom-scrollbar"></div>
            </div>
        </div>
    `;

    document.getElementById('view-klc-insights').innerHTML = `
        <div class="bg-white rounded-3xl shadow-card border border-slate-200/80 p-6 sm:p-8 space-y-6">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                    <span class="bg-sky-100 text-sky-800 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border border-sky-200 inline-block mb-1.5">Curriculum Insights & Evaluation 2026/2027</span>
                    <h2 class="text-xl sm:text-2xl font-black text-slate-900">Kaura Learning Centre Pedagogical Insights</h2>
                </div>
                <span id="insightsOverallBadge" class="bg-emerald-50 text-emerald-700 font-extrabold text-xs px-3.5 py-2 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-check text-emerald-500"></i> Active Grade Levels Avg: —
                </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="bg-sky-50/70 p-5 rounded-2xl border border-sky-100"><h3 class="font-black text-slate-900 text-sm">Contextual English Study</h3><p class="text-xs text-slate-600 mt-1">Outdoor field walks around Kaura help students absorb natural flora and fauna vocabulary instantly.</p></div>
                <div class="bg-amber-50/70 p-5 rounded-2xl border border-amber-100"><h3 class="font-black text-slate-900 text-sm">Financial Numeracy & Excel</h3><p class="text-xs text-slate-600 mt-1">Rp 10M Dream Room Budgeting project connects math logic with spreadsheet and cashier simulations.</p></div>
                <div class="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-100"><h3 class="font-black text-slate-900 text-sm">Kaura Festival Collaboration</h3><p class="text-xs text-slate-600 mt-1">Cross-grade brainstorming where students craft English narratives and digital PPT presentations.</p></div>
            </div>
        </div>
    `;

    document.getElementById('view-klc-materi').innerHTML = `
        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-6">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div><span class="bg-amber-100 text-amber-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-amber-200 inline-block mb-1">Repository</span><h2 class="text-xl font-bold text-slate-900">Learning Modules & Resources</h2></div>
                <div class="flex flex-col sm:flex-row gap-2.5">
                    <select id="materiFilterClass" onchange="window.renderMateriGrid()" class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white"><option value="">All Classes</option></select>
                    <input type="text" id="materiSearchInput" onkeyup="window.renderMateriGrid()" placeholder="Search topic or link..." class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium">
                </div>
            </div>
            <div class="grid grid-cols-3 gap-3 text-center">
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50"><p class="text-[11px] font-extrabold text-slate-400 uppercase">Total Modules</p><h3 id="statTotalUniqueModules" class="text-lg font-bold text-slate-900">0</h3></div>
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50"><p class="text-[11px] font-extrabold text-slate-400 uppercase">English</p><h3 id="statEngModules" class="text-lg font-bold text-sky-700">0</h3></div>
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50"><p class="text-[11px] font-extrabold text-slate-400 uppercase">Computer</p><h3 id="statCompModules" class="text-lg font-bold text-emerald-700">0</h3></div>
            </div>
            <div id="materiGridContainer" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
        </div>
    `;

    document.getElementById('view-klc-siswa').innerHTML = `
        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div><span class="bg-kaura-100 text-kaura-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-kaura-200 inline-block mb-1">Database</span><h2 class="text-xl font-bold text-slate-900">Student Directory</h2></div>
                <div class="flex flex-col sm:flex-row gap-2.5">
                    <select id="filterStudentKelas" onchange="window.renderStudentTable()" class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white"><option value="">All Classes</option></select>
                    <input type="text" id="searchStudentInput" onkeyup="window.renderStudentTable()" placeholder="Search ID or Name..." class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium">
                </div>
            </div>
            <div class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table class="w-full text-left border-collapse min-w-[560px]">
                    <thead><tr class="bg-slate-100 text-slate-700 text-xs uppercase font-extrabold border-b border-slate-200"><th class="p-3.5">Student ID</th><th class="p-3.5">Full Student Name</th><th class="p-3.5">Enrolled Classes</th><th class="p-3.5">Status</th></tr></thead>
                    <tbody id="masterStudentTableBody" class="divide-y divide-slate-100 text-xs font-medium text-slate-800"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('view-klc-kelas').innerHTML = `
        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-5">
            <div class="pb-4 border-b border-slate-100">
                <span class="bg-kaura-100 text-kaura-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-kaura-200 inline-block mb-1">Weekly Schedule</span>
                <h2 class="text-xl font-bold text-slate-900">KLC Classes Calendar</h2>
            </div>
            <div id="classListGrid"></div>
        </div>
    `;

    document.getElementById('view-klc-log').innerHTML = `
        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div><span class="bg-kaura-100 text-kaura-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-kaura-200 inline-block mb-1">Audit Trail</span><h2 class="text-xl font-bold text-slate-900">Attendance Audit Log</h2></div>
                <div class="flex flex-col sm:flex-row gap-2.5">
                    <select id="filterLogKelas" onchange="window.renderLogTable()" class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white"><option value="">All Classes</option></select>
                    <input type="text" id="searchLogInput" onkeyup="window.renderLogTable()" placeholder="Search student..." class="touch-btn border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium">
                </div>
            </div>
            <div class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table class="w-full text-left border-collapse min-w-[750px]">
                    <thead><tr class="bg-slate-100 text-slate-700 text-xs uppercase font-extrabold border-b border-slate-200"><th class="p-3.5">Date</th><th class="p-3.5">Student</th><th class="p-3.5">Class</th><th class="p-3.5 text-center">Status</th><th class="p-3.5">Topic</th><th class="p-3.5 text-center">Link</th><th class="p-3.5">Remark</th></tr></thead>
                    <tbody id="logTableBody" class="divide-y divide-slate-100 text-xs font-medium text-slate-800"></tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('view-klc-reports').innerHTML = `
        <div class="bg-white rounded-2xl shadow-card border border-slate-200/80 p-5 sm:p-7 space-y-6">
            <div class="pb-4 border-b border-slate-100">
                <span class="bg-kaura-100 text-kaura-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-kaura-200 inline-block mb-1">Analytics</span>
                <h2 class="text-xl font-bold text-slate-900">Period & Performance Report</h2>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div><label class="block text-xs font-extrabold text-slate-700 uppercase mb-1">Filter Type</label><select id="reportTypeSelect" onchange="window.toggleReportMode()" class="touch-btn w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"><option value="month">Monthly Report</option><option value="range">Custom Date Range</option></select></div>
                <div id="monthSelectorWrapper"><label class="block text-xs font-extrabold text-slate-700 uppercase mb-1">Month</label><input type="month" id="reportMonthInput" onchange="window.renderReportData()" class="touch-btn w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"></div>
                <div id="startDateWrapper" class="hidden"><label class="block text-xs font-extrabold text-slate-700 uppercase mb-1">Start Date</label><input type="date" id="reportStartDate" onchange="window.renderReportData()" class="touch-btn w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"></div>
                <div id="endDateWrapper" class="hidden"><label class="block text-xs font-extrabold text-slate-700 uppercase mb-1">End Date</label><input type="date" id="reportEndDate" onchange="window.renderReportData()" class="touch-btn w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"></div>
                <div><label class="block text-xs font-extrabold text-slate-700 uppercase mb-1">Class</label><select id="reportClassSelect" onchange="window.renderReportData()" class="touch-btn w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"><option value="">All Classes</option></select></div>
            </div>
            <div class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table class="w-full text-left border-collapse text-xs min-w-[540px]">
                    <thead><tr class="bg-slate-100 text-slate-700 uppercase font-extrabold border-b border-slate-200"><th class="p-3.5">Grade Level</th><th class="p-3.5 text-center">Present / Total Logs</th><th class="p-3.5 text-center">English</th><th class="p-3.5 text-center">Computer</th><th class="p-3.5 text-center">Total</th></tr></thead>
                    <tbody id="reportGradeTableBody" class="divide-y divide-slate-100 font-medium text-slate-800"></tbody>
                    <tfoot id="reportGradeTableFooter" class="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900"></tfoot>
                </table>
            </div>
            <div class="space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <h3 class="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Per-Session Attendance Recap</h3>
                    <div class="flex gap-2">
                        <span id="rataRataPartisipasiBadge" class="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-emerald-700 text-white">Average Participation: -</span>
                        <span id="perClassReportCountBadge" class="px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-kaura-100 text-kaura-800 border border-kaura-200">0 Sessions</span>
                    </div>
                </div>
                <div class="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                    <table class="w-full text-left border-collapse text-xs min-w-[600px]">
                        <thead><tr class="bg-slate-100 text-slate-700 uppercase font-extrabold border-b border-slate-200"><th class="p-3.5">Date</th><th class="p-3.5">Class</th><th class="p-3.5">Topic</th><th class="p-3.5 text-center">Present / Total</th><th class="p-3.5 text-center">Session Rate</th></tr></thead>
                        <tbody id="perClassReportTableBody" class="divide-y divide-slate-100 font-medium text-slate-800"></tbody>
                        <tfoot id="perClassReportTableFooter" class="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-900"></tfoot>
                    </table>
                </div>
            </div>
        </div>
    `;
}

export function bindKlcState(state) {
    appState = state;
}

export function populateClassSelects() {
    if (!appState) return;
    const selectIds = ['summaryFilterClass', 'materiFilterClass', 'filterStudentKelas', 'filterLogKelas', 'reportClassSelect'];
    const validClasses = (appState.klcClasses || []).filter(c => isValidRealClass(c.id));

    selectIds.forEach(elId => {
        const sel = document.getElementById(elId);
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = `<option value="">All Classes</option>` +
            validClasses.map(c => `<option value="${c.id}">${c.name} (${c.id})</option>`).join('');
        if (prev) sel.value = prev;
    });
}

function renderGradeLevelTable(logsSubset, tbodyId, tfootId) {
    const tbody = document.getElementById(tbodyId);
    const tfoot = document.getElementById(tfootId);
    const metrics = calculateGradeLevelMetrics(logsSubset);
    if (!tbody) return metrics;

    let sumPres = 0, sumTot = 0;
    tbody.innerHTML = ['SD', 'SMP', 'SMA'].map(lvl => {
        const d = metrics.levels[lvl];
        sumPres += d.present;
        sumTot += d.total;
        return `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-3.5 font-extrabold text-slate-900">${lvl}</td>
                <td class="p-3.5 text-center font-mono text-slate-700">${d.total > 0 ? `${d.present} / ${d.total}` : '-'}</td>
                <td class="p-3.5 text-center font-extrabold text-sky-700">${formatRateOrBlank(d.engRate, 1)}</td>
                <td class="p-3.5 text-center font-extrabold text-purple-700">${formatRateOrBlank(d.compRate, 1)}</td>
                <td class="p-3.5 text-center font-extrabold text-emerald-700">${formatRateOrBlank(d.totalRate, 1)}</td>
            </tr>`;
    }).join('');

    if (tfoot) {
        tfoot.innerHTML = `
            <tr class="bg-slate-100 border-t-2 border-slate-200">
                <td class="p-3.5 uppercase text-[11px] tracking-wider font-extrabold">Simple Average (Non-Blank)</td>
                <td class="p-3.5 text-center font-mono">${sumPres} / ${sumTot}</td>
                <td class="p-3.5 text-center font-black text-sky-800">${formatRateOrBlank(metrics.avgEnglish, 1)}</td>
                <td class="p-3.5 text-center font-black text-purple-800">${formatRateOrBlank(metrics.avgComputer, 1)}</td>
                <td class="p-3.5 text-center font-black text-emerald-800">${formatRateOrBlank(metrics.avgTotal, 1)}</td>
            </tr>`;
    }
    return metrics;
}

function getFilteredSummaryLogs() {
    const clsFilter = (document.getElementById('summaryFilterClass')?.value || '').trim().toUpperCase();
    const searchFilter = (document.getElementById('summarySearchInput')?.value || '').trim().toLowerCase();
    const monthVal = document.getElementById('summaryFilterMonth')?.value || '';

    return (appState?.logs || []).filter(l => {
        if (!l || !l.status || String(l.status).trim() === '') return false;
        const d = normalizeDateIso(l.tanggal);
        if (summaryMonthMode !== 'all' && monthVal && !d.startsWith(monthVal)) return false;
        if (clsFilter && String(l.kodeKelas || '').trim().toUpperCase() !== clsFilter) return false;
        if (searchFilter && !`${l.idSiswa || ''} ${l.namaSiswa || ''}`.toLowerCase().includes(searchFilter)) return false;
        return true;
    });
}

export function renderSummaryTable() {
    if (!appState) return;
    const filteredLogs = getFilteredSummaryLogs();
    const monthVal = document.getElementById('summaryFilterMonth')?.value || '';
    const monthLogs = (summaryMonthMode !== 'all' && monthVal)
        ? (appState.logs || []).filter(l => l && l.status && normalizeDateIso(l.tanggal).startsWith(monthVal))
        : filteredLogs;

    const gradeMetrics = renderGradeLevelTable(monthLogs, 'gradeLevelSummaryTableBody', 'gradeLevelSummaryTableFooter');
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
    setText('summaryAvgPercentage', formatRateOrBlank(gradeMetrics.avgTotal, 1));
    setText('summaryAvgEnglish', formatRateOrBlank(gradeMetrics.avgEnglish, 1));
    setText('summaryAvgComputer', formatRateOrBlank(gradeMetrics.avgComputer, 1));

    const stuMap = new Map();
    filteredLogs.forEach(l => {
        const id = String(l.idSiswa || l.namaSiswa || '').trim().toUpperCase();
        if (!id) return;
        if (!stuMap.has(id)) {
            stuMap.set(id, { id: l.idSiswa || id, name: l.namaSiswa || id, classes: new Set(), sessions: 0, present: 0, absent: 0, sick: 0 });
        }
        const entry = stuMap.get(id);
        if (l.namaKelas || l.kodeKelas) entry.classes.add(l.namaKelas || l.kodeKelas);
        entry.sessions += 1;
        if (isStatusPresent(l.status)) entry.present += 1;
        else if (isStatusSick(l.status)) entry.sick += 1;
        else entry.absent += 1;
    });

    const rows = Array.from(stuMap.values()).sort((a, b) => a.name.localeCompare(b.name));
    let lowCount = 0;
    const tbody = document.getElementById('summaryTableBody');
    if (tbody) {
        tbody.innerHTML = rows.length === 0
            ? `<tr><td colspan="9" class="p-8 text-center text-slate-400 font-semibold">No attendance logs match the active filter.</td></tr>`
            : rows.map(r => {
                const rate = r.sessions > 0 ? (r.present / r.sessions) * 100 : 0;
                if (rate < 75) lowCount++;
                const barColor = rate >= 85 ? 'bg-emerald-500' : (rate >= 75 ? 'bg-amber-500' : 'bg-rose-500');
                const badge = rate >= 85
                    ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">Excellent</span>`
                    : (rate >= 75
                        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">Good</span>`
                        : `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">Attention</span>`);
                return `
                    <tr class="hover:bg-slate-50 transition">
                        <td class="p-3.5"><div class="font-extrabold text-slate-900">${r.name}</div><div class="text-[11px] font-mono text-slate-400">${r.id}</div></td>
                        <td class="p-3.5 text-slate-600">${Array.from(r.classes).join(', ') || '-'}</td>
                        <td class="p-3.5 text-center font-bold">${r.sessions}</td>
                        <td class="p-3.5 text-center font-bold text-emerald-700">${r.present}</td>
                        <td class="p-3.5 text-center font-bold text-rose-600">${r.absent}</td>
                        <td class="p-3.5 text-center font-bold text-amber-600">${r.sick}</td>
                        <td class="p-3.5"><div class="flex items-center gap-2"><div class="flex-grow bg-slate-100 h-2 rounded-full overflow-hidden"><div class="${barColor} h-full" style="width:${rate.toFixed(0)}%"></div></div><span class="font-extrabold w-11 text-right">${rate.toFixed(1)}%</span></div></td>
                        <td class="p-3.5 text-center">${badge}</td>
                        <td class="p-3.5 text-center"><button onclick="window.openModalSummaryDetail('${String(r.id).replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-kaura-800 hover:text-white font-bold text-[11px] cursor-pointer">Details</button></td>
                    </tr>`;
            }).join('');
    }
    setText('summaryLowAttendanceCount', lowCount);
    renderMatrixGrid(filteredLogs, rows);
}

function renderMatrixGrid(filteredLogs, studentRows) {
    const container = document.getElementById('matrixGridContainer');
    const badge = document.getElementById('matrixSessionCountBadge');
    if (!container) return;
    const dates = [...new Set(filteredLogs.map(l => normalizeDateIso(l.tanggal)).filter(Boolean))].sort();
    if (badge) badge.innerText = `${dates.length} Dates`;
    if (!dates.length || !studentRows.length) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6 font-semibold">No matrix records available.</p>`;
        return;
    }
    const lookup = new Map();
    filteredLogs.forEach(l => lookup.set(`${String(l.idSiswa || l.namaSiswa).trim().toUpperCase()}|${normalizeDateIso(l.tanggal)}`, l.status));
    let html = `<table class="w-full text-left border-collapse text-[11px]"><thead><tr class="bg-slate-100 border-b"><th class="p-2.5 font-extrabold sticky left-0 bg-slate-100">Student</th>`;
    dates.forEach(d => { html += `<th class="p-2 text-center font-mono font-bold">${d.slice(5)}</th>`; });
    html += `</tr></thead><tbody class="divide-y divide-slate-100">`;
    studentRows.forEach(stu => {
        html += `<tr class="hover:bg-slate-50"><td class="p-2.5 font-bold sticky left-0 bg-white whitespace-nowrap">${stu.name}</td>`;
        dates.forEach(d => {
            const st = lookup.get(`${String(stu.id).trim().toUpperCase()}|${d}`);
            let cell = `<span class="text-slate-300">·</span>`;
            if (st) {
                if (isStatusPresent(st)) cell = `<span class="inline-block w-5 h-5 leading-5 rounded bg-emerald-100 text-emerald-700 font-black">P</span>`;
                else if (isStatusSick(st)) cell = `<span class="inline-block w-5 h-5 leading-5 rounded bg-amber-100 text-amber-700 font-black">S</span>`;
                else cell = `<span class="inline-block w-5 h-5 leading-5 rounded bg-rose-100 text-rose-700 font-black">A</span>`;
            }
            html += `<td class="p-2 text-center">${cell}</td>`;
        });
        html += `</tr>`;
    });
    container.innerHTML = `${html}</tbody></table>`;
}

export function renderMateriGrid() {
    const container = document.getElementById('materiGridContainer');
    if (!container || !appState) return;
    const clsFilter = (document.getElementById('materiFilterClass')?.value || '').trim().toUpperCase();
    const search = (document.getElementById('materiSearchInput')?.value || '').trim().toLowerCase();
    const allMods = getUniqueLearningModules(appState.manualModules, appState.logs, appState.klcClasses);
    let eng = 0, comp = 0;
    allMods.forEach(m => getClassCategory(m.classId, m.className) === 'Computer' ? comp++ : eng++);
    document.getElementById('statTotalUniqueModules').innerText = allMods.length;
    document.getElementById('statEngModules').innerText = eng;
    document.getElementById('statCompModules').innerText = comp;
    const filtered = allMods.filter(m => (!clsFilter || String(m.classId).toUpperCase() === clsFilter) && (!search || `${m.topic} ${m.className} ${m.url}`.toLowerCase().includes(search)));
    container.innerHTML = filtered.length === 0
        ? `<div class="col-span-full p-8 text-center text-slate-400 text-xs font-semibold border border-dashed rounded-2xl">No learning modules found.</div>`
        : filtered.map(m => {
            const isComp = getClassCategory(m.classId, m.className) === 'Computer';
            return `<div class="p-4 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between gap-3">
                <div class="space-y-2"><div class="flex justify-between gap-2"><span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold ${isComp ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'}">${m.className || 'General'}</span><span class="text-[11px] font-mono text-slate-400">${m.date}</span></div><h4 class="font-extrabold text-slate-900 text-sm">${m.topic}</h4></div>
                <a href="${m.url}" target="_blank" rel="noopener noreferrer" class="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-kaura-800 text-white text-xs font-bold text-center transition">Open Resource</a>
            </div>`;
        }).join('');
}

export function renderStudentTable() {
    const tbody = document.getElementById('masterStudentTableBody');
    if (!tbody || !appState) return;
    const clsFilter = (document.getElementById('filterStudentKelas')?.value || '').trim().toUpperCase();
    const search = (document.getElementById('searchStudentInput')?.value || '').trim().toLowerCase();
    const list = getUniqueStudents(appState.students, appState.logs).filter(s =>
        (!clsFilter || s.classes.some(c => String(c.id || c).toUpperCase() === clsFilter)) &&
        (!search || `${s.id} ${s.name}`.toLowerCase().includes(search))
    );
    tbody.innerHTML = list.map(s => `
        <tr class="hover:bg-slate-50"><td class="p-3.5 font-mono font-bold">${s.id}</td><td class="p-3.5 font-extrabold">${s.name}</td>
        <td class="p-3.5">${s.classes.map(c => `<span class="inline-block px-2 py-0.5 rounded bg-sky-50 text-sky-800 text-[10px] font-bold mr-1">${c.name || c.id}</span>`).join('') || '-'}</td>
        <td class="p-3.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${s.status}</span></td></tr>`).join('');
}

export function renderClassCards() {
    const grid = document.getElementById('classListGrid');
    if (!grid || !appState) return;
    const classes = (appState.klcClasses || []).filter(c => isValidRealClass(c.id));
    grid.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">` + classes.map(c => {
        const isComp = getClassCategory(c.id, c.name) === 'Computer';
        return `<div class="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-1">
            <div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded text-[10px] font-extrabold ${isComp ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'}">${isComp ? 'Computer' : 'English'}</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-200 text-slate-700">${getGradeLevel(c.id, c.name)}</span><span class="font-mono text-xs text-slate-500">${c.id}</span></div>
            <h4 class="font-extrabold text-slate-900 text-sm">${c.name}</h4><p class="text-xs text-slate-500">${c.schedule || 'Weekly Session'}</p></div>`;
    }).join('') + `</div>`;
}

export function renderLogTable() {
    const tbody = document.getElementById('logTableBody');
    if (!tbody || !appState) return;
    const clsFilter = (document.getElementById('filterLogKelas')?.value || '').trim().toUpperCase();
    const search = (document.getElementById('searchLogInput')?.value || '').trim().toLowerCase();
    const rows = [...(appState.logs || [])]
        .filter(l => l && l.status && (!clsFilter || String(l.kodeKelas).toUpperCase() === clsFilter) && (!search || `${l.namaSiswa} ${l.idSiswa} ${l.materi}`.toLowerCase().includes(search)))
        .sort((a, b) => normalizeDateIso(b.tanggal).localeCompare(normalizeDateIso(a.tanggal)));

    tbody.innerHTML = rows.map(l => {
        const stBadge = isStatusPresent(l.status)
            ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">Present</span>`
            : (isStatusSick(l.status)
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">Sick</span>`
                : `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">Absent</span>`);
        const link = l.modulLink && l.modulLink !== '-' ? `<a href="${l.modulLink}" target="_blank" class="text-sky-600 font-bold underline">Open</a>` : '-';
        return `<tr class="hover:bg-slate-50"><td class="p-3.5 font-mono">${formatDisplayDate(l.tanggal)}</td><td class="p-3.5 font-extrabold">${l.namaSiswa}</td><td class="p-3.5">${l.namaKelas || l.kodeKelas}</td><td class="p-3.5 text-center">${stBadge}</td><td class="p-3.5">${l.materi || '-'}</td><td class="p-3.5 text-center">${link}</td><td class="p-3.5 text-slate-500">${l.remarks || '-'}</td></tr>`;
    }).join('');
}

export function renderReportData() {
    if (!appState) return;
    const type = document.getElementById('reportTypeSelect')?.value || 'month';
    const monthVal = document.getElementById('reportMonthInput')?.value || '';
    const startVal = document.getElementById('reportStartDate')?.value || '';
    const endVal = document.getElementById('reportEndDate')?.value || '';
    const clsFilter = (document.getElementById('reportClassSelect')?.value || '').trim().toUpperCase();

    const filtered = (appState.logs || []).filter(l => {
        if (!l || !l.status) return false;
        const d = normalizeDateIso(l.tanggal);
        if (type === 'month' && monthVal && !d.startsWith(monthVal)) return false;
        if (type === 'range' && ((startVal && d < startVal) || (endVal && d > endVal))) return false;
        if (clsFilter && String(l.kodeKelas).toUpperCase() !== clsFilter) return false;
        return true;
    });

    renderGradeLevelTable(filtered, 'reportGradeTableBody', 'reportGradeTableFooter');
    const sessionMetrics = calculatePerSessionMetrics(filtered, appState.klcClasses);
    document.getElementById('rataRataPartisipasiBadge').innerText = `Average Participation: ${formatRateOrBlank(sessionMetrics.avgParticipation, 1)}`;
    document.getElementById('perClassReportCountBadge').innerText = `${sessionMetrics.sessions.length} Sessions`;
    document.getElementById('perClassReportTableBody').innerHTML = sessionMetrics.sessions.map(s => `
        <tr class="hover:bg-slate-50"><td class="p-3.5 font-mono">${s.date}</td><td class="p-3.5 font-extrabold">${s.className} (${s.classCode})</td><td class="p-3.5">${s.topic}</td><td class="p-3.5 text-center font-mono font-bold">${s.presentLogs} / ${s.totalLogs}</td><td class="p-3.5 text-center font-extrabold text-emerald-700">${s.rate.toFixed(1)}%</td></tr>`).join('');
    document.getElementById('perClassReportTableFooter').innerHTML = `
        <tr class="bg-slate-100 border-t-2"><td colspan="4" class="p-3.5 uppercase text-[11px] font-extrabold">Average Participation (Sessions > 0%)</td><td class="p-3.5 text-center font-black text-emerald-800">${formatRateOrBlank(sessionMetrics.avgParticipation, 1)}</td></tr>`;
}

export function attachKlcWindowHandlers() {
    window.setSummaryMonthMode = mode => {
        summaryMonthMode = mode;
        const wrapper = document.getElementById('summaryCustomMonthPickerWrapper');
        const monthInput = document.getElementById('summaryFilterMonth');
        if (mode === 'all') wrapper?.classList.add('hidden');
        else if (mode === 'current') {
            wrapper?.classList.add('hidden');
            const now = new Date();
            if (monthInput) monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        } else {
            wrapper?.classList.remove('hidden');
            if (monthInput && !monthInput.value) {
                const now = new Date();
                monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            }
        }
        renderSummaryTable();
    };
    window.onSummaryFilterChange = () => renderSummaryTable();
    window.resetSummaryFilters = () => {
        document.getElementById('summaryFilterClass').value = '';
        document.getElementById('summarySearchInput').value = '';
        window.setSummaryMonthMode('all');
    };
    window.inspectJulyComputerKLC = () => {
        switchTab('klc-summary');
        document.getElementById('summaryFilterMonth').value = '2026-07';
        window.setSummaryMonthMode('custom');
        showToast('Inspecting July 2026 Computer Attendance', 'info');
    };
    window.toggleSummaryViewMode = mode => {
        document.getElementById('summaryTableView').classList.toggle('hidden', mode !== 'table');
        document.getElementById('summaryMatrixView').classList.toggle('hidden', mode === 'table');
        renderSummaryTable();
    };
    window.exportToCSV = () => {
        const rows = getFilteredSummaryLogs();
        if (!rows.length) return showToast('No records to export', 'error');
        const csv = ['Date,Student ID,Student Name,Class,Status,Topic,Remarks', ...rows.map(l =>
            [l.tanggal, l.idSiswa, l.namaSiswa, l.namaKelas, l.status, l.materi, l.remarks].map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')
        )].join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
        a.download = `KLC_Attendance_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        showToast('CSV exported successfully', 'success');
    };
    window.renderMateriGrid = renderMateriGrid;
    window.renderStudentTable = renderStudentTable;
    window.renderLogTable = renderLogTable;
    window.renderReportData = renderReportData;
    window.toggleReportMode = () => {
        const isRange = document.getElementById('reportTypeSelect')?.value === 'range';
        document.getElementById('monthSelectorWrapper').classList.toggle('hidden', isRange);
        document.getElementById('startDateWrapper').classList.toggle('hidden', !isRange);
        document.getElementById('endDateWrapper').classList.toggle('hidden', !isRange);
        renderReportData();
    };
    window.openModalSummaryDetail = studentId => {
        const target = String(studentId).trim().toUpperCase();
        const logs = (appState.logs || []).filter(l => String(l.idSiswa || l.namaSiswa).trim().toUpperCase() === target);
        const pres = logs.filter(l => isStatusPresent(l.status)).length;
        const sick = logs.filter(l => isStatusSick(l.status)).length;
        const abs = logs.length - pres - sick;
        document.getElementById('studentReportCardArea').innerHTML = `
            <div class="bg-kaura-950 p-4 rounded-xl text-white flex justify-between items-center">
                <div><h3 class="font-bold text-base">${logs[0]?.namaSiswa || studentId}</h3><p class="text-xs text-emerald-300 font-mono">ID: ${studentId}</p></div>
                <span class="text-xs font-extrabold text-emerald-400">KLC 2026/2027</span>
            </div>
            <div class="grid grid-cols-3 gap-3 text-center p-3 bg-slate-50 rounded-xl border">
                <div><p class="text-[10px] font-extrabold text-slate-400 uppercase">Present</p><p class="text-xl font-black text-emerald-600">${pres}</p></div>
                <div><p class="text-[10px] font-extrabold text-slate-400 uppercase">Absent</p><p class="text-xl font-black text-rose-500">${abs}</p></div>
                <div><p class="text-[10px] font-extrabold text-slate-400 uppercase">Sick</p><p class="text-xl font-black text-amber-500">${sick}</p></div>
            </div>
            <table class="w-full text-left text-xs border-collapse border rounded-xl overflow-hidden">
                <thead class="bg-slate-100 font-extrabold"><tr><th class="p-2">Date</th><th class="p-2">Class</th><th class="p-2 text-center">Status</th><th class="p-2">Remarks</th></tr></thead>
                <tbody class="divide-y">${logs.map(l => `<tr><td class="p-2 font-mono">${formatDisplayDate(l.tanggal)}</td><td class="p-2 font-bold">${l.namaKelas}</td><td class="p-2 text-center">${l.status}</td><td class="p-2">${l.remarks || '-'}</td></tr>`).join('')}</tbody>
            </table>`;
        document.getElementById('modalStudentSummary').classList.remove('hidden');
    };
    window.closeModalSummaryDetail = () => document.getElementById('modalStudentSummary').classList.add('hidden');
    window.downloadStudentCardImage = () => {
        const area = document.getElementById('studentReportCardArea');
        if (!area || typeof html2canvas === 'undefined') return;
        html2canvas(area, { scale: 2 }).then(c => {
            const a = document.createElement('a');
            a.href = c.toDataURL('image/png');
            a.download = `KLC_Student_Report_${Date.now()}.png`;
            a.click();
        });
    };
}
