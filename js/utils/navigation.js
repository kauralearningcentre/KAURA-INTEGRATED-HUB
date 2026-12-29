import { GAS_CODE_KLC, GAS_CODE_AGRI } from '../config.js';
import { resizeChartsForTab } from './charts.js';

export function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const colors = {
        success: 'bg-emerald-800 text-white border-emerald-600',
        error: 'bg-rose-800 text-white border-rose-600',
        info: 'bg-slate-900 text-white border-slate-700'
    };
    const icons = {
        success: 'fa-circle-check text-emerald-300',
        error: 'fa-circle-exclamation text-rose-300',
        info: 'fa-circle-info text-sky-300'
    };
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs font-bold transition-all ${colors[type] || colors.info}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

export function toggleNavDrawer(open) {
    const drawer = document.getElementById('sideNavDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (!drawer || !backdrop) return;
    if (open) {
        backdrop.classList.remove('hidden');
        requestAnimationFrame(() => {
            backdrop.classList.remove('opacity-0');
            drawer.classList.remove('-translate-x-full');
        });
    } else {
        drawer.classList.add('-translate-x-full');
        backdrop.classList.add('opacity-0');
        setTimeout(() => backdrop.classList.add('hidden'), 300);
    }
}

export function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(`view-${tabId}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.drawer-nav-btn').forEach(btn => {
        btn.classList.remove('bg-white/10', 'text-white');
        btn.classList.add('text-slate-300');
    });
    const activeBtn = document.getElementById(`drawer-btn-${tabId}`);
    if (activeBtn) {
        activeBtn.classList.add('bg-white/10', 'text-white');
        activeBtn.classList.remove('text-slate-300');
    }

    toggleNavDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Trigger Chart.js resize for newly visible canvases
    setTimeout(() => resizeChartsForTab(tabId), 60);
}

export function openAppsScriptModal() {
    const modal = document.getElementById('apps-script-modal');
    if (modal) modal.classList.remove('hidden');
    switchAppsScriptTab('klc');
}

export function closeAppsScriptModal() {
    const modal = document.getElementById('apps-script-modal');
    if (modal) modal.classList.add('hidden');
}

export function switchAppsScriptTab(which) {
    const codeEl = document.getElementById('apps-script-code-content');
    const tabKlc = document.getElementById('gas-tab-klc');
    const tabAgri = document.getElementById('gas-tab-agri');
    if (which === 'agri') {
        if (codeEl) codeEl.textContent = GAS_CODE_AGRI;
        if (tabAgri) tabAgri.className = 'px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-white text-slate-900 shadow-xs cursor-pointer transition';
        if (tabKlc) tabKlc.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer transition';
    } else {
        if (codeEl) codeEl.textContent = GAS_CODE_KLC;
        if (tabKlc) tabKlc.className = 'px-3.5 py-1.5 rounded-lg text-xs font-extrabold bg-white text-slate-900 shadow-xs cursor-pointer transition';
        if (tabAgri) tabAgri.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer transition';
    }
}

export function copyAppsScriptCode() {
    const codeEl = document.getElementById('apps-script-code-content');
    if (!codeEl) return;
    navigator.clipboard?.writeText(codeEl.textContent).then(() => {
        showToast('Apps Script copied to clipboard', 'success');
    }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = codeEl.textContent;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Apps Script copied to clipboard', 'success');
    });
}
