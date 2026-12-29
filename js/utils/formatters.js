export function parseCleanNumber(val) {
    if (typeof val === 'number') return Number.isNaN(val) ? 0 : val;
    if (!val) return 0;
    let s = String(val).trim();
    s = s.replace(/rp/gi, '').replace(/kg/gi, '').replace(/\s+/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
        s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d+,\d+$/.test(s)) {
        s = s.replace(',', '.');
    } else {
        s = s.replace(/,/g, '');
    }
    const num = parseFloat(s);
    return Number.isNaN(num) ? 0 : num;
}

export function round1(num) {
    if (num === null || num === undefined || Number.isNaN(num)) return null;
    return Math.round(num * 10) / 10;
}

export function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(Math.round(amount || 0));
}

export function formatRateOrBlank(val, decimals = 1) {
    if (val === null || val === undefined || Number.isNaN(val)) return '-';
    return `${Number(val).toFixed(decimals)}%`;
}

export function normalizeDateIso(val) {
    if (!val) return '';
    if (val instanceof Date && !Number.isNaN(val)) {
        return `${val.getFullYear()}-${String(val.getMonth() + 1).padStart(2, '0')}-${String(val.getDate()).padStart(2, '0')}`;
    }
    let s = String(val).trim();
    if (!s) return '';
    if (s.includes('T')) s = s.split('T')[0];

    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;

    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;

    const monthMap = {
        jan: '01', januari: '01', january: '01',
        feb: '02', februari: '02', february: '02',
        mar: '03', maret: '03', march: '03',
        apr: '04', april: '04',
        may: '05', mei: '05',
        jun: '06', juni: '06', june: '06',
        jul: '07', juli: '07', july: '07',
        aug: '08', agustus: '08', august: '08', agt: '08',
        sep: '09', september: '09',
        oct: '10', oktober: '10', october: '10', okt: '10',
        nov: '11', november: '11',
        dec: '12', desember: '12', december: '12', des: '12'
    };

    const textMatch = s.toLowerCase().match(/(\d{1,2})[\s,-]+([a-z]+)[\s,-]+(\d{4})/);
    if (textMatch && monthMap[textMatch[2]]) {
        return `${textMatch[3]}-${monthMap[textMatch[2]]}-${textMatch[1].padStart(2, '0')}`;
    }
    const textMatch2 = s.toLowerCase().match(/([a-z]+)[\s,-]+(\d{1,2})[\s,-]+(\d{4})/);
    if (textMatch2 && monthMap[textMatch2[1]]) {
        return `${textMatch2[3]}-${monthMap[textMatch2[1]]}-${textMatch2[2].padStart(2, '0')}`;
    }

    const parsed = new Date(s);
    if (!Number.isNaN(parsed)) {
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }
    return s;
}

export function formatDisplayDate(val) {
    return normalizeDateIso(val) || '-';
}

export function normalizeStageName(rawStage) {
    const s = String(rawStage || '').trim().toLowerCase();
    if (s.includes('panen') || s.includes('harvest')) return 'Harvested';
    if (s.includes('matang') || s.includes('ripen')) return 'Ripening';
    if (s.includes('maksimal') || s.includes('peak')) return 'Peak Growth';
    if (s.includes('kecambah') || s.includes('germinat')) return 'Germination';
    if (s.includes('awal') || s.includes('early')) return 'Early Growth';
    return rawStage || 'Early Growth';
}
