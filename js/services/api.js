import { GAS_ENDPOINT_KLC, GAS_ENDPOINT_AGRI } from '../config.js';
import { parseCleanNumber, normalizeDateIso, normalizeStageName } from '../utils/formatters.js';
import { deduplicateKlcLogs } from '../utils/helpers.js';

export function parseMasterSheetRows(rows) {
    return rows.slice(1).map((r, idx) => ({
        no: parseCleanNumber(r[0]) || (idx + 1),
        name: String(r[1] || '').trim(),
        location: String(r[2] || '').trim(),
        price: parseCleanNumber(r[3])
    })).filter(item => item.name !== '');
}

export function parseLogSheetRows(rows) {
    const map = {};
    rows.slice(1).forEach(r => {
        const no = parseCleanNumber(r[1]);
        const name = String(r[2] || '').trim().toLowerCase();
        const stage = String(r[3] || '').trim();
        const notes = String(r[4] || '').trim();
        if (no) map[`no_${no}`] = { stage, notes };
        if (name) map[`name_${name}`] = { stage, notes };
    });
    return map;
}

export function parseYieldSheetRows(rows) {
    return rows.slice(1).map((r, idx) => ({
        id: idx + 1,
        date: normalizeDateIso(r[0]),
        no: parseCleanNumber(r[1]),
        name: String(r[2] || '').trim(),
        location: String(r[3] || '').trim(),
        weight: parseCleanNumber(r[4]),
        harvester: String(r[5] || 'Agri Team').trim(),
        notes: String(r[6] || '-').trim()
    })).filter(item => item.name !== '' || item.weight > 0);
}

export async function fetchAllData(state, onComplete) {
    const syncDot = document.getElementById('sync-dot');
    const syncText = document.getElementById('sync-text');
    const syncIcon = document.getElementById('sync-icon-desktop');

    if (syncDot) syncDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0';
    if (syncText) syncText.innerText = 'Syncing Live Sheets...';
    if (syncIcon) syncIcon.classList.add('fa-spin');

    const [klcRes, agriRes] = await Promise.allSettled([
        fetch(GAS_ENDPOINT_KLC).then(r => r.json()),
        fetch(GAS_ENDPOINT_AGRI).then(r => r.json())
    ]);

    let liveCount = 0;

    if (klcRes.status === 'fulfilled' && klcRes.value) {
        const d = klcRes.value;
        if (Array.isArray(d.classes) && d.classes.length > 0) state.klcClasses = d.classes;
        if (Array.isArray(d.students) && d.students.length > 0) state.students = d.students;
        if (Array.isArray(d.logs) && d.logs.length > 0) state.logs = deduplicateKlcLogs(d.logs, state.klcClasses);
        if (Array.isArray(d.modules)) state.manualModules = d.modules;
        liveCount++;
    }

    if (agriRes.status === 'fulfilled' && agriRes.value) {
        const a = agriRes.value;
        if (Array.isArray(a.dataTanaman) && a.dataTanaman.length > 1) {
            state.masterPlants = parseMasterSheetRows(a.dataTanaman);
        }
        const logMap = Array.isArray(a.logMonitoring) ? parseLogSheetRows(a.logMonitoring) : {};
        if (Array.isArray(a.logPanen) && a.logPanen.length > 1) {
            state.yieldLogs = parseYieldSheetRows(a.logPanen);
        }
        if (state.masterPlants.length > 0) {
            state.plantsState = state.masterPlants.map(mp => {
                const logMatch = logMap[`no_${mp.no}`] || logMap[`name_${mp.name.toLowerCase()}`] || {};
                return {
                    ...mp,
                    stage: normalizeStageName(logMatch.stage),
                    notes: logMatch.notes || '-'
                };
            });
        }
        liveCount++;
    }

    if (syncIcon) syncIcon.classList.remove('fa-spin');
    if (liveCount > 0) {
        if (syncDot) syncDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm';
        if (syncText) syncText.innerText = `Live Synced (${liveCount}/2 Feeds)`;
    } else {
        if (syncDot) syncDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0 shadow-sm';
        if (syncText) syncText.innerText = 'Cached Dataset Active';
    }

    if (typeof onComplete === 'function') onComplete();
}
