import { parseCleanNumber, formatIDR, formatRateOrBlank, normalizeDateIso } from '../utils/formatters.js';
import {
    calculateGradeLevelMetrics,
    calculatePerSessionMetrics,
    getUniqueStudents,
    getUniqueLearningModules,
    findPlantForYield,
    getCombinedUniqueActiveStudentCount
} from '../utils/helpers.js';
import { renderExecCharts, renderExecMonthlyChart } from '../ui/charts.js';
import { conversionTable, semester1Reports, semester1Summary } from '../data/semester1.js';

export function mountExecutiveView() {
    const container = document.getElementById('view-exec');
    if (!container) return;

    container.innerHTML = `
        <div class="bg-gradient-to-r from-kaura-950 via-kaura-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden border border-emerald-600/30">
            <div class="absolute -right-8 -bottom-8 text-white/5 text-9xl font-black select-none pointer-events-none">
                <i class="fa-solid fa-chart-line"></i>
            </div>
            <div class="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div class="space-y-2">
                    <div class="flex items-center gap-2">
                        <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        <span class="text-[11px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-400/30">Kaura Manggis Performance Hub</span>
                    </div>
                    <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-white">INTEGRATED PERFORMANCE DASHBOARD</h2>
                    <p class="text-xs text-emerald-200/90 font-medium max-w-2xl">Gabungan penuh Semester 1 (Jan–Jun 2026) dan data live Google Sheets (Jul–Des 2026) untuk kehadiran KLC dan nilai panen Smart Agri.</p>
                    <div class="pt-1 flex items-center gap-2 text-xs text-emerald-300 font-bold font-mono">
                        <i class="fa-regular fa-calendar-days"></i>
                        <span id="exec-data-range-label">Active Data Range: Loading...</span>
                    </div>
                </div>
                <div class="flex flex-wrap sm:flex-nowrap gap-3 w-full lg:w-auto">
                    <div class="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/20 shadow-lg flex-1 min-w-[160px]">
                        <span class="text-[10px] font-extrabold text-sky-200 uppercase tracking-wider block">Total Attendance Rate</span>
                        <div id="exec-klc-avg-rate" class="text-xl sm:text-2xl font-black text-white mt-1">—</div>
                        <span class="text-[10px] text-sky-300 font-semibold block mt-1"><i class="fa-solid fa-graduation-cap text-sky-400 mr-1"></i>Combined (S1 + Live)</span>
                    </div>
                    <div class="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/20 shadow-lg flex-1 min-w-[160px]">
                        <span class="text-[10px] font-extrabold text-emerald-200 uppercase tracking-wider block">Agri Cost Savings</span>
                        <div id="exec-agri-savings" class="text-xl sm:text-2xl font-black text-white mt-1">Rp 0</div>
                        <span class="text-[10px] text-emerald-300 font-semibold block mt-1"><i class="fa-solid fa-sack-dollar text-emerald-400 mr-1"></i>Combined (S1 + Live)</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-5">
                <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-2xl bg-sky-50 text-sky-700 border border-sky-100 flex items-center justify-center text-xl font-bold"><i class="fa-solid fa-graduation-cap"></i></div>
                        <div>
                            <h3 class="font-extrabold text-slate-900 text-base">Kaura Learning Centre (KLC)</h3>
                            <p class="text-xs text-slate-500 font-medium">S1: ${semester1Summary.activeStudentsCount} Siswa Aktif (${semester1Summary.totalSessions} Sesi) + Live (Deduplicated)</p>
                        </div>
                    </div>
                    <button onclick="window.switchTab('klc-summary')" class="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition border border-sky-200 flex items-center gap-1 cursor-pointer">
                        <span>Open Details</span><i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                </div>
                <div class="grid grid-cols-3 gap-3">
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Unique Students</span>
                        <span id="exec-klc-students" class="text-lg font-black text-slate-800 mt-1 block">0</span>
                    </div>
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Total Sessions</span>
                        <span id="exec-klc-sessions" class="text-lg font-black text-slate-800 mt-1 block">0</span>
                    </div>
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Modules Recorded</span>
                        <span id="exec-klc-modules" class="text-lg font-black text-amber-600 mt-1 block">0</span>
                    </div>
                </div>
                <div class="space-y-3 pt-1">
                    <div>
                        <div class="flex justify-between text-xs font-bold mb-1">
                            <span class="text-slate-600">English Class Attendance Rate</span>
                            <span id="exec-klc-eng-rate" class="text-sky-700 font-extrabold">—</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div id="exec-klc-eng-bar" class="bg-sky-500 h-full rounded-full transition-all duration-500" style="width: 0%"></div>
                        </div>
                    </div>
                    <div>
                        <div class="flex justify-between items-center text-xs font-bold mb-1">
                            <span class="text-slate-600">Computer Class Attendance Rate</span>
                            <span id="exec-klc-comp-rate" class="text-purple-700 font-extrabold">—</span>
                        </div>
                        <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div id="exec-klc-comp-bar" class="bg-purple-500 h-full rounded-full transition-all duration-500" style="width: 0%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-5">
                <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center text-xl font-bold"><i class="fa-solid fa-seedling"></i></div>
                        <div>
                            <h3 class="font-extrabold text-slate-900 text-base">Kaura Agri Farm</h3>
                            <p class="text-xs text-slate-500 font-medium">Manggis Crop Monitoring & Yields</p>
                        </div>
                    </div>
                    <button onclick="window.switchTab('agri-dash')" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs transition border border-emerald-200 flex items-center gap-1 cursor-pointer">
                        <span>Open Details</span><i class="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                </div>
                <div class="grid grid-cols-3 gap-3">
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Registered Crops</span>
                        <span id="exec-agri-crops" class="text-lg font-black text-slate-800 mt-1 block">0</span>
                    </div>
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Total Yield</span>
                        <span id="exec-agri-yield" class="text-lg font-black text-teal-700 mt-1 block">0 kg</span>
                    </div>
                    <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
                        <span class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Active Zones</span>
                        <span id="exec-agri-zones" class="text-lg font-black text-purple-700 mt-1 block">0</span>
                    </div>
                </div>
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                    <div class="flex justify-between items-center text-xs font-bold text-slate-700">
                        <span>Harvested Crops Ratio</span>
                        <span id="exec-agri-harvest-ratio" class="text-emerald-700">0 / 0 Harvested</span>
                    </div>
                    <div class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div id="exec-agri-harvest-bar" class="bg-emerald-500 h-full rounded-full transition-all duration-500" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        </div>

        <div class="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-soft">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                    <h3 class="font-extrabold text-slate-800 text-base">Monthly Performance Trend (Jan – Dec 2026)</h3>
                    <p class="text-xs text-slate-500 font-medium">Jan–Jun from Semester 1 Archive (Agri total shown in Jun) • Jul–Dec from Live Google Sheets.</p>
                </div>
                <span class="text-[11px] font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full self-start">Full Year 2026</span>
            </div>
            <div class="relative w-full h-72 sm:h-80">
                <canvas id="execMonthlyTrendChart"></canvas>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-soft">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-extrabold text-slate-800 text-base">KLC Attendance Rate by Category</h3>
                    <span class="text-xs text-slate-400 font-medium">Active Grade Levels (SD/SMP/SMA)</span>
                </div>
                <div class="relative w-full h-64"><canvas id="execKlcBarChart"></canvas></div>
            </div>
            <div class="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-soft">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-extrabold text-slate-800 text-base">Top Crops by Cost Savings (Harvest Yield)</h3>
                    <span class="text-xs text-slate-400 font-medium">Agri Farm</span>
                </div>
                <div class="relative w-full h-64"><canvas id="execAgriDoughnutChart"></canvas></div>
            </div>
        </div>

        <div class="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-box-archive"></i></div>
                <div>
                    <h4 class="font-extrabold text-indigo-950 text-sm">Looking for the Jan–Jun 2026 Semester 1 Archive?</h4>
                    <p class="text-xs text-indigo-700 font-medium">View the static 6-month timeline, 8 student-developed games, and April harvest valuation.</p>
                </div>
            </div>
            <div class="flex flex-wrap gap-2">
                <button onclick="window.switchTab('s1-overview')" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer">Open Timeline</button>
                <button onclick="window.switchTab('s1-games')" class="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition cursor-pointer">Student Games</button>
            </div>
        </div>
    `;
}

