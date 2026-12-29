import {
    fallbackKlcClasses,
    fallbackStudents,
    buildFallbackLogs,
    fallbackMasterPlants,
    fallbackPlantsState,
    fallbackYieldLogs
} from './data/fallback.js';
import { deduplicateKlcLogs } from './utils/helpers.js';
import { fetchAllData } from './services/api.js';
import {
    toggleNavDrawer,
    switchTab,
    openAppsScriptModal,
    closeAppsScriptModal,
    switchAppsScriptTab,
    copyAppsScriptCode
} from './ui/navigation.js';
import { mountExecutiveView, updateExecutiveView } from './views/executive.js';
import {
    mountKlcViews,
    bindKlcState,
    populateClassSelects,
    renderSummaryTable,
    renderMateriGrid,
    renderStudentTable,
    renderClassCards,
    renderLogTable,
    renderReportData,
    attachKlcWindowHandlers
} from './views/klc.js';
import {
    mountAgriViews,
    bindAgriState,
    renderAgriDashboard,
    renderYieldLogTable,
    renderMasterCropTable,
    attachAgriWindowHandlers
} from './views/agri.js';
import { mountSemester1Views, renderS1MonthDetail } from './views/semester1.js';

const state = {
    klcClasses: [...fallbackKlcClasses],
    students: [...fallbackStudents],
    logs: deduplicateKlcLogs(buildFallbackLogs(), fallbackKlcClasses),
    manualModules: [],
    masterPlants: [...fallbackMasterPlants],
    plantsState: [...fallbackPlantsState],
    yieldLogs: [...fallbackYieldLogs]
};

function renderAllViews() {
    populateClassSelects();
    renderAgriDashboard();
    renderYieldLogTable();
    renderMasterCropTable();
    renderSummaryTable();
    renderMateriGrid();
    renderStudentTable();
    renderClassCards();
    renderLogTable();
    renderReportData();
    updateExecutiveView(state);
}

// Expose navigation & sync handlers to inline HTML onclick attributes
window.toggleNavDrawer = toggleNavDrawer;
window.switchTab = switchTab;
window.openAppsScriptModal = openAppsScriptModal;
window.closeAppsScriptModal = closeAppsScriptModal;
window.switchAppsScriptTab = switchAppsScriptTab;
window.copyAppsScriptCode = copyAppsScriptCode;
window.renderS1MonthDetail = renderS1MonthDetail;
window.fetchAllData = () => fetchAllData(state, renderAllViews);

document.addEventListener('DOMContentLoaded', () => {
    mountExecutiveView();
    mountKlcViews();
    mountAgriViews();
    mountSemester1Views();

    bindKlcState(state);
    bindAgriState(state);
    attachKlcWindowHandlers();
    attachAgriWindowHandlers();

    const now = new Date();
    const reportMonthEl = document.getElementById('reportMonthInput');
    if (reportMonthEl) {
        reportMonthEl.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    renderAllViews();
    window.fetchAllData();
});
