import { round1, parseCleanNumber, normalizeDateIso } from '../utils/formatters.js';
import { findPlantForYield, getClassCategory, isStatusPresent } from '../utils/helpers.js';
import { aprilHarvestData, semester1Reports, conversionTable } from '../data/semester1.js';

const instances = {
    execKlc: null,
    execAgri: null,
    execMonthlyTrend: null,
    agriTopSavings: null,
    s1Attendance: null,
    s1Seedlings: null,
    s1AprilHarvest: null
};

function destroyChart(key) {
    if (instances[key]) {
        instances[key].destroy();
        instances[key] = null;
    }
}

export function resizeChartsForTab(tabId) {
    const map = {
        exec: ['execKlc', 'execAgri', 'execMonthlyTrend'],
        'agri-dash': ['agriTopSavings'],
        's1-overview': ['s1Attendance', 's1Seedlings'],
        's1-agri': ['s1AprilHarvest']
    };
    (map[tabId] || []).forEach(key => {
        if (instances[key]) {
            instances[key].resize();
            instances[key].update();
        }
    });
}

export function renderExecCharts(gradeMetrics, yieldLogs, plantsState) {
    if (typeof Chart === 'undefined') return;

    const klcCanvas = document.getElementById('execKlcBarChart');
    if (klcCanvas) {
        destroyChart('execKlc');
        const lvls = ['SD', 'SMP', 'SMA'];
        instances.execKlc = new Chart(klcCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: lvls,
                datasets: [
                    {
                        label: 'English (%)',
                        data: lvls.map(l => gradeMetrics.levels[l].engRate !== null ? round1(gradeMetrics.levels[l].engRate) : 0),
                        backgroundColor: '#0284c7',
                        borderRadius: 8
                    },
                    {
                        label: 'Computer (%)',
                        data: lvls.map(l => gradeMetrics.levels[l].compRate !== null ? round1(gradeMetrics.levels[l].compRate) : 0),
                        backgroundColor: '#7e22ce',
                        borderRadius: 8
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => `${v}%` } } },
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 } } } }
            }
        });
    }

    const agriCanvas = document.getElementById('execAgriDoughnutChart');
    if (agriCanvas) {
        destroyChart('execAgri');
        const cropSavingsMap = new Map();
        (yieldLogs || []).forEach(y => {
            const w = parseCleanNumber(y.weight);
            const plant = findPlantForYield(plantsState, y);
            const val = w * (plant ? parseCleanNumber(plant.price) : 0);
            const label = y.name || 'Unknown Crop';
            cropSavingsMap.set(label, (cropSavingsMap.get(label) || 0) + val);
        });
        const sorted = Array.from(cropSavingsMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
        instances.execAgri = new Chart(agriCanvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: sorted.length ? sorted.map(s => s[0]) : ['No Harvest Data'],
                datasets: [{
                    data: sorted.length ? sorted.map(s => s[1]) : [1],
                    backgroundColor: ['#059669', '#0d9488', '#0284c7', '#d97706', '#7c3aed'],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 } } } }
            }
        });
    }
}