export function updateExecutiveView(state) {
    const allDates = [
        ...(state.logs || []).map(l => normalizeDateIso(l.tanggal)),
        ...(state.yieldLogs || []).map(y => normalizeDateIso(y.date))
    ].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();

    const rangeEl = document.getElementById('exec-data-range-label');
    if (rangeEl) {
        const endLabel = allDates.length > 0 ? allDates[allDates.length - 1] : '2026-06-30';
        rangeEl.innerText = `Active Data Range: 2026-01-01 (S1) to ${endLabel}`;
    }

    // 1. AGRI: Gabungkan Semester 1 + Live
    const s1Savings = conversionTable.reduce((sum, item) => sum + item.total, 0);
    const s1WeightKg = conversionTable.reduce((sum, item) => sum + item.weight, 0);

    let liveYield = 0;
    let liveSavings = 0;
    (state.yieldLogs || []).forEach(y => {
        const w = parseCleanNumber(y.weight);
        liveYield += w;
        const plant = findPlantForYield(state.plantsState, y);
        liveSavings += w * (plant ? parseCleanNumber(plant.price) : 0);
    });

    const totalCombinedSavings = s1Savings + liveSavings;
    const totalCombinedYield = s1WeightKg + liveYield;

    const totalCrops = (state.plantsState || []).length;
    const harvestedCrops = (state.plantsState || []).filter(p => p.stage === 'Harvested').length;
    const activeZones = [...new Set((state.plantsState || []).map(p => p.location))].filter(Boolean).length;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
    setText('exec-agri-savings', formatIDR(totalCombinedSavings));
    setText('exec-agri-crops', totalCrops);
    setText('exec-agri-yield', `${totalCombinedYield.toFixed(1)} kg`);
    setText('exec-agri-zones', activeZones);
    setText('exec-agri-harvest-ratio', `${harvestedCrops} / ${totalCrops} Harvested`);
    const agriBar = document.getElementById('exec-agri-harvest-bar');
    if (agriBar) agriBar.style.width = `${totalCrops > 0 ? Math.min(100, (harvestedCrops / totalCrops) * 100) : 0}%`;

    // 2. KLC: Gabungkan Rata-rata, Total Sesi, dan Siswa Unik (tanpa duplikat)
    const s1Months = Object.values(semester1Reports);
    const s1AvgEng = s1Months.reduce((a, m) => a + m.enAttendance, 0) / s1Months.length;
    const s1AvgComp = s1Months.reduce((a, m) => a + m.comAttendance, 0) / s1Months.length;
    const s1AvgTotal = (s1AvgEng + s1AvgComp) / 2;

    const validLogs = (state.logs || []).filter(l => l && l.status && String(l.status).trim() !== '');
    const gradeMetrics = calculateGradeLevelMetrics(validLogs);
    const sessionMetrics = calculatePerSessionMetrics(validLogs, state.klcClasses);

    const combinedEng = gradeMetrics.avgEnglish !== null ? (s1AvgEng + gradeMetrics.avgEnglish) / 2 : s1AvgEng;
    const combinedComp = gradeMetrics.avgComputer !== null ? (s1AvgComp + gradeMetrics.avgComputer) / 2 : s1AvgComp;
    const combinedTotal = gradeMetrics.avgTotal !== null ? (s1AvgTotal + gradeMetrics.avgTotal) / 2 : s1AvgTotal;

    const totalCombinedSessions = semester1Summary.totalSessions + sessionMetrics.sessions.length;
    const combinedStudentCount = semester1Summary.activeStudentNames?.length > 0
        ? getCombinedUniqueActiveStudentCount(state.students, state.logs, semester1Summary.activeStudentNames)
        : Math.max(semester1Summary.activeStudentsCount, getUniqueStudents(state.students, state.logs).length);

    setText('exec-klc-avg-rate', formatRateOrBlank(combinedTotal, 1));
    setText('exec-klc-students', combinedStudentCount);
    setText('exec-klc-sessions', totalCombinedSessions);
    setText('exec-klc-modules', getUniqueLearningModules(state.manualModules, state.logs, state.klcClasses).length);
    setText('exec-klc-eng-rate', formatRateOrBlank(combinedEng, 1));
    setText('exec-klc-comp-rate', formatRateOrBlank(combinedComp, 1));

    const engBar = document.getElementById('exec-klc-eng-bar');
    if (engBar) engBar.style.width = `${Math.min(100, combinedEng)}%`;
    const compBar = document.getElementById('exec-klc-comp-bar');
    if (compBar) compBar.style.width = `${Math.min(100, combinedComp)}%`;

    const insightsBadge = document.getElementById('insightsOverallBadge');
    if (insightsBadge) {
        insightsBadge.innerHTML = `<i class="fa-solid fa-circle-check text-emerald-500"></i> Combined Avg (S1 + Live): ${formatRateOrBlank(combinedTotal, 1)}`;
    }

    renderExecCharts(gradeMetrics, state.yieldLogs, state.plantsState);
    renderExecMonthlyChart(state);
}
