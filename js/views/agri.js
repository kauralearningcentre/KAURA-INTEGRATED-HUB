import { parseCleanNumber, formatIDR, formatDisplayDate, normalizeDateIso } from '../utils/formatters.js';
import { findPlantForYield, getYieldsForPlant } from '../utils/helpers.js';
import { renderAgriTopSavingsChart } from '../ui/charts.js';

let appState = null;

export function mountAgriViews() {
    document.getElementById('view-agri-dash').innerHTML = `
        <div class="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div class="space-y-2"><span class="text-[11px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-400/30">Financial Impact Highlight</span><h2 class="text-2xl sm:text-3xl font-black">ESTIMATED COST SAVINGS</h2></div>
            <div class="bg-white/10 backdrop-blur-md px-7 py-5 rounded-2xl border border-white/20 text-left md:text-right w-full md:w-auto">
                <span class="text-[11px] font-extrabold text-emerald-200 uppercase block">Total Harvest Savings</span>
                <div class="text-3xl sm:text-4xl font-black mt-1" id="stat-total-savings">Rp 0</div>
            </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><p class="text-[11px] font-extrabold text-slate-400 uppercase">Total Crops</p><h3 class="text-2xl font-black text-slate-800" id="stat-total-plants">0</h3></div>
            <div class="bg-white p-5 rounded-2xl border border-teal-200 shadow-soft"><p class="text-[11px] font-extrabold text-teal-800 uppercase">Total Yield</p><h3 class="text-2xl font-black text-teal-700" id="stat-total-weight">0 kg</h3></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><p class="text-[11px] font-extrabold text-slate-400 uppercase">In Growth</p><h3 class="text-2xl font-black text-blue-600" id="stat-growing">0</h3></div>
            <div class="bg-white p-5 rounded-2xl border shadow-soft"><p class="text-[11px] font-extrabold text-slate-400 uppercase">Total Zones</p><h3 class="text-2xl font-black text-purple-700" id="stat-total-zones">0</h3></div>
        </div>
        <div class="bg-white p-6 rounded-2xl border shadow-soft"><h3 class="font-extrabold text-slate-800 text-base mb-4">Top Crops by Cost Savings (Harvest Yield)</h3><div class="w-full h-72"><canvas id="agriTopSavingsBarChart"></canvas></div></div>
        <div class="bg-white rounded-2xl border shadow-card overflow-hidden">
            <div class="p-5 border-b bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div class="flex items-center gap-2"><h3 class="font-extrabold text-slate-800 text-base">Crop Status & Location Overview</h3><span id="total-rows-tag" class="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-2.5 py-0.5 rounded-md">0 Crops</span></div>
                <div class="flex flex-wrap gap-2">
                    <input type="text" id="dash-search" placeholder="Search crops..." oninput="window.filterDashboardTable()" class="px-3 py-2 text-xs border rounded-xl bg-white">
                    <select id="dash-location-filter" onchange="window.filterDashboardTable()" class="px-3 py-2 text-xs font-bold border rounded-xl bg-white"><option value="ALL">All Locations</option></select>
                    <select id="dash-stage-filter" onchange="window.filterDashboardTable()" class="px-3 py-2 text-xs font-bold border rounded-xl bg-white">
                        <option value="ALL">All Stages</option><option value="Germination">Germination</option><option value="Early Growth">Early Growth</option>
                        <option value="Peak Growth">Peak Growth</option><option value="Ripening">Ripening</option><option value="Harvested">Harvested</option>
                    </select>
                </div>
            </div>
            <div class="overflow-x-auto"><table class="w-full text-left text-xs text-slate-600 min-w-[700px]">
                <thead class="bg-slate-100 font-extrabold uppercase border-b"><tr><th class="p-3.5 text-center">No</th><th class="p-3.5">Crop Name</th><th class="p-3.5">Location</th><th class="p-3.5 text-right">Price / kg</th><th class="p-3.5 text-center">Stage</th><th class="p-3.5 text-center">Yield & Savings</th><th class="p-3.5 text-right">Action</th></tr></thead>
                <tbody id="dashboard-table-body" class="divide-y font-medium"></tbody>
            </table></div>
        </div>
    `;

    document.getElementById('view-agri-yield').innerHTML = `
        <div class="bg-white p-6 rounded-2xl border shadow-card space-y-5">
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b">
                <div><span class="bg-teal-100 text-teal-800 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">Harvest Log</span><h2 class="text-xl font-bold text-slate-900">Harvest Yield Registry</h2></div>
                <div class="flex gap-2"><span id="yield-total-badge" class="bg-teal-100 text-teal-800 font-extrabold text-xs px-3 py-1.5 rounded-xl">Total: 0 kg</span><span id="yield-savings-badge" class="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-3 py-1.5 rounded-xl">Saved: Rp 0</span></div>
            </div>
            <div class="overflow-x-auto border rounded-xl"><table class="w-full text-left text-xs min-w-[650px]">
                <thead class="bg-slate-100 font-extrabold uppercase border-b"><tr><th class="p-3.5">Date</th><th class="p-3.5">Crop Name</th><th class="p-3.5">Location</th><th class="p-3.5 text-right">Yield Mass</th><th class="p-3.5 text-right">Cost Savings</th><th class="p-3.5">Harvester</th><th class="p-3.5">Notes</th></tr></thead>
                <tbody id="yield-log-table-body" class="divide-y font-medium"></tbody>
            </table></div>
        </div>
    `;

    document.getElementById('view-agri-master').innerHTML = `
        <div class="bg-white p-6 rounded-2xl border shadow-card space-y-5">
            <div class="flex flex-col sm:flex-row justify-between gap-3 pb-4 border-b">
                <div><span class="bg-amber-100 text-amber-800 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">Crop Sheet</span><h2 class="text-xl font-bold text-slate-900">Master Crop Directory</h2></div>
                <input type="text" id="masterSearchInput" onkeyup="window.renderMasterCropTable()" placeholder="Search Crop or Location..." class="border rounded-xl px-3 py-2 text-xs font-medium">
            </div>
            <div class="overflow-x-auto border rounded-xl"><table class="w-full text-left text-xs min-w-[550px]">
                <thead class="bg-slate-100 font-extrabold uppercase border-b"><tr><th class="p-3.5 text-center">No</th><th class="p-3.5">Crop Name</th><th class="p-3.5">Location / Wing</th><th class="p-3.5 text-right">Price per kg</th></tr></thead>
                <tbody id="masterCropTableBody" class="divide-y font-medium"></tbody>
            </table></div>
        </div>
    `;
}