export function renderExecMonthlyChart(state) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('execMonthlyTrendChart');
    if (!canvas) return;
    destroyChart('execMonthlyTrend');

    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const s1MonthNames = ['January', 'February', 'March', 'April', 'May', 'June'];

    const engData = new Array(12).fill(null);
    const compData = new Array(12).fill(null);
    const agriSavingsData = new Array(12).fill(0);
    const studentCountData = new Array(12).fill(0);

    // 1. Data Semester 1 (Jan–Jun, index 0–5)
    s1MonthNames.forEach((name, idx) => {
        const rep = semester1Reports[name];
        if (rep) {
            engData[idx] = rep.enAttendance;
            compData[idx] = rep.comAttendance;
            studentCountData[idx] = rep.studentsCount || 0;
        }
    });
    // Total kumulatif Semester 1 diletakkan di Juni (index 5)
    agriSavingsData[5] = conversionTable.reduce((sum, item) => sum + item.total, 0);

    // 2. Data Live KLC per bulan (Jul–Des, index 6–11)
    const liveKlcBuckets = Array.from({ length: 12 }, () => ({
        engPres: 0, engTot: 0,
        compPres: 0, compTot: 0,
        students: new Set()
    }));

    (state.logs || []).forEach(l => {
        if (!l || !l.status || String(l.status).trim() === '') return;
        const d = normalizeDateIso(l.tanggal);
        const match = d.match(/^\d{4}-(\d{2})-/);
        if (!match) return;
        const mIdx = parseInt(match[1], 10) - 1;
        if (mIdx < 0 || mIdx > 11) return;

        // Kumpulkan siswa unik yang belajar di bulan tersebut
        const stuKey = String(l.idSiswa || l.namaSiswa || '').trim().toUpperCase();
        if (stuKey) liveKlcBuckets[mIdx].students.add(stuKey);

        const isPres = isStatusPresent(l.status);
        const cat = getClassCategory(l.kodeKelas, l.namaKelas);
        if (cat === 'Computer') {
            liveKlcBuckets[mIdx].compTot += 1;
            if (isPres) liveKlcBuckets[mIdx].compPres += 1;
        } else {
            liveKlcBuckets[mIdx].engTot += 1;
            if (isPres) liveKlcBuckets[mIdx].engPres += 1;
        }
    });

    for (let i = 6; i < 12; i++) {
        const b = liveKlcBuckets[i];
        if (b.engTot > 0) engData[i] = round1((b.engPres / b.engTot) * 100);
        if (b.compTot > 0) compData[i] = round1((b.compPres / b.compTot) * 100);
        if (b.students.size > 0) studentCountData[i] = b.students.size;
    }

    // 3. Data Live Agri Cost Savings per bulan (Jul–Des, index 6–11)
    (state.yieldLogs || []).forEach(y => {
        const d = normalizeDateIso(y.date);
        const match = d.match(/^\d{4}-(\d{2})-/);
        if (!match) return;
        const mIdx = parseInt(match[1], 10) - 1;
        if (mIdx < 6 || mIdx > 11) return;

        const w = parseCleanNumber(y.weight);
        const plant = findPlantForYield(state.plantsState, y);
        agriSavingsData[mIdx] += Math.round(w * (plant ? parseCleanNumber(plant.price) : 0));
    });

    instances.execMonthlyTrend = new Chart(canvas.getContext('2d'), {
        data: {
            labels,
            datasets: [
                {
                    type: 'line',
                    label: 'English Attendance (%)',
                    data: engData,
                    borderColor: '#0284c7',
                    backgroundColor: 'rgba(2, 132, 199, 0.1)',
                    borderWidth: 2.5,
                    tension: 0.3,
                    spanGaps: true,
                    yAxisID: 'y'
                },
                {
                    type: 'line',
                    label: 'Computer Attendance (%)',
                    data: compData,
                    borderColor: '#7e22ce',
                    backgroundColor: 'rgba(126, 34, 206, 0.08)',
                    borderWidth: 2.5,
                    borderDash: [4, 4],
                    tension: 0.3,
                    spanGaps: true,
                    yAxisID: 'y'
                },
                {
                    type: 'bar',
                    label: 'Agri Savings (Rp)',
                    data: agriSavingsData,
                    backgroundColor: 'rgba(16, 185, 129, 0.35)',
                    borderColor: '#059669',
                    borderWidth: 1,
                    borderRadius: 6,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top', labels: { boxWidth: 12, font: { weight: 'bold', size: 11 } } },
                tooltip: {
                    callbacks: {
                        afterBody: items => {
                            if (!items || !items.length) return '';
                            const idx = items[0].dataIndex;
                            const count = studentCountData[idx] || 0;
                            return `\n👥 Active Students: ${count} students`;
                        },
                        label: ctx => {
                            if (ctx.dataset.yAxisID === 'y1') {
                                return `${ctx.dataset.label}: Rp ${Number(ctx.raw || 0).toLocaleString('id-ID')}`;
                            }
                            return `${ctx.dataset.label}: ${ctx.raw !== null ? ctx.raw + '%' : '-'}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    position: 'left',
                    min: 0,
                    max: 100,
                    ticks: { callback: v => `${v}%` },
                    title: { display: true, text: 'Attendance (%)' }
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    beginAtZero: true,
                    grid: { drawOnChartArea: false },
                    ticks: { callback: v => `Rp ${(v / 1000).toFixed(0)}k` },
                    title: { display: true, text: 'Savings (IDR)' }
                }
            }
        }
    });
}

export function renderAgriTopSavingsChart(cropSavingsMap) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('agriTopSavingsBarChart');
    if (!canvas) return;
    destroyChart('agriTopSavings');
    const sorted = Array.from(cropSavingsMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
    instances.agriTopSavings = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: sorted.map(s => s[0]),
            datasets: [{
                label: 'Cost Savings (IDR)',
                data: sorted.map(s => s[1]),
                backgroundColor: '#059669',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

export function renderSemester1Charts() {
    if (typeof Chart === 'undefined') return;

    const attCanvas = document.getElementById('combinedAttendanceChart');
    if (attCanvas) {
        destroyChart('s1Attendance');
        instances.s1Attendance = new Chart(attCanvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [
                    {
                        label: 'English Class',
                        data: [93.21, 95.0, 91.0, 92.0, 91.0, 96.0],
                        borderColor: '#4f46e5',
                        backgroundColor: 'rgba(79, 70, 229, 0.1)',
                        tension: 0.3,
                        fill: true,
                        borderWidth: 3
                    },
                    {
                        label: 'Computer Class',
                        data: [92.71, 97.0, 90.0, 93.0, 92.0, 93.0],
                        borderColor: '#0ea5e9',
                        backgroundColor: 'rgba(14, 165, 233, 0.05)',
                        tension: 0.3,
                        fill: true,
                        borderWidth: 2,
                        borderDash: [4, 4]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'top', labels: { font: { weight: 'bold' } } } },
                scales: { y: { min: 80, max: 100, ticks: { callback: v => `${v}%` } } }
            }
        });
    }

    const seedCanvas = document.getElementById('combinedSeedlingChart');
    if (seedCanvas) {
        destroyChart('s1Seedlings');
        instances.s1Seedlings = new Chart(seedCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['January', 'February', 'March', 'April', 'May', 'June'],
                datasets: [{
                    label: 'Active Nursery Stock',
                    data: [717, 810, 834, 600, 580, 720],
                    backgroundColor: 'rgba(13, 148, 136, 0.85)',
                    hoverBackgroundColor: '#0d9488',
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { max: 1000, ticks: { stepSize: 200 } } }
            }
        });
    }

    const harvCanvas = document.getElementById('aprilHarvestChart');
    if (harvCanvas) {
        destroyChart('s1AprilHarvest');
        instances.s1AprilHarvest = new Chart(harvCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: aprilHarvestData.labels,
                datasets: [{
                    label: 'April Harvest Volume (Grams)',
                    data: aprilHarvestData.volumesGrams,
                    backgroundColor: [
                        '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#cbd5e1',
                        '#f87171', '#fb7185', '#f43f5e', '#fbbf24', '#f59e0b'
                    ],
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }
}
