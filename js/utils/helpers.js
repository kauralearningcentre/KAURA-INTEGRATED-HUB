import { normalizeDateIso, formatDisplayDate } from './formatters.js';

export function isValidRealClass(id) {
    const code = String(id || '').trim().toUpperCase();
    return Boolean(code && code !== 'ALL' && code !== 'NONE' && code !== '-');
}

export function getClassCategory(classId, className) {
    const combined = `${classId || ''} ${className || ''}`.toUpperCase();
    if (
        combined.includes('COMP') ||
        combined.includes('KOMP') ||
        combined.includes('COMPUTER') ||
        combined.includes('KOMPUTER') ||
        /\bTIK\b/.test(combined)
    ) {
        return 'Computer';
    }
    return 'English';
}

export function getGradeLevel(classId, className) {
    const combined = `${classId || ''} ${className || ''}`.toUpperCase();
    if (/\bSMA\b/.test(combined) || combined.includes('SENIOR') || combined.includes('HIGH SCHOOL')) return 'SMA';
    if (/\bSMP\b/.test(combined) || combined.includes('JUNIOR')) return 'SMP';
    if (/\bSD\b/.test(combined) || combined.includes('ELEMENTARY') || combined.includes('PRIMARY') || combined.includes('BEGINNER')) return 'SD';
    return 'SD';
}

export function getClassName(klcClasses, classId, fallbackName) {
    const code = String(classId || '').trim().toUpperCase();
    const found = (klcClasses || []).find(c => String(c.id || '').trim().toUpperCase() === code);
    return (found && found.name) ? found.name : (fallbackName || classId || '-');
}

export function isStatusPresent(status) {
    const s = String(status || '').trim().toLowerCase();
    return ['present', 'hadir', 'h', 'p', '1', 'true'].includes(s);
}

export function isStatusAbsent(status) {
    const s = String(status || '').trim().toLowerCase();
    return ['absent', 'tidak hadir', 'alpha', 'alpa', 'a', '0', 'false'].includes(s);
}

export function isStatusSick(status) {
    const s = String(status || '').trim().toLowerCase();
    return ['sick', 'sakit', 'izin', 's', 'i'].includes(s);
}

export function deduplicateKlcLogs(rawLogs, klcClasses) {
    const seen = new Set();
    const result = [];
    (rawLogs || []).forEach(l => {
        if (!l) return;
        const d = normalizeDateIso(l.tanggal || l.date);
        const stu = String(l.idSiswa || l.studentId || l.namaSiswa || '').trim().toUpperCase();
        const cls = String(l.kodeKelas || l.classId || l.namaKelas || '').trim().toUpperCase();
        const key = `${d}|${stu}|${cls}`;
        if (!seen.has(key)) {
            seen.add(key);
            const code = l.kodeKelas || l.classId || '';
            result.push({
                ...l,
                tanggal: d || l.tanggal || '',
                idSiswa: l.idSiswa || l.studentId || '',
                namaSiswa: l.namaSiswa || l.studentName || '',
                kodeKelas: code,
                namaKelas: l.namaKelas || l.className || getClassName(klcClasses, code, ''),
                status: l.status || '',
                materi: l.materi || l.topic || '',
                modulLink: l.modulLink || l.link || '',
                remarks: l.remarks || l.remark || ''
            });
        }
    });
    return result;
}