export function bindAgriState(state) {
    appState = state;
}

export function renderAgriDashboard() {
    if (!appState) return;
    let totalWeight = 0, totalSavings = 0;
    const cropSavings = new Map();

    (appState.yieldLogs || []).forEach(y => {
        const w = parseCleanNumber(y.weight);
        totalWeight += w;
        const plant = findPlantForYield(appState.plantsState, y);
        const sav = w * (plant ? parseCleanNumber(plant.price) : 0);
        totalSavings += sav;
        cropSavings.set(y.name || 'Crop', (cropSavings.get(y.name || 'Crop') || 0) + sav);
    });

    const plants = appState.plantsState || [];
    const zones = [...new Set(plants.map(p => p.location))].filter(Boolean);
    document.getElementById('stat-total-savings').innerText = formatIDR(totalSavings);
    document.getElementById('stat-total-plants').innerText = plants.length;
    document.getElementById('stat-total-weight').innerText = `${totalWeight.toFixed(1)} kg`;
    document.getElementById('stat-growing').innerText = plants.filter(p => p.stage !== 'Harvested').length;
    document.getElementById('stat-total-zones').innerText = zones.length;
    document.getElementById('total-rows-tag').innerText = `${plants.length} Crops`;

    const locSel = document.getElementById('dash-location-filter');
    if (locSel) {
        const prev = locSel.value;
        locSel.innerHTML = `<option value="ALL">All Locations</option>` + zones.map(z => `<option value="${z}">${z}</option>`).join('');
        if (prev && zones.includes(prev)) locSel.value = prev;
    }

    renderAgriTopSavingsChart(cropSavings);
    filterDashboardTable();
}

export function filterDashboardTable() {
    const tbody = document.getElementById('dashboard-table-body');
    if (!tbody || !appState) return;
    const search = (document.getElementById('dash-search')?.value || '').trim().toLowerCase();
    const loc = document.getElementById('dash-location-filter')?.value || 'ALL';
    const stage = document.getElementById('dash-stage-filter')?.value || 'ALL';
    const filtered = (appState.plantsState || []).filter(p =>
        (!search || `${p.name} ${p.location}`.toLowerCase().includes(search)) &&
        (loc === 'ALL' || p.location === loc) &&
        (stage === 'ALL' || p.stage === stage)
    );
    tbody.innerHTML = filtered.map(p => {
        const wSum = getYieldsForPlant(appState.yieldLogs, p).reduce((a, y) => a + parseCleanNumber(y.weight), 0);
        const savSum = wSum * parseCleanNumber(p.price);
        return `<tr onclick="window.openCropDetailModal(${p.no})" class="hover:bg-emerald-50/40 cursor-pointer">
            <td class="p-3.5 text-center font-mono text-slate-500">${p.no}</td><td class="p-3.5 font-extrabold text-slate-900">${p.name}</td>
            <td class="p-3.5">${p.location || '-'}</td><td class="p-3.5 text-right font-mono font-bold">${formatIDR(p.price)}</td>
            <td class="p-3.5 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${p.stage}</span></td>
            <td class="p-3.5 text-center font-bold text-teal-700">${wSum > 0 ? `${wSum.toFixed(1)} kg (${formatIDR(savSum)})` : 'Growing'}</td>
            <td class="p-3.5 text-right text-emerald-700 font-extrabold underline">Inspect</td></tr>`;
    }).join('');
}

