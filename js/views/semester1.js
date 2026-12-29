import { conversionTable, studentGames, semester1Reports } from '../data/semester1.js';
import { formatIDR } from '../utils/formatters.js';
import { renderSemester1Charts } from '../ui/charts.js';

export function mountSemester1Views() {
    const months = Object.keys(semester1Reports);
    const totalConversionValue = conversionTable.reduce((sum, item) => sum + item.total, 0);

    // 1. Semester 1 Overview & Timeline
    document.getElementById('view-s1-overview').innerHTML = `
        <div class="bg-gradient-to-r from-indigo-800 to-teal-800 text-white p-6 rounded-3xl shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <span class="text-[11px] uppercase tracking-widest text-teal-200 font-bold">Historical Snapshot</span>
                <h2 class="text-2xl font-black mt-1">Semester 1 Archive (January – June 2026)</h2>
                <p class="text-xs text-indigo-100 mt-1">Combined education attendance trends, nursery stock growth, and monthly highlights.</p>
            </div>
            <select id="s1MonthSelect" onchange="window.renderS1MonthDetail(this.value)" class="bg-white text-slate-900 text-xs font-bold rounded-xl px-3.5 py-2.5 cursor-pointer">
                <option value="all">All Months (Jan–Jun 2026)</option>
                ${months.map(m => `<option value="${m}">${m} 2026</option>`).join('')}
            </select>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><span class="text-xs text-slate-400 font-semibold uppercase block">English Attendance (Avg)</span><span class="text-2xl font-black text-indigo-700">93.03%</span></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><span class="text-xs text-slate-400 font-semibold uppercase block">Computer Attendance (Avg)</span><span class="text-2xl font-black text-sky-600">92.95%</span></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><span class="text-xs text-slate-400 font-semibold uppercase block">Peak Seedlings (Mar)</span><span class="text-2xl font-black text-teal-700">834</span></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><span class="text-xs text-slate-400 font-semibold uppercase block">Calculated Market Value</span><span class="text-2xl font-black text-emerald-700">${formatIDR(totalConversionValue)}</span></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><h3 class="text-sm font-bold text-slate-900 uppercase mb-4">Student Attendance Trends (Jan–Jun 2026)</h3><div class="h-64"><canvas id="combinedAttendanceChart"></canvas></div></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><h3 class="text-sm font-bold text-slate-900 uppercase mb-4">Seedling Accumulation in Nursery</h3><div class="h-64"><canvas id="combinedSeedlingChart"></canvas></div></div>
        </div>

        <div id="s1MonthDetailContainer" class="bg-white p-6 rounded-2xl border shadow-soft"></div>
    `;

    // 2. Student-Developed Games Portfolio
    document.getElementById('view-s1-games').innerHTML = `
        <div class="bg-white p-6 rounded-3xl border shadow-card space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b">
                <div>
                    <span class="bg-indigo-100 text-indigo-800 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">Computer Class Showcase</span>
                    <h2 class="text-xl font-bold text-slate-900 mt-1">Student-Developed Games Portfolio</h2>
                    <p class="text-xs text-slate-500">Created during computer classes to foster logical thinking and problem-solving.</p>
                </div>
                <span class="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 self-start">${studentGames.length} Live Games</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                ${studentGames.map(g => `
                    <a href="${g.url}" target="_blank" rel="noopener noreferrer" class="${g.color} p-4 rounded-xl border transition-all flex flex-col justify-between hover:scale-[1.02] hover:shadow-sm">
                        <div>
                            <div class="flex items-center justify-between mb-1"><span class="text-xs font-semibold uppercase opacity-80">By ${g.student}</span><i class="fa-solid fa-gamepad text-xs opacity-60"></i></div>
                            <h4 class="text-sm font-bold tracking-tight">${g.name}</h4>
                        </div>
                        <div class="mt-4 pt-2 border-t border-black/5 flex items-center justify-between text-xs font-semibold"><span>Play Game</span><i class="fa-solid fa-arrow-right-to-bracket text-[10px]"></i></div>
                    </a>`).join('')}
            </div>
        </div>
    `;

    // 3. April Harvest & Market Conversion Table
    document.getElementById('view-s1-agri').innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white p-6 rounded-2xl border shadow-soft space-y-4">
                <h3 class="font-bold text-slate-900">April 2026 Harvest Output Volume (Grams)</h3>
                <div class="h-72"><canvas id="aprilHarvestChart"></canvas></div>
            </div>
            <div class="bg-white p-6 rounded-2xl border shadow-soft space-y-4">
                <div class="flex items-center justify-between border-b pb-3">
                    <h3 class="font-bold text-slate-900">Potential Market Value (Jan–Jun)</h3>
                    <span class="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-md">IDR</span>
                </div>
                <div class="overflow-x-auto max-h-72 overflow-y-auto">
                    <table class="w-full text-left text-xs text-slate-600 border-collapse">
                        <thead class="bg-slate-50 text-slate-500 uppercase font-semibold sticky top-0">
                            <tr><th class="p-2">No</th><th class="p-2">Vegetable / Herb</th><th class="p-2 text-right">Weight (kg)</th><th class="p-2 text-right">Price / kg</th><th class="p-2 text-right">Calculated Value</th></tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${conversionTable.map((item, idx) => `
                                <tr class="hover:bg-slate-50/50">
                                    <td class="p-2 font-medium">${idx + 1}</td>
                                    <td class="p-2 font-bold text-slate-900">${item.name}</td>
                                    <td class="p-2 text-right">${item.weight}</td>
                                    <td class="p-2 text-right">${formatIDR(item.price)}</td>
                                    <td class="p-2 text-right font-semibold text-teal-700">${formatIDR(item.total)}</td>
                                </tr>`).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="flex items-center justify-between bg-slate-50 p-3 rounded-xl border">
                    <span class="text-xs font-bold uppercase text-slate-500">Total Calculated Valuation:</span>
                    <span class="text-base font-extrabold text-teal-800">${formatIDR(totalConversionValue)}</span>
                </div>
            </div>
        </div>
    `;

    renderS1MonthDetail('all');
    renderSemester1Charts();
}

export function renderS1MonthDetail(month) {
    const container = document.getElementById('s1MonthDetailContainer');
    if (!container) return;

    if (month === 'all') {
        container.innerHTML = `
            <h3 class="text-base font-bold text-slate-900 mb-5">Semester 1 Development Timeline (Jan–Jun 2026)</h3>
            <div class="relative border-l-2 border-slate-100 ml-3 space-y-5">
                ${Object.entries(semester1Reports).map(([name, data]) => `
                    <div class="relative pl-6">
                        <div class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-indigo-500 border-4 border-white shadow"></div>
                        <div class="flex flex-wrap justify-between gap-2">
                            <span class="text-xs font-bold text-indigo-600 uppercase tracking-widest">${name} 2026</span>
                            <span class="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">EN: ${data.enAttendance}% | IT: ${data.comAttendance}% | Seedlings: ${data.seedlings}</span>
                        </div>
                        <p class="text-xs text-slate-600 mt-1">${data.englishHighlights[0]?.title || ''} — ${data.agriActivities[0] || ''}</p>
                    </div>`).join('')}
            </div>`;
        return;
    }

    const r = semester1Reports[month];
    if (!r) return;
    container.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b mb-4">
            <h3 class="text-lg font-extrabold text-slate-900">${month} 2026 Detailed Report</h3>
            <span class="text-xs font-bold bg-teal-50 text-teal-700 px-3 py-1 rounded-full">${r.studentsCount} Students • ${r.seedlings} Seedlings</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
            <div class="space-y-2"><h4 class="font-bold text-indigo-700 uppercase">English Highlights</h4>${r.englishHighlights.map(h => `<div><strong>${h.title}:</strong> ${h.desc}</div>`).join('')}</div>
            <div class="space-y-2"><h4 class="font-bold text-sky-700 uppercase">Computer Highlights</h4>${r.computerHighlights.map(h => `<div><strong>${h.title}:</strong> ${h.desc}</div>`).join('')}</div>
            <div class="space-y-2"><h4 class="font-bold text-teal-700 uppercase">Agriculture Activities</h4><ul class="list-disc pl-4 space-y-1">${r.agriActivities.map(a => `<li>${a}</li>`).join('')}</ul></div>
        </div>`;
}