export function getUniqueStudents(students, logs) {
    const map = new Map();
    (students || []).forEach(s => {
        const id = String(s.id || '').trim().toUpperCase();
        if (!id) return;
        if (!map.has(id)) {
            map.set(id, { id: s.id, name: s.name || id, classes: [], status: s.status || 'Active' });
        }
        const entry = map.get(id);
        if (s.classId && !entry.classes.some(c => String(c.id || c).toUpperCase() === String(s.classId).toUpperCase())) {
            entry.classes.push({ id: s.classId, name: s.className || s.classId });
        }
    });

    (logs || []).forEach(l => {
        const id = String(l.idSiswa || '').trim().toUpperCase();
        if (!id) return;
        if (!map.has(id)) {
            map.set(id, { id: l.idSiswa, name: l.namaSiswa || id, classes: [], status: 'Active' });
        }
        const entry = map.get(id);
        if (l.kodeKelas && !entry.classes.some(c => String(c.id || c).toUpperCase() === String(l.kodeKelas).toUpperCase())) {
            entry.classes.push({ id: l.kodeKelas, name: l.namaKelas || l.kodeKelas });
        }
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function getCombinedUniqueActiveStudentCount(liveStudents, liveLogs, s1ActiveNames = []) {
    const uniqueNames = new Set();

    // 1. Masukkan semua nama aktif dari Archive Semester 1
    (s1ActiveNames || []).forEach(name => {
        const clean = String(name || '').trim().toUpperCase().replace(/\s+/g, ' ');
        if (clean) uniqueNames.add(clean);
    });

    // 2. Masukkan semua nama dari Live Students & Live Logs
    const liveList = getUniqueStudents(liveStudents, liveLogs);
    liveList.forEach(s => {
        const clean = String(s.name || '').trim().toUpperCase().replace(/\s+/g, ' ');
        if (clean) uniqueNames.add(clean);
    });

    return uniqueNames.size;
}

export function getUniqueLearningModules(manualModules, logs, klcClasses) {
    const map = new Map();
    (manualModules || []).forEach(m => {
        if (!m || !m.url) return;
        const key = `${m.topic || ''}|${m.url}`.toLowerCase();
        map.set(key, {
            topic: m.topic || 'Learning Resource',
            classId: m.classId || '',
            className: m.className || getClassName(klcClasses, m.classId, ''),
            url: m.url,
            date: formatDisplayDate(m.date)
        });
    });

    (logs || []).forEach(l => {
        if (!l || !l.modulLink || String(l.modulLink).trim() === '' || String(l.modulLink).trim() === '-') return;
        const topic = l.materi || l.topic || 'Session Module';
        const key = `${topic}|${l.modulLink}`.toLowerCase();
        if (!map.has(key)) {
            map.set(key, {
                topic,
                classId: l.kodeKelas || '',
                className: l.namaKelas || getClassName(klcClasses, l.kodeKelas, ''),
                url: l.modulLink,
                date: formatDisplayDate(l.tanggal)
            });
        }
    });

    return Array.from(map.values());
}

export function calculateGradeLevelMetrics(logsSubset) {
    const levels = {
        SD: { total: 0, present: 0, engTotal: 0, engPresent: 0, compTotal: 0, compPresent: 0, engRate: null, compRate: null, totalRate: null },
        SMP: { total: 0, present: 0, engTotal: 0, engPresent: 0, compTotal: 0, compPresent: 0, engRate: null, compRate: null, totalRate: null },
        SMA: { total: 0, present: 0, engTotal: 0, engPresent: 0, compTotal: 0, compPresent: 0, engRate: null, compRate: null, totalRate: null }
    };

    (logsSubset || []).forEach(l => {
        if (!l || !l.status || String(l.status).trim() === '') return;
        const lvl = getGradeLevel(l.kodeKelas, l.namaKelas);
        const cat = getClassCategory(l.kodeKelas, l.namaKelas);
        const isPres = isStatusPresent(l.status);

        if (levels[lvl]) {
            levels[lvl].total += 1;
            if (isPres) levels[lvl].present += 1;
            if (cat === 'Computer') {
                levels[lvl].compTotal += 1;
                if (isPres) levels[lvl].compPresent += 1;
            } else {
                levels[lvl].engTotal += 1;
                if (isPres) levels[lvl].engPresent += 1;
            }
        }
    });

    ['SD', 'SMP', 'SMA'].forEach(lvl => {
        const d = levels[lvl];
        d.engRate = d.engTotal > 0 ? (d.engPresent / d.engTotal) * 100 : null;
        d.compRate = d.compTotal > 0 ? (d.compPresent / d.compTotal) * 100 : null;
        d.totalRate = d.total > 0 ? (d.present / d.total) * 100 : null;
    });

    const validEng = ['SD', 'SMP', 'SMA'].map(l => levels[l].engRate).filter(v => v !== null);
    const validComp = ['SD', 'SMP', 'SMA'].map(l => levels[l].compRate).filter(v => v !== null);
    const validTot = ['SD', 'SMP', 'SMA'].map(l => levels[l].totalRate).filter(v => v !== null);

    return {
        levels,
        avgEnglish: validEng.length > 0 ? validEng.reduce((a, b) => a + b, 0) / validEng.length : null,
        avgComputer: validComp.length > 0 ? validComp.reduce((a, b) => a + b, 0) / validComp.length : null,
        avgTotal: validTot.length > 0 ? validTot.reduce((a, b) => a + b, 0) / validTot.length : null
    };
}

export function calculatePerSessionMetrics(logsSubset, klcClasses) {
    const sessionMap = new Map();
    (logsSubset || []).forEach(l => {
        if (!l || !l.status || String(l.status).trim() === '') return;
        const d = normalizeDateIso(l.tanggal);
        const code = String(l.kodeKelas || '').trim().toUpperCase();
        const topic = String(l.materi || l.topic || 'General Session').trim();
        const key = `${d}|${code}|${topic.toLowerCase()}`;
        if (!sessionMap.has(key)) {
            sessionMap.set(key, {
                date: d,
                classCode: code,
                className: l.namaKelas || getClassName(klcClasses, code, code),
                topic,
                totalLogs: 0,
                presentLogs: 0
            });
        }
        const entry = sessionMap.get(key);
        entry.totalLogs += 1;
        if (isStatusPresent(l.status)) entry.presentLogs += 1;
    });

    const sessions = Array.from(sessionMap.values())
        .map(s => ({ ...s, rate: s.totalLogs > 0 ? (s.presentLogs / s.totalLogs) * 100 : 0 }))
        .sort((a, b) => b.date.localeCompare(a.date));

    const positiveRates = sessions.map(s => s.rate).filter(r => r > 0);
    const avgParticipation = positiveRates.length > 0
        ? positiveRates.reduce((a, b) => a + b, 0) / positiveRates.length
        : null;

    return { sessions, avgParticipation };
}

export function findPlantForYield(plantsState, yieldEntry) {
    if (!yieldEntry) return null;
    if (yieldEntry.no) {
        const byNo = (plantsState || []).find(p => Number(p.no) === Number(yieldEntry.no));
        if (byNo) return byNo;
    }
    const yName = String(yieldEntry.name || '').trim().toLowerCase();
    if (yName) {
        return (plantsState || []).find(p => String(p.name || '').trim().toLowerCase() === yName) || null;
    }
    return null;
}

export function getYieldsForPlant(yieldLogs, plant) {
    if (!plant) return [];
    const pNo = Number(plant.no);
    const pName = String(plant.name || '').trim().toLowerCase();
    return (yieldLogs || []).filter(y => {
        if (pNo && Number(y.no) === pNo) return true;
        if (pName && String(y.name || '').trim().toLowerCase() === pName) return true;
        return false;
    });
}