export function renderYieldLogTable() {
    const tbody = document.getElementById('yield-log-table-body');
    if (!tbody || !appState) return;
    let totalW = 0, totalSav = 0;
    const logs = [...(appState.yieldLogs || [])].sort((a, b) => normalizeDateIso(b.date).localeCompare(normalizeDateIso(a.date)));
    tbody.innerHTML = logs.map(y => {
        const w = parseCleanNumber(y.weight);
        const plant = findPlantForYield(appState.plantsState, y);
        const sav = w * (plant ? parseCleanNumber(plant.price) : 0);
        totalW += w; totalSav += sav;
        return `<tr class="hover:bg-slate-50"><td class="p-3.5 font-mono">${formatDisplayDate(y.date)}</td><td class="p-3.5 font-extrabold">${y.name}</td><td class="p-3.5">${y.location || '-'}</td>
            <td class="p-3.5 text-right font-mono font-bold text-teal-700">${w.toFixed(2)} kg</td><td class="p-3.5 text-right font-mono font-extrabold text-emerald-700">${formatIDR(sav)}</td>
            <td class="p-3.5">${y.harvester || '-'}</td><td class="p-3.5 text-slate-500">${y.notes || '-'}</td></tr>`;
    }).join('');
    document.getElementById('yield-total-badge').innerText = `Total: ${totalW.toFixed(1)} kg`;
    document.getElementById('yield-savings-badge').innerText = `Saved: ${formatIDR(totalSav)}`;
}

export function renderMasterCropTable() {
    const tbody = document.getElementById('masterCropTableBody');
    if (!tbody || !appState) return;
    const search = (document.getElementById('masterSearchInput')?.value || '').trim().toLowerCase();
    const list = (appState.masterPlants || []).filter(p => !search || `${p.name} ${p.location}`.toLowerCase().includes(search));
    tbody.innerHTML = list.map(p => `<tr class="hover:bg-slate-50"><td class="p-3.5 text-center font-mono">${p.no}</td><td class="p-3.5 font-extrabold">${p.name}</td><td class="p-3.5">${p.location || '-'}</td><td class="p-3.5 text-right font-mono font-bold text-emerald-800">${formatIDR(p.price)}</td></tr>`).join('');
}

export function attachAgriWindowHandlers() {
    window.filterDashboardTable = filterDashboardTable;
    window.renderMasterCropTable = renderMasterCropTable;
    window.openCropDetailModal = plantNo => {
        const plant = (appState.plantsState || []).find(p => Number(p.no) === Number(plantNo));
        if (!plant) return;
        const wSum = getYieldsForPlant(appState.yieldLogs, plant).reduce((a, y) => a + parseCleanNumber(y.weight), 0);
        const savSum = wSum * parseCleanNumber(plant.price);
        document.getElementById('crop-detail-modal-body').innerHTML = `
            <div class="flex justify-between items-start border-b pb-3">
                <div><span class="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">#${plant.no}</span><h3 class="font-extrabold text-xl mt-1">${plant.name}</h3><p class="text-xs text-slate-500">${plant.location || '-'}</p></div>
                <button onclick="window.closeCropDetailModal()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="bg-slate-50 p-4 rounded-2xl border grid grid-cols-3 gap-2 text-center text-xs">
                <div><span class="text-slate-400 font-extrabold uppercase block">Price / kg</span><p class="font-extrabold text-sm">${formatIDR(plant.price)}</p></div>
                <div><span class="text-slate-400 font-extrabold uppercase block">Total Yield</span><p class="font-extrabold text-teal-700 text-sm">${wSum.toFixed(1)} kg</p></div>
                <div><span class="text-slate-400 font-extrabold uppercase block">Est. Savings</span><p class="font-extrabold text-emerald-700 text-sm">${formatIDR(savSum)}</p></div>
            </div>
            <p class="text-xs bg-slate-50 p-3.5 rounded-xl border italic text-slate-600">${plant.notes || '-'}</p>
            <div class="flex justify-end pt-2 border-t"><button onclick="window.closeCropDetailModal()" class="px-5 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl cursor-pointer">Close Inspector</button></div>`;
        document.getElementById('crop-detail-modal').classList.remove('hidden');
    };
    window.closeCropDetailModal = () => document.getElementById('crop-detail-modal').classList.add('hidden');
}
